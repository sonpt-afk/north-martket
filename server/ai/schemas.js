const FLAGS = ['scam_payment', 'prohibited_item', 'contact_info', 'misleading_price', 'spam', 'low_quality'];
const DECISIONS = ['approve', 'reject', 'needs_human'];
const CONDITIONS = ['new', 'like_new', 'used', 'for_parts', 'unknown'];

// Output LLM là xác suất, prompt chỉ là lời đề nghị, không phải hợp đồng. Sai field nào thì throw,
// để callJSON (Task 3) bắt lỗi rồi chuyển sang provider kế.
const fail = (field) => { throw new Error(`Invalid review: ${field}`); };
const strOrNull = (v) => v === null || typeof v === 'string';

const ReviewSchema = {
  parse(o) {
    if (!o || typeof o !== 'object') fail('not an object');
    if (!DECISIONS.includes(o.decision)) fail('decision');
    if (!Number.isInteger(o.riskScore) || o.riskScore < 0 || o.riskScore > 100) fail('riskScore');
    const flags = o.flags ?? [];
    if (!Array.isArray(flags) || !flags.every((f) => FLAGS.includes(f))) fail('flags');
    if (!Array.isArray(o.reasons) || o.reasons.length < 1 || o.reasons.length > 5
      || !o.reasons.every((r) => typeof r === 'string' && r.length <= 200)) fail('reasons');
    const e = o.extracted;
    if (!e || !strOrNull(e.brand) || !CONDITIONS.includes(e.condition)) fail('extracted');
    if (!strOrNull(o.suggestedCategory)) fail('suggestedCategory');
    return {
      decision: o.decision, riskScore: o.riskScore, flags, reasons: o.reasons,
      extracted: { brand: e.brand, condition: e.condition }, suggestedCategory: o.suggestedCategory
    };
  }
};

module.exports = { ReviewSchema, FLAGS };