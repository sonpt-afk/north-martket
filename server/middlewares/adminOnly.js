const User = require('../models/userModel');

module.exports = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id).select('role');
        if (user?.role !== 'admin') return res.status(403).send({ success: false, message: 'Admin only' });
        next();
    } catch (error) {
        res.status(500).send({ success: false, message: error.message });
    }
};
