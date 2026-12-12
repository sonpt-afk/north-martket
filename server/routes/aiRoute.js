const router = require('express').Router();
const authMiddleware = require('../middlewares/authMiddleware');
const adminOnly = require('../middlewares/adminOnly');
const AiLog = require('../models/aiLogModel');
const { reviewProduct } = require('../ai/review');

router.post('/review/:id', authMiddleware, adminOnly, async (req, res) => {
    try {
        res.send({ success: true, data: await reviewProduct(req.params.id) });
    } catch (error) {
        res.send({ success: false, message: error.message });
    }
});

router.get('/stats', authMiddleware, adminOnly, async (req, res) => {
    try {
        const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const data = await AiLog.aggregate([
            { $match: { createdAt: { $gte: since } } },
            { $group: {
                _id: '$provider',
                calls: { $sum: 1 },
                failures: { $sum: { $cond: ['$ok', 0, 1] } },
                avgLatencyMs: { $avg: '$latencyMs' },
                inputTokens: { $sum: '$inputTokens' },
                outputTokens: { $sum: '$outputTokens' }
            } }
        ]);
        res.send({ success: true, data });
    } catch (error) {
        res.send({ success: false, message: error.message });
    }
});

module.exports = router;