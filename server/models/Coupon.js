const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    discountType: {
        type: String,
        required: true,
        enum: ['percentage', 'fixed']
    },
    discountAmount: {
        type: Number,
        required: true
    },
    minPurchase: {
        type: Number,
        default: 0
    },
    expiresAt: {
        type: Date,
        required: true
    },
    usageLimit: {
        type: Number,
        default: 100
    },
    usageCount: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Middleware to check if coupon is expired
couponSchema.methods.isExpired = function() {
    return new Date() > this.expiresAt;
};

const Coupon = mongoose.model('Coupon', couponSchema);

module.exports = Coupon;
