const mongoose = require('mongoose');

const aiLogSchema = new mongoose.Schema({
    task: String,
    provider: String,
    llmModel: String,
    ok: Boolean,
    latencyMs: Number,
    inputTokens: { type: Number, default: 0 },
    outputTokens: { type: Number, default: 0 },
    error: String,
    // TTL: Mongo tự xoá log sau 30 ngày, giữ dưới giới hạn 512 MB của M0
    createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 30 }
});

module.exports = mongoose.model('ailogs', aiLogSchema);