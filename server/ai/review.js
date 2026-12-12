const Product = require('../models/productModel');
const { ReviewSchema } = require('./schemas');
const { callJSON, underDailyBudget } = require('./llm');
const { PROMPT_VERSION, SYSTEM_PROMPT, buildUserPrompt } = require('./prompts');

const RISK_THRESHOLD = 70;

// Luật cứng bọc ngoài LLM: AI không bao giờ tự approve tin có rủi ro.
function finalize(llm) {
  const decision = llm.riskScore >= RISK_THRESHOLD && llm.decision === 'approve' ? 'needs_human' : llm.decision;
  return { ...llm, decision };
}

async function reviewProduct(productId) {
  const product = await Product.findById(productId);
  if (!product) throw new Error('Product not found');
  await Product.updateOne({ _id: productId }, { 'aiReview.status': 'running' });
  try {
    if (!(await underDailyBudget())) throw new Error('Daily AI budget reached');
    const { data, provider, model } = await callJSON({
      task: 'listing_review', system: SYSTEM_PROMPT, user: buildUserPrompt(product), schema: ReviewSchema
    });
    const review = finalize(data);
    await Product.updateOne({ _id: productId }, {
      aiReview: { status: 'done', ...review, provider, llmModel: model, promptVersion: PROMPT_VERSION, reviewedAt: new Date() }
    });
    return review;
  } catch (err) {
    await Product.updateOne({ _id: productId }, { 'aiReview.status': 'failed', 'aiReview.error': String(err.message).slice(0, 300) });
    throw err;
  }
}

module.exports = { reviewProduct, finalize };