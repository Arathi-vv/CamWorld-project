const express = require('express');
const router = express.Router();
const Refund = require('../models/Refund');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, admin } = require('../middleware/authMiddleware');
const { createNotification } = require('../utils/notificationHelper');
const sendEmail = require('../utils/sendEmail');
const { getRefundUpdateTemplate } = require('../utils/emailTemplates');

const REFUND_WINDOW_DAYS = 7;
const MAX_REFUNDS_PER_MONTH = 3;
const AUTO_FLAG_THRESHOLD = 5;

// @desc    Get refund config
// @route   GET /api/refunds/config
// @access  Public
router.get('/config', async (req, res) => {
    res.json({ refundWindowDays: REFUND_WINDOW_DAYS });
});

// @desc    Request a refund
// @route   POST /api/refunds
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { orderId, reason } = req.body;
        const allowedReasons = [
            'Defective CCTV camera',
            'Wrong product delivered',
            'Damaged item',
            'Not satisfied',
            'Other'
        ];
        const order = await Order.findById(orderId).populate('user', 'email name');

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.user._id.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        if (!order.isDelivered) {
            return res.status(400).json({ message: 'Only delivered orders can be refunded' });
        }

        // Check for non-refundable products
        const orderProductIds = order.orderItems.map(item => item.product);
        const nonRefundableItems = await Product.find({
            _id: { $in: orderProductIds },
            isNonRefundable: true
        });

        if (nonRefundableItems.length > 0) {
            return res.status(400).json({ 
                message: `Order contains non-refundable items: ${nonRefundableItems.map(p => p.name).join(', ')}` 
            });
        }

        // Check refund window
        const deliveryDate = new Date(order.deliveredAt);
        const now = new Date();
        const diffTime = Math.abs(now - deliveryDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        const isWithinTime = diffDays <= REFUND_WINDOW_DAYS;

        if (!isWithinTime) {
            return res.status(400).json({ message: `Refund period of ${REFUND_WINDOW_DAYS} days has expired` });
        }

        const existingRefund = await Refund.findOne({ order: orderId });
        if (existingRefund) {
            return res.status(400).json({ message: 'Refund already requested for this order' });
        }

        if (!reason || !reason.trim()) {
            return res.status(400).json({ message: 'Reason is required' });
        }

        const normalizedReason = reason.trim();
        if (!allowedReasons.includes(normalizedReason) && !normalizedReason.startsWith('Other:')) {
            return res.status(400).json({ message: 'Invalid return reason selected' });
        }

        // --- Fraud Detection Logic ---
        if (req.user.refundRestrictions) {
            return res.status(403).json({ message: 'Your account is restricted from requesting refunds due to suspicious activity. Please contact support.' });
        }

        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
        
        const recentRefunds = await Refund.find({
            user: req.user._id,
            createdAt: { $gte: oneMonthAgo }
        });

        const suspiciousAlerts = [];
        if (recentRefunds.length >= MAX_REFUNDS_PER_MONTH) {
            suspiciousAlerts.push(`Frequent refund requests (${MAX_REFUNDS_PER_MONTH}+ in 30 days)`);
        }

        const totalRefundCount = await Refund.countDocuments({ user: req.user._id });
        if (totalRefundCount >= AUTO_FLAG_THRESHOLD) {
             suspiciousAlerts.push(`High lifetime refund count (${totalRefundCount})`);
        }

        const refundMethodByPaymentType = {
            UPI: 'UPI',
            COD: 'Bank Account',
            Card: 'Original Method',
            NetBanking: 'Original Method'
        };

        const refund = new Refund({
            order: orderId,
            user: req.user._id,
            product: order.orderItems[0].product, // Reference first product for now
            reason: normalizedReason,
            images: req.body.images || [],
            proofImage: req.body.images && req.body.images.length > 0 ? req.body.images[0] : '',
            type: req.body.type || 'refund',
            refundAmount: order.totalPrice,
            requestDate: Date.now(),
            refundStatus: 'pending',
            paymentMethod: refundMethodByPaymentType[order.paymentMethod] || 'Original Method',
            originalPaymentType: order.paymentMethod,
            isWithinReturnTime: isWithinTime,
            isSuspicious: suspiciousAlerts.length > 0,
            fraudAlerts: suspiciousAlerts
        });

        // Auto-flag user if they are very suspicious
        if (suspiciousAlerts.length >= 2) {
             const user = await req.user.constructor.findById(req.user._id);
             user.isFraudFlagged = true;
             await user.save();
        }

        const createdRefund = await refund.save();

        // Update order status
        order.status = 'return-pending';
        await order.save();

        // Notify user via In-App
        const refundSubmittedNotification = await createNotification(
            req.app,
            req.user._id,
            'Refund Request Submitted',
            `Your return request for order #${order._id} has been submitted successfully.`,
            'order',
            `/my-refunds`
        );

        // Notify user via Email
        try {
            await sendEmail({
                email: order.user.email,
                subject: 'Refund Request Received - CamWorld',
                html: getRefundUpdateTemplate(createdRefund, order),
                notification: {
                    userId: order.user._id,
                    notificationId: refundSubmittedNotification?._id,
                    title: 'Refund Request Received - CamWorld',
                    message: `Your refund request for order #${order._id} has been received.`,
                    type: 'refund',
                    link: '/my-refunds'
                }
            });
        } catch (emailErr) {
            console.error('Email sending failed:', emailErr);
        }

        res.status(201).json(createdRefund);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all refunds (Admin)
// @route   GET /api/refunds
// @access  Private/Admin
router.get('/', protect, admin, async (req, res) => {
    try {
        const refunds = await Refund.find({})
            .populate('user', 'name email')
            .populate('order', 'totalPrice createdAt status');
        res.json(refunds);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get user's refund history
// @route   GET /api/refunds/my-refunds
// @access  Private
router.get('/my-refunds', protect, async (req, res) => {
    try {
        const refunds = await Refund.find({ user: req.user._id })
            .populate('order', 'totalPrice createdAt status');
        res.json(refunds);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update pickup status (Admin)
// @route   PUT /api/refunds/:id/pickup
// @access  Private/Admin
router.put('/:id/pickup', protect, admin, async (req, res) => {
    try {
        const refund = await Refund.findById(req.params.id);
        if (refund) {
            refund.pickupStatus = req.body.pickupStatus || refund.pickupStatus;
            const updatedRefund = await refund.save();
            res.json(updatedRefund);
        } else {
            res.status(404).json({ message: 'Refund not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update refund status & Trigger Razorpay Refund (Admin)
// @route   PUT /api/refunds/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const refund = await Refund.findById(req.params.id).populate('user', 'email name');
        const { status, rejectionReason, adminNotes, paymentMethod, pickupStatus } = req.body;

        if (refund) {
            const oldStatus = refund.status;
            refund.status = status || refund.status;
            refund.rejectionReason = rejectionReason || refund.rejectionReason;
            refund.adminNotes = adminNotes || refund.adminNotes;
            refund.paymentMethod = paymentMethod || refund.paymentMethod;
            refund.pickupStatus = pickupStatus || refund.pickupStatus;

            if (refund.status === 'approved') {
                // Instantly complete upon approval
                refund.status = 'completed';
                refund.refundStatus = 'completed';
                status = 'completed'; // update the variable to trigger Razorpay logic
            } else if (refund.status === 'pickup') {
                refund.refundStatus = 'processing';
            } else if (refund.status === 'rejected') {
                refund.refundStatus = 'pending';
            } else if (refund.status === 'completed') {
                refund.refundStatus = 'completed';
            }

            const order = await Order.findById(refund.order);

            // Razorpay Refund Simulation/Integration
            if (status === 'completed' && oldStatus !== 'completed' && refund.type === 'refund') {
                refund.processedAt = Date.now();
                
                // If payment was online, trigger Razorpay refund (Simulation)
                if (order.isPaid && order.paymentResult?.id && !order.paymentResult.id.startsWith('MOCK')) {
                    console.log(`[RAZORPAY] Triggering refund for Payment ID: ${order.paymentResult.id}`);
                    // Logic for real razorpay refund would go here using razorpay instance:
                    // const refundResponse = await razorpay.payments.refund(order.paymentResult.id, { amount: refund.refundAmount * 100 });
                }
            }

            const updatedRefund = await refund.save();

            // Update associated order status
            if (order) {
                if (status === 'completed') {
                    order.status = 'returned';
                } else if (status === 'pickup') {
                    order.returnRequest = {
                        ...order.returnRequest,
                        isRequested: true
                    };
                    order.status = 'return-pending';
                } else if (status === 'rejected') {
                    order.status = 'delivered';
                }
                await order.save();
            }

            // Notifications
            const refundStatusNotification = await createNotification(
                req.app,
                refund.user._id,
                `Refund Request ${status.toUpperCase()}`,
                `Your refund request for order #${refund.order} has been ${status}.`,
                'order',
                `/my-refunds`
            );

            // Email Notification
            try {
                await sendEmail({
                    email: refund.user.email,
                    subject: `Refund Request ${status.toUpperCase()} - CamWorld`,
                    html: getRefundUpdateTemplate(updatedRefund, order),
                    notification: {
                        userId: refund.user._id,
                        notificationId: refundStatusNotification?._id,
                        title: `Refund Request ${status.toUpperCase()} - CamWorld`,
                        message: `Your refund request for order #${refund.order} has been ${status}.`,
                        type: 'refund',
                        link: '/my-refunds'
                    }
                });
            } catch (emailErr) {
                console.error('Email sending failed:', emailErr);
            }

            res.json(updatedRefund);
        } else {
            res.status(404).json({ message: 'Refund not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
