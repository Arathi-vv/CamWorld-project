const mongoose = require('mongoose');
const crypto = require('crypto');

const notificationSchema = new mongoose.Schema({
    notificationId: {
        type: String,
        unique: true,
        sparse: true,
        default: () => `NTF-${crypto.randomUUID()}`
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['order', 'payment', 'refund', 'service', 'offer', 'account', 'coupon', 'system', 'user'],
        default: 'system'
    },
    status: {
        type: String,
        enum: ['sent', 'pending', 'failed'],
        default: 'sent'
    },
    isRead: {
        type: Boolean,
        default: false
    },
    sentAt: {
        type: Date
    },
    failureReason: {
        type: String
    },
    link: {
        type: String
    }
}, {
    timestamps: true
});

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
