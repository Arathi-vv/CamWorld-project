const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const { protect, admin } = require('../middleware/authMiddleware');

const allowedFeedbackTypes = ['Complaint', 'Suggestion', 'Query', 'Appreciation'];
const allowedStatuses = ['New', 'In Progress', 'Resolved'];

// @desc    Submit website feedback
// @route   POST /api/feedback
// @access  Public
router.post('/', async (req, res) => {
    try {
        const { name, email, message, feedbackType } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({ message: 'Name, email, and message are required' });
        }

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            return res.status(400).json({ message: 'Please provide a valid email address' });
        }

        if (feedbackType && !allowedFeedbackTypes.includes(feedbackType)) {
            return res.status(400).json({ message: 'Invalid feedback type' });
        }

        const feedback = await Feedback.create({
            user: req.user?._id,
            name: name.trim(),
            email: email.trim().toLowerCase(),
            message: message.trim(),
            feedbackType: feedbackType || 'Query'
        });

        res.status(201).json({
            message: 'Feedback submitted successfully',
            feedbackId: feedback._id
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get user's feedback
// @route   GET /api/feedback/my-feedback
// @access  Private
router.get('/my-feedback', protect, async (req, res) => {
    try {
        const feedback = await Feedback.find({ email: req.user.email }).sort({ createdAt: -1 });
        res.json(feedback);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all feedback entries
// @route   GET /api/feedback
// @access  Private/Admin
router.get('/', protect, admin, async (req, res) => {
    try {
        const feedback = await Feedback.find({})
            .sort({ createdAt: -1 })
            .populate('user', 'name email');

        res.json(feedback);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update feedback status or reply
// @route   PUT /api/feedback/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const feedback = await Feedback.findById(req.params.id);
        if (!feedback) {
            return res.status(404).json({ message: 'Feedback not found' });
        }

        const { status, adminReply } = req.body;

        if (status !== undefined) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({ message: 'Invalid feedback status' });
            }
            feedback.status = status;
        }

        if (adminReply !== undefined) {
            feedback.adminReply = String(adminReply).trim();
            feedback.repliedAt = feedback.adminReply ? new Date() : null;
        }

        const updatedFeedback = await feedback.save();
        res.json(updatedFeedback);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete feedback entry
// @route   DELETE /api/feedback/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const feedback = await Feedback.findById(req.params.id);
        if (!feedback) {
            return res.status(404).json({ message: 'Feedback not found' });
        }

        await feedback.deleteOne();
        res.json({ message: 'Feedback removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
