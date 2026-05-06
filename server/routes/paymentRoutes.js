const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { protect } = require('../middleware/authMiddleware');

// Get keys from environment variables with safe fallbacks
const RAZORPAY_KEY = process.env.RAZORPAY_KEY_ID || 'rzp_test_ShiXpVXl40zjqN';
const RAZORPAY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'NRP6IT7RSAeswuNXLjvGbbLE';

// Initialize Razorpay instance
const instance = new Razorpay({
    key_id: RAZORPAY_KEY,
    key_secret: RAZORPAY_SECRET,
});

/**
 * @desc    Create Razorpay order
 * @route   POST /api/payment/razorpay
 * @access  Private
 */
router.post('/razorpay', protect, async (req, res) => {
    try {
        const { amount } = req.body;

        if (!amount || isNaN(amount)) {
            return res.status(400).json({ 
                success: false, 
                message: 'A valid amount is required for payment' 
            });
        }

        const options = {
            amount: Math.round(amount * 100), // convert to paise, must be integer
            currency: 'INR',
            receipt: `rcpt_${Date.now().toString().slice(-10)}`,
            payment_capture: 1 // Auto capture
        };

        const order = await instance.orders.create(options);
        
        if (!order) {
            throw new Error('Order creation failed in Razorpay');
        }

        res.status(201).json({
            success: true,
            ...order
        });
    } catch (error) {
        console.error('Razorpay Order Error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Payment order creation failed',
            error: error.message || 'Unknown Razorpay error'
        });
    }
});

/**
 * @desc    Verify Razorpay payment
 * @route   POST /api/payment/verify
 * @access  Private
 */
router.post('/verify', protect, async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ 
                success: false, 
                message: 'Missing required payment verification parameters' 
            });
        }

        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', RAZORPAY_SECRET)
            .update(body.toString())
            .digest('hex');

        if (expectedSignature === razorpay_signature) {
            res.status(200).json({ 
                success: true, 
                message: 'Payment verified successfully',
                status: 'success' 
            });
        } else {
            console.warn(`Payment verification failed for Order: ${razorpay_order_id}`);
            res.status(400).json({ 
                success: false, 
                message: 'Payment signature mismatch',
                status: 'failure' 
            });
        }
    } catch (error) {
        console.error('Verification Error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Internal server error during verification' 
        });
    }
});

/**
 * @desc    Get Razorpay Client ID (key_id)
 * @route   GET /api/payment/config
 * @access  Public
 */
router.get('/config', (req, res) => {
    res.json({ key: RAZORPAY_KEY });
});

module.exports = router;
