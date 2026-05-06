const mongoose = require('mongoose');

const refundSchema = new mongoose.Schema({
    order: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Order'
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
    },
    reason: {
        type: String,
        required: true
    },
    images: [String],
    proofImage: String,
    type: {
        type: String,
        default: 'refund',
        enum: ['refund', 'replacement']
    },
    refundAmount: {
        type: Number,
        required: true
    },
    requestDate: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'pickup', 'rejected', 'completed'],
        default: 'pending'
    },
    refundStatus: {
        type: String,
        enum: ['pending', 'processing', 'completed'],
        default: 'pending'
    },
    paymentMethod: String,
    originalPaymentType: String,
    isWithinReturnTime: Boolean,
    isSuspicious: {
        type: Boolean,
        default: false
    },
    fraudAlerts: [String],
    rejectionReason: String,
    adminNotes: String,
    pickupStatus: {
        type: String,
        enum: ['pending', 'assigned', 'picked_up', 'arrived'],
        default: 'pending'
    },
    processedAt: Date
}, {
    timestamps: true
});

const Refund = mongoose.model('Refund', refundSchema);

module.exports = Refund;
