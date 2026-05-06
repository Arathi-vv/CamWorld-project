const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    orderItems: [{
        name: { type: String, required: true },
        qty: { type: Number, required: true },
        image: { type: String, required: true },
        price: { type: Number, required: true },
        product: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Product'
        }
    }],
    shippingAddress: {
        fullName: String,
        phone: String,
        addressLine: { type: String, required: true },
        city: { type: String, required: true },
        state: String,
        pincode: { type: String, required: true },
        country: { type: String, required: true }
    },
    paymentMethod: {
        type: String,
        required: true,
        enum: ['UPI', 'Card', 'NetBanking', 'COD']
    },
    paymentResult: {
        id: String,
        status: String,
        update_time: String,
        email_address: String
    },
    taxPrice: {
        type: Number,
        default: 0.0
    },
    shippingPrice: {
        type: Number,
        default: 0.0
    },
    discountPrice: {
        type: Number,
        default: 0.0
    },
    coupon: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coupon'
    },
    totalPrice: {
        type: Number,
        default: 0.0
    },
    isPaid: {
        type: Boolean,
        default: false
    },
    paidAt: {
        type: Date
    },
    isDelivered: {
        type: Boolean,
        default: false
    },
    deliveredAt: {
        type: Date
    },
    status: {
        type: String,
        enum: ['pending', 'shipped', 'delivered', 'cancelled', 'cancel-pending', 'return-pending', 'returned'],
        default: 'pending'
    },
    cancelRequest: {
        isRequested: { type: Boolean, default: false },
        reason: String,
        requestedAt: Date
    },
    returnRequest: {
        isRequested: { type: Boolean, default: false },
        reason: String,
        requestedAt: Date
    }
}, {
    timestamps: true
});

// Ensure payment ID is unique when present
orderSchema.index({ "paymentResult.id": 1 }, { unique: true, sparse: true });

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
