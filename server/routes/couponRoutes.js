const express = require('express');
const router = express.Router();
const Coupon = require('../models/Coupon');
const Order = require('../models/Order');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get all active coupons for users
// @route   GET /api/coupons
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const coupons = await Coupon.find({ 
            isActive: true,
            expiresAt: { $gte: new Date() }
        }).select('code discountType discountAmount minPurchase expiresAt');

        // Filter out coupons already used by this user
        const usedCouponIds = await Order.find({ user: req.user._id, coupon: { $exists: true }, status: { $ne: 'cancelled' } }).distinct('coupon');
        
        const availableCoupons = coupons.filter(c => !usedCouponIds.some(usedId => usedId.toString() === c._id.toString()));

        res.json(availableCoupons);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/validate', protect, async (req, res) => {
    try {
        const { code, cartTotal } = req.body;

        const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

        if (!coupon) {
            return res.status(404).json({ message: 'Invalid coupon code' });
        }

        if (new Date() > coupon.expiresAt) {
            return res.status(400).json({ message: 'Coupon has expired' });
        }

        if (coupon.usageCount >= coupon.usageLimit) {
            return res.status(400).json({ message: 'Coupon usage limit reached' });
        }

        if (cartTotal < coupon.minPurchase) {
            return res.status(400).json({ message: `Minimum purchase of ₹${coupon.minPurchase} required` });
        }

        // Check if user has already used this coupon
        const alreadyUsed = await Order.findOne({ user: req.user._id, coupon: coupon._id, status: { $ne: 'cancelled' } });
        if (alreadyUsed) {
            return res.status(400).json({ message: 'You have already used this coupon code' });
        }

        let discount = 0;
        if (coupon.discountType === 'percentage') {
            discount = (cartTotal * coupon.discountAmount) / 100;
        } else {
            discount = coupon.discountAmount;
        }

        res.json({
            code: coupon.code,
            discountType: coupon.discountType,
            discountAmount: coupon.discountAmount,
            discountValue: discount,
            couponId: coupon._id
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
