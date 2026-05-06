const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');

// Models
const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');
const Category = require('../models/Category');
const Review = require('../models/Review');
const Coupon = require('../models/Coupon');
const ServiceBooking = require('../models/ServiceBooking');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const Feedback = require('../models/Feedback');
const Refund = require('../models/Refund');

// @desc    Dashboard Summary
// @route   GET /api/admin/dashboard
router.get('/dashboard', protect, admin, async (req, res) => {
    try {
        const productCount = await Product.countDocuments();
        const userCount = await User.countDocuments();
        const orderCount = await Order.countDocuments();
        
        // Count statuses
        const pendingOrderCount = await Order.countDocuments({ status: 'pending' });
        const requestCount = await Order.countDocuments({ status: { $in: ['cancel-pending', 'return-pending'] } });
        const newServiceCount = await ServiceBooking.countDocuments({ status: 'Pending' });
        const lowStockCount = await Product.countDocuments({ stock: { $lt: 10 } });

        // Total Sales
        const totalSalesAggregate = await Order.aggregate([
            { $match: { isPaid: true } },
            { $group: { _id: null, total: { $sum: '$totalPrice' } } }
        ]);
        const totalSales = totalSalesAggregate.length > 0 ? totalSalesAggregate[0].total : 0;

        // Daily Orders (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        const dailyOrders = await Order.aggregate([
            { $match: { createdAt: { $gte: sevenDaysAgo } } },
            { $group: { 
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                count: { $sum: 1 }
            } },
            { $sort: { _id: 1 } }
        ]);

        // Recent Orders
        const recentOrders = await Order.find({})
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('user', 'name');

        // Product Sales aggregated
        const productSales = await Order.aggregate([
            { $unwind: '$orderItems' },
            { $group: {
                _id: '$orderItems.product',
                name: { $first: '$orderItems.name' },
                totalQty: { $sum: '$orderItems.qty' },
                revenue: { $sum: { $multiply: ['$orderItems.qty', '$orderItems.price'] } }
            } },
            { $sort: { revenue: -1 } },
            { $limit: 10 }
        ]);

        res.json({
            productCount,
            userCount,
            orderCount,
            pendingOrderCount,
            requestCount,
            newServiceCount,
            lowStockCount,
            totalSales,
            dailyOrders,
            recentOrders,
            productSales
        });
    } catch (error) {
        console.error('Dashboard Error:', error);
        res.status(500).json({ message: error.message });
    }
});

