const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Payment = require('../models/Payment');
const { protect, admin } = require('../middleware/authMiddleware');
const { createNotification } = require('../utils/notificationHelper');

const Coupon = require('../models/Coupon');
const { 
    getOrderConfirmationTemplate, 
    getStatusUpdateTemplate 
} = require('../utils/emailTemplates');
const sendEmail = require('../utils/sendEmail');
const sendSMS = require('../utils/sendSMS');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const {
            orderItems,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            taxPrice,
            shippingPrice,
            discountPrice,
            coupon,
            totalPrice,
            paymentResult,
        } = req.body;

        if (orderItems && orderItems.length === 0) {
            res.status(400).json({ message: 'No order items' });
            return;
        } else {
            const order = new Order({
                orderItems,
                user: req.user._id,
                shippingAddress,
                paymentMethod,
                itemsPrice,
                taxPrice,
                shippingPrice,
                discountPrice,
                coupon,
                totalPrice,
                paymentResult,
                isPaid: paymentResult && paymentResult.status === 'completed' ? true : false,
                paidAt: paymentResult && paymentResult.status === 'completed' ? Date.now() : null
            });

            const createdOrder = await order.save();
            
            // Reduce stock
            for (const item of createdOrder.orderItems) {
                const product = await Product.findById(item.product);
                if (product) {
                    product.stock -= item.qty;
                    if (product.stock < 0) product.stock = 0;
                    await product.save();
                }
            }

            // Record payment in Payment model if paid
            if (createdOrder.isPaid) {
                await Payment.create({
                    orderId: createdOrder._id,
                    user: req.user._id,
                    amount: createdOrder.totalPrice,
                    method: createdOrder.paymentMethod,
                    transactionId: paymentResult?.id,
                    status: 'succeeded',
                    paidAt: createdOrder.paidAt,
                    paymentGatewayResponse: paymentResult
                });
            } else if (createdOrder.paymentMethod === 'COD') {
                await Payment.create({
                    orderId: createdOrder._id,
                    user: req.user._id,
                    amount: createdOrder.totalPrice,
                    method: 'COD',
                    status: 'pending'
                });
            }

            // Increment coupon usage if applied
            if (coupon) {
                await Coupon.findByIdAndUpdate(coupon, { $inc: { usageCount: 1 } });
            }

            // Send Order Confirmation Email
            try {
                await sendEmail({
                    email: req.user.email,
                    subject: `Order Confirmation - #${createdOrder._id}`,
                    html: getOrderConfirmationTemplate(createdOrder),
                    notification: {
                        userId: req.user._id,
                        title: `Order Confirmation - #${createdOrder._id}`,
                        message: `Your order #${createdOrder._id} has been placed successfully.`,
                        type: 'order',
                        link: `/order/${createdOrder._id}`
                    }
                });
            } catch (err) { console.error('Order email failed:', err); }

            // Send SMS Notification
            try {
                await sendSMS({
                    phone: req.user.phone,
                    message: `Hello ${req.user.name}, your CamWorld order #${createdOrder._id} for ₹${createdOrder.totalPrice} has been placed successfully!`
                });
            } catch (err) { console.error('SMS failed:', err); }

            // Notify Admins
            try {
                const admins = await User.find({ role: 'admin' });
                for (const adminUser of admins) {
                    await createNotification(
                        req.app,
                        adminUser._id,
                        'New Order Received',
                        `Order #${createdOrder._id} has been placed by ${req.user.name}`,
                        'order',
                        `/admin/orders`
                    );
                }
            } catch (err) { console.error('Admin notification failed:', err); }

            res.status(201).json(createdOrder);
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
router.get('/myorders', protect, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(404).json({ message: 'Order not found' });
        }

        const order = await Order.findById(req.params.id).populate('user', 'name email');

        if (order) {
            res.json(order);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
// @access  Private
router.put('/:id/pay', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            order.isPaid = true;
            order.paidAt = Date.now();
            order.paymentResult = {
                id: req.body.id,
                status: req.body.status,
                update_time: req.body.update_time,
                email_address: req.body.email_address,
            };

            const updatedOrder = await order.save();

            // Record/Update Payment
            await Payment.findOneAndUpdate(
                { orderId: updatedOrder._id },
                {
                    status: 'succeeded',
                    paidAt: updatedOrder.paidAt,
                    transactionId: req.body.id,
                    paymentGatewayResponse: req.body
                },
                { upsert: true }
            );

            try {
                const user = await User.findById(order.user);
                if (user) {
                    await sendEmail({
                        email: user.email,
                        subject: `Payment Successful - Order #${order._id}`,
                        html: `
                            <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; line-height: 1.6; color: #111;">
                                <h2>Payment Successful</h2>
                                <p>Your payment for order <strong>#${order._id}</strong> has been received.</p>
                                <p><strong>Amount:</strong> Rs. ${Number(order.totalPrice || 0).toLocaleString('en-IN')}</p>
                            </div>
                        `,
                        notification: {
                            userId: user._id,
                            title: `Payment Successful - Order #${order._id}`,
                            message: `Your payment for order #${order._id} was successful.`,
                            type: 'payment',
                            link: `/order/${order._id}`
                        }
                    });
                }
            } catch (emailErr) {
                console.error('Payment success email failed:', emailErr);
            }

            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update order to delivered
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
router.put('/:id/deliver', protect, admin, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            order.isDelivered = true;
            order.deliveredAt = Date.now();
            order.status = 'delivered';

            let paymentUpdated = false;
            if (!order.isPaid) {
                order.isPaid = true;
                order.paidAt = Date.now();
                paymentUpdated = true;
            }

            const updatedOrder = await order.save();

            if (paymentUpdated) {
                await Payment.findOneAndUpdate(
                    { orderId: updatedOrder._id },
                    {
                        status: 'succeeded',
                        paidAt: updatedOrder.paidAt
                    },
                    { upsert: true }
                );
            }

            // Notify User
            await createNotification(
                req.app,
                order.user,
                'Order Delivered',
                `Your order #${order._id} has been delivered successfully.`,
                'order',
                `/order/${order._id}`
            );

            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
router.put('/:id/cancel', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
                return res.status(401).json({ message: 'Not authorized' });
            }

            if (order.isDelivered) {
                return res.status(400).json({ message: 'Cannot cancel delivered order' });
            }

            order.status = 'cancelled';
            const updatedOrder = await order.save();

            // Restore stock
            for (const item of updatedOrder.orderItems) {
                const product = await Product.findById(item.product);
                if (product) {
                    product.stock += item.qty;
                    await product.save();
                }
            }

            // Notify if admin cancelled
            if (req.user.role === 'admin') {
                await createNotification(
                    req.app,
                    order.user,
                    'Order Cancelled',
                    `Your order #${order._id} has been cancelled by the administrator.`,
                    'order',
                    `/order/${order._id}`
                );
            }

            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
router.get('/', protect, admin, async (req, res) => {
    try {
        const orders = await Order.find({})
            .populate('user', 'id name')
            .populate('orderItems.product', 'category name');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
router.put('/:id/status', protect, admin, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            const oldStatus = order.status;
            order.status = req.body.status;

            let paymentUpdated = false;
            if (req.body.status === 'delivered') {
                order.isDelivered = true;
                order.deliveredAt = order.deliveredAt || Date.now();
                if (!order.isPaid) {
                    order.isPaid = true;
                    order.paidAt = Date.now();
                    paymentUpdated = true;
                }
            } else if (req.body.status === 'returned' || req.body.status === 'cancelled') {
                order.isDelivered = false;
                order.deliveredAt = null;
            } else {
                order.isDelivered = false;
                order.deliveredAt = null;
                if (order.paymentMethod === 'COD' || order.paymentMethod === 'Cash On Delivery' || order.paymentMethod === 'NetBanking' || order.paymentMethod === 'Card' || order.paymentMethod === 'UPI') {
                    // For non-delivered statuses, keep payment status as is or update if COD
                    if (order.paymentMethod === 'COD') {
                        order.isPaid = false;
                        order.paidAt = null;
                    }
                }
            }

            const updatedOrder = await order.save();

            if (paymentUpdated) {
                await Payment.findOneAndUpdate(
                    { orderId: updatedOrder._id },
                    {
                        status: 'succeeded',
                        paidAt: updatedOrder.paidAt
                    },
                    { upsert: true }
                );
            }

            // Handle stock restoration if status changed to cancelled or returned
            if (oldStatus !== 'cancelled' && oldStatus !== 'returned' && (req.body.status === 'cancelled' || req.body.status === 'returned')) {
                for (const item of updatedOrder.orderItems) {
                    const product = await Product.findById(item.product);
                    if (product) {
                        product.stock += item.qty;
                        await product.save();
                    }
                }
            }
            // Handle stock reduction if status changed FROM cancelled or returned (restoring an order)
            else if ((oldStatus === 'cancelled' || oldStatus === 'returned') && req.body.status !== 'cancelled' && req.body.status !== 'returned') {
                for (const item of updatedOrder.orderItems) {
                    const product = await Product.findById(item.product);
                    if (product) {
                        product.stock -= item.qty;
                        if (product.stock < 0) product.stock = 0;
                        await product.save();
                    }
                }
            }

            // Notify User of status change
            if (oldStatus !== req.body.status) {
                const statusNotification = await createNotification(
                    req.app,
                    order.user,
                    'Order Status Updated',
                    `Your order #${order._id} status has been updated to ${req.body.status}.`,
                    'order',
                    `/order/${order._id}`
                );

                // Send Status Update Email
                const user = await User.findById(order.user);
                if (user) {
                    await sendEmail({
                        email: user.email,
                        subject: `Order Status Updated - #${order._id}`,
                        html: getStatusUpdateTemplate(order, req.body.status),
                        notification: {
                            userId: user._id,
                            notificationId: statusNotification?._id,
                            title: `Order Status Updated - #${order._id}`,
                            message: `Your order #${order._id} status has been updated to ${req.body.status}.`,
                            type: 'order',
                            link: `/order/${order._id}`
                        }
                    });

                    // Send SMS Notification
                    await sendSMS({
                        phone: user.phone,
                        message: `Hello ${user.name}, your CamWorld order #${order._id} status has been updated to ${req.body.status}.`
                    });
                }
            }

            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            await order.deleteOne();
            res.json({ message: 'Order removed' });
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Request order cancellation
// @route   PUT /api/orders/:id/request-cancel
// @access  Private
router.put('/:id/request-cancel', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            if (order.user.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }
            if (order.status !== 'pending' && order.status !== 'shipped') {
                return res.status(400).json({ message: 'Can only request cancellation for non-delivered orders' });
            }
            order.status = 'cancel-pending';
            order.cancelRequest = {
                isRequested: true,
                reason: req.body.reason,
                requestedAt: Date.now()
            };
            const updatedOrder = await order.save();
            
            // Notify Admins
            const admins = await User.find({ role: 'admin' });
            for (const adminUser of admins) {
                await createNotification(
                    req.app, 
                    adminUser._id, 
                    'Cancellation Request', 
                    `Order #${order._id} cancellation requested.`, 
                    'order', 
                    `/admin/orders`
                );
            }
            
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Request order return
// @route   PUT /api/orders/:id/request-return
// @access  Private
router.put('/:id/request-return', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            if (order.user.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }
            if (!order.isDelivered) {
                return res.status(400).json({ message: 'Can only return delivered orders' });
            }
            order.status = 'return-pending';
            order.returnRequest = {
                isRequested: true,
                reason: req.body.reason,
                requestedAt: Date.now()
            };
            const updatedOrder = await order.save();

            // Notify Admins
            const admins = await User.find({ role: 'admin' });
            for (const adminUser of admins) {
                await createNotification(
                    req.app, 
                    adminUser._id, 
                    'Return Request', 
                    `Order #${order._id} return requested.`, 
                    'order', 
                    `/admin/orders`
                );
            }

            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
