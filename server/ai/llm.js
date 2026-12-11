const OpenAI = require('openai');
const AiLog = require('../models/aiLogModel');

function providersFromEnv(env = process.env) {
  const list = [];
  if (env.GEMINI_API_KEY) list.push({ name: 'gemini', baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/', apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL || 'gemini-2.5-flash' });
  if (env.GROQ_API_KEY) list.push({ name: 'groq', baseURL: 'https://api.groq.com/openai/v1', apiKey: env.GROQ_API_KEY, model: env.GROQ_MODEL || 'openai/gpt-oss-20b' });
  return list;
}

// maxRetries 0: provider kế tiếp chính là lần thử lại. Tệ nhất 2 provider x 10s = 20s.
const defaultClient = (p) => new OpenAI({ apiKey: p.apiKey, baseURL: p.baseURL, timeout: 10000, maxRetries: 0 });
const defaultLog = (entry) => AiLog.create(entry).catch((e) => console.error('AiLog write failed:', e.message));

// Gọi lần lượt từng provider. Output phải là JSON hợp lệ VÀ khớp schema, nếu không thì sang provider kế.
async function callJSON({ task, system, user, schema, providers = providersFromEnv(), makeClient = defaultClient, log = defaultLog }) {
  if (!providers.length) throw new Error('No LLM provider configured');
  let lastErr;
  for (const p of providers) {
    const started = Date.now();
    try {
      const res = await makeClient(p).chat.completions.create({
        model: p.model,
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: system }, { role: 'user', content: user }]
      });
      const data = schema.parse(JSON.parse(res.choices[0].message.content));
      await log({ task, provider: p.name, llmModel: p.model, ok: true, latencyMs: Date.now() - started,
        inputTokens: res.usage?.prompt_tokens ?? 0, outputTokens: res.usage?.completion_tokens ?? 0 });
      return { data, provider: p.name, model: p.model };
    } catch (err) {
      lastErr = err;
      await log({ task, provider: p.name, llmModel: p.model, ok: false, latencyMs: Date.now() - started, error: String(err.message).slice(0, 300) });
    }
  }
  throw lastErr;
}

async function underDailyBudget(limit = Number(process.env.AI_DAILY_LIMIT || 200)) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  return (await AiLog.countDocuments({ createdAt: { $gte: startOfDay } })) < limit;
}

module.exports = { callJSON, providersFromEnv, underDailyBudget };