// @desc    Categories Management
// @route   GET /api/admin/categories
router.get('/categories', protect, admin, async (req, res) => {
    try {
        const categories = await Category.find({});
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/categories', protect, admin, async (req, res) => {
    try {
        const category = await Category.create(req.body);
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.put('/categories/:id', protect, admin, async (req, res) => {
    try {
        const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.delete('/categories/:id', protect, admin, async (req, res) => {
    try {
        await Category.findByIdAndDelete(req.params.id);
        res.json({ message: 'Category removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all users
// @route   GET /api/admin/users
router.get('/users', protect, admin, async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.delete('/users/:id', protect, admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user && user.role !== 'admin') {
            await user.deleteOne();
            res.json({ message: 'User removed' });
        } else {
            res.status(400).json({ message: 'Cannot remove admin or user not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/users', protect, admin, async (req, res) => {
    try {
        const { name, email, password, phone, role, address } = req.body;
        
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            name,
            email,
            password,
            phone: phone || 'Not Provided',
            role: role || 'user',
            address,
            isVerified: true
        });

        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.put('/users/:id', protect, admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (req.body.status !== undefined) {
            user.status = req.body.status;
        }
        if (req.body.refundRestrictions !== undefined) {
            user.refundRestrictions = req.body.refundRestrictions;
        }

        if (req.body.name) user.name = req.body.name;
        if (req.body.email) user.email = req.body.email;
        if (req.body.role) user.role = req.body.role;
        if (req.body.phone) user.phone = req.body.phone;

        const updatedUser = await user.save();
        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Coupons Management
router.get('/coupons', protect, admin, async (req, res) => {
    try {
        const coupons = await Coupon.find({});
        res.json(coupons);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/coupons', protect, admin, async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json(coupon);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/coupons/:id', protect, admin, async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(coupon);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/coupons/:id', protect, admin, async (req, res) => {
    try {
        await Coupon.findByIdAndDelete(req.params.id);
        res.json({ message: 'Coupon removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Reviews Management
router.get('/reviews', protect, admin, async (req, res) => {
  try {
    const reviews = await Review.find({}).populate('user', 'name').populate('productId', 'name');
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/reviews/:productId/:reviewId/status', protect, admin, async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (review) {
      review.status = req.body.status;
      review.adminComment = req.body.adminComment || review.adminComment;
      await review.save();
      res.json(review);
    } else {
      res.status(404).json({ message: 'Review not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Payments History
router.get('/payments', protect, admin, async (req, res) => {
    try {
        const payments = await Payment.find({}).populate('user', 'name').populate('orderId', 'totalPrice discountPrice');
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Strategic Analytics Reports
// @route   GET /api/admin/reports
router.get('/reports', protect, admin, async (req, res) => {
    try {
        const { range } = req.query; // Today, Week, Month, Year

        const now = new Date();
        const normalizedRange = String(range || 'Month').trim().toLowerCase();
        let startDate = null;

        if (normalizedRange === 'today') {
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        } else if (normalizedRange === 'week') {
            const startOfWeek = new Date(now);
            startOfWeek.setDate(now.getDate() - now.getDay());
            startOfWeek.setHours(0, 0, 0, 0);
            startDate = startOfWeek;
        } else if (normalizedRange === 'month') {
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        } else if (normalizedRange === 'year') {
            startDate = new Date(now.getFullYear(), 0, 1);
        }

        const dateFilter = startDate ? { createdAt: { $gte: startDate, $lte: now } } : {};
        const paidOrderMatch = { isPaid: true, ...dateFilter };

        // 1. Basic Stats
        const revenueAgg = await Order.aggregate([
            { $match: paidOrderMatch },
            { $group: { _id: null, total: { $sum: '$totalPrice' } } }
        ]);
        const revenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;
        const orders = await Order.countDocuments(dateFilter);
        const paidOrders = await Order.countDocuments({ isPaid: true, ...dateFilter });
        const pendingOrders = await Order.countDocuments({ status: 'pending', ...dateFilter });
        const totalServices = await ServiceBooking.countDocuments(dateFilter);
        const totalFeedback = await Feedback.countDocuments(dateFilter);
        const pendingFeedback = await Feedback.countDocuments({ status: { $ne: 'resolved' }, ...dateFilter });

        const refundAgg = await Refund.aggregate([
            { $match: { status: 'completed', ...dateFilter } },
            { $group: { _id: null, total: { $sum: '$refundAmount' }, count: { $sum: 1 } } }
        ]);
        const totalRefundAmount = refundAgg.length > 0 ? refundAgg[0].total : 0;
        const totalRefunds = refundAgg.length > 0 ? refundAgg[0].count : 0;

        const stats = { revenue, orders, paidOrders, pendingOrders, totalRefundAmount, totalRefunds, totalServices, totalFeedback, pendingFeedback };

        // 2. Monthly Sales (last 12 months)
        const monthlySales = await Order.aggregate([
            { $match: paidOrderMatch },
            { $group: {
                _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
                sales: { $sum: '$totalPrice' },
                orders: { $sum: 1 }
            } },
            { $sort: { _id: -1 } },
            { $limit: 12 },
            { $sort: { _id: 1 } },
            { $project: { name: '$_id', sales: 1, orders: 1, _id: 0 } }
        ]);

        // 3. Daily Sales (last 14 days)
        const fourteenDaysAgo = new Date();
        fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
        const dailyDateMatch = startDate
            ? { createdAt: { $gte: startDate, $lte: now } }
            : { createdAt: { $gte: fourteenDaysAgo, $lte: now } };
        const dailySales = await Order.aggregate([
            { $match: { isPaid: true, ...dailyDateMatch } },
            { $group: {
                _id: { $dateToString: { format: "%m-%d", date: "$createdAt" } },
                sales: { $sum: '$totalPrice' },
                orders: { $sum: 1 }
            } },
            { $sort: { _id: 1 } },
            { $project: { name: '$_id', sales: 1, orders: 1, _id: 0 } }
        ]);

        // 4. Weekly Sales (last 8 weeks)
        const eightWeeksAgo = new Date();
        eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56);
        const weeklyDateMatch = startDate
            ? { createdAt: { $gte: startDate, $lte: now } }
            : { createdAt: { $gte: eightWeeksAgo, $lte: now } };
        const weeklySales = await Order.aggregate([
            { $match: { isPaid: true, ...weeklyDateMatch } },
            { $group: {
                _id: { $dateToString: { format: "%Y-W%V", date: "$createdAt" } },
                sales: { $sum: '$totalPrice' },
                orders: { $sum: 1 }
            } },
            { $sort: { _id: 1 } },
            { $project: { name: '$_id', sales: 1, orders: 1, _id: 0 } }
        ]);

        // 5. Yearly Sales
        const yearlySales = await Order.aggregate([
            { $match: paidOrderMatch },
            { $group: {
                _id: { $dateToString: { format: "%Y", date: "$createdAt" } },
                sales: { $sum: '$totalPrice' },
                orders: { $sum: 1 }
            } },
            { $sort: { _id: 1 } },
            { $project: { name: '$_id', sales: 1, orders: 1, _id: 0 } }
        ]);

        // 6. Top Products
        const topProducts = await Order.aggregate([
            { $match: dateFilter },
            { $unwind: '$orderItems' },
            { $group: {
                _id: '$orderItems.product',
                name: { $first: '$orderItems.name' },
                totalQty: { $sum: '$orderItems.qty' },
                revenue: { $sum: { $multiply: ['$orderItems.qty', '$orderItems.price'] } }
            } },
            { $sort: { revenue: -1 } },
            { $limit: 10 }
        ]);

        // 7. Recent Transactions & Refunds
        const recentTransactions = await Order.find({ isPaid: true, ...dateFilter }).populate('user', 'name').sort({ createdAt: -1 }).limit(5);
        const recentRefunds = await Refund.find(dateFilter).populate('user', 'name').sort({ createdAt: -1 }).limit(5);

        // 8. Payment Method Stats
        const paymentMethodStats = await Order.aggregate([
            { $match: dateFilter },
            { $group: { _id: '$paymentMethod', value: { $sum: 1 } } },
            { $project: { name: '$_id', value: 1, _id: 0 } }
        ]);

        // 9. Category Revenue
        const categoryRevenue = await Order.aggregate([
            { $match: dateFilter },
            { $unwind: '$orderItems' },
            { $lookup: {
                from: 'products',
                localField: 'orderItems.product',
                foreignField: '_id',
                as: 'productDetails'
            } },
            { $unwind: '$productDetails' },
            { $group: {
                _id: '$productDetails.category',
                value: { $sum: { $multiply: ['$orderItems.qty', '$orderItems.price'] } }
            } },
            { $project: { name: '$_id', value: 1, _id: 0 } }
        ]);

        // 10. Review Stats
        const allReviews = await Review.find(dateFilter);
        const approvedReviews = allReviews.filter(r => r.status === 'approved').length;
        const pendingReviews = allReviews.filter(r => r.status === 'pending').length;
        const rejectedReviews = allReviews.filter(r => r.status === 'rejected').length;
        const averageRating = allReviews.length > 0 
            ? (allReviews.reduce((acc, r) => acc + r.rating, 0) / allReviews.length).toFixed(1)
            : 0;

        const ratingDistribution = [5, 4, 3, 2, 1].map(stars => ({
            stars,
            count: allReviews.filter(r => r.rating === stars).length
        }));

        const topRatedProducts = await Review.aggregate([
            { $match: { status: 'approved', ...dateFilter } },
            { $group: {
                _id: '$productId',
                avgRating: { $avg: '$rating' },
                reviewCount: { $sum: 1 }
            } },
            { $sort: { avgRating: -1, reviewCount: -1 } },
            { $limit: 5 },
            { $lookup: {
                from: 'products',
                localField: '_id',
                foreignField: '_id',
                as: 'product'
            } },
            { $unwind: '$product' },
            { $project: { name: '$product.name', avgRating: { $round: ['$avgRating', 1] }, reviewCount: 1, _id: 0 } }
        ]);

        const reviewStats = { averageRating, approvedReviews, pendingReviews, rejectedReviews, ratingDistribution, topRatedProducts };

        res.json({
            stats,
            monthlySales,
            topProducts,
            recentTransactions,
            recentRefunds,
            paymentMethodStats,
            categoryRevenue,
            weeklySales,
            dailySales,
            yearlySales,
            reviewStats
        });
    } catch (error) {
        console.error('Reports Error:', error);
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all notifications (admin)
// @route   GET /api/admin/notifications
router.get('/notifications', protect, admin, async (req, res) => {
    try {
        const { status, type, search } = req.query;
        let query = {};

        if (status && status !== 'all') query.status = status;
        if (type && type !== 'all') query.type = type;
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { message: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { notificationId: { $regex: search, $options: 'i' } }
            ];
        }

        const notifications = await Notification.find(query)
            .populate('user', 'name email')
            .sort({ createdAt: -1 })
            .limit(100);

        res.json({ notifications });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Resend notification
// @route   POST /api/admin/notifications/:id/resend
router.post('/notifications/:id/resend', protect, admin, async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id).populate('user');
        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        // Send Email logic
        const sendEmail = require('../utils/sendEmail');
        try {
            await sendEmail({
                email: notification.email || notification.user.email,
                subject: notification.title,
                html: `<p>${notification.message}</p>`
            });
            
            notification.status = 'sent';
            notification.sentAt = Date.now();
            notification.failureReason = null;
        } catch (err) {
            notification.status = 'failed';
            notification.failureReason = err.message;
        }

        await notification.save();
        res.json(notification);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all feedback entries
// @route   GET /api/admin/feedback
router.get('/feedback', protect, admin, async (req, res) => {
    try {
        const feedback = await Feedback.find({}).sort({ createdAt: -1 });
        res.json(feedback);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update feedback entry
// @route   PUT /api/admin/feedback/:id
router.get('/feedback/:id', protect, admin, async (req, res) => {
    try {
        const feedback = await Feedback.findById(req.params.id);
        if (feedback) {
            res.json(feedback);
        } else {
            res.status(404).json({ message: 'Feedback not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.put('/feedback/:id', protect, admin, async (req, res) => {
    try {
        const feedback = await Feedback.findById(req.params.id);
        if (feedback) {
            feedback.status = req.body.status || feedback.status;
            feedback.adminReply = req.body.adminReply || feedback.adminReply;
            
            const updatedFeedback = await feedback.save();
            res.json(updatedFeedback);
        } else {
            res.status(404).json({ message: 'Feedback not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete feedback entry
// @route   DELETE /api/admin/feedback/:id
router.delete('/feedback/:id', protect, admin, async (req, res) => {
    try {
        const feedback = await Feedback.findById(req.params.id);
        if (feedback) {
            await feedback.deleteOne();
            res.json({ message: 'Feedback entry removed' });
        } else {
            res.status(404).json({ message: 'Feedback entry not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
