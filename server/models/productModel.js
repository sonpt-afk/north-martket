const mongoose = require('mongoose');
const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    category:{
        type: String,
        required: true
    },
    age:{
        type: Number,
        required: true
    },
    images:{
        type: Array,
        default: [],
        required: true
    },
    billAvailable:{
        type: Boolean,
        required: true,
        default: false
    },
    warrantyAvailable:{
        type: Boolean,
        required: true,
        default: false
    },
    accessoriesAvailable:{
        type: Boolean,
        required: true,
        default: false
    },
    boxAvailable:{
        type: Boolean,
        required: true,
        default: false
    },
    showBidsOnProductPage:{
        type: Boolean,
        default: false
    },
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users', // Change this to match your User model name
        required: true
    },
    status:{
        type: String,
        required: true,
        default: 'pending'
    },
    aiReview: {
        status: { type: String, enum: ['pending', 'running', 'done', 'failed'], default: 'pending' },
        decision: String,
        riskScore: Number,
        flags: [String],
        reasons: [String],
        extracted: { brand: String, condition: String },
        suggestedCategory: String,
        provider: String,
        llmModel: String,
        promptVersion: String,
        reviewedAt: Date,
        error: String
    },
},{timestamps: true}
)

module.exports = mongoose.model('products', productSchema);

