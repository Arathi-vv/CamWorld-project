const express = require('express');
const router = express.Router();
const ServiceBooking = require('../models/ServiceBooking');
const User = require('../models/User');
const { protect, admin } = require('../middleware/authMiddleware');
const { createNotification } = require('../utils/notificationHelper');
const sendEmail = require('../utils/sendEmail');
const sendSMS = require('../utils/sendSMS');
const { getServiceUpdateTemplate } = require('../utils/emailTemplates');

// @desc    Create new service request
// @route   POST /api/services
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { type, description, preferredDate, preferredTime, address, phone, orderId } = req.body;

        if (type !== 'New Installation' && !description) {
            return res.status(400).json({ message: 'Description is required' });
        }

        if (!preferredDate) {
            return res.status(400).json({ message: 'Preferred date is required' });
        }

        const normalizedPreferredDate = new Date(preferredDate);
        if (Number.isNaN(normalizedPreferredDate.getTime())) {
            return res.status(400).json({ message: 'Preferred date is invalid' });
        }

        const normalizedPreferredTime = typeof preferredTime === 'string' ? preferredTime.trim() : '';
        if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(normalizedPreferredTime)) {
            return res.status(400).json({ message: 'Preferred time is required in HH:MM format' });
        }

        const normalizedAddress =
            typeof address === 'string'
                ? { addressLine: address.trim() }
                : {
                    addressLine: address?.addressLine?.trim?.() || address?.street?.trim?.() || '',
                    city: address?.city || '',
                    state: address?.state || '',
                    pincode: address?.pincode || address?.zipCode || ''
                };

        if (!normalizedAddress.addressLine) {
            return res.status(400).json({ message: 'Service address is required' });
        }

        const serviceRequest = await ServiceBooking.create({
            user: req.user._id,
            order: orderId || null,
            type,
            description,
            preferredDate: normalizedPreferredDate,
            preferredTime: normalizedPreferredTime,
            address: normalizedAddress,
            phone
        });

        // Notify Admins
        const admins = await User.find({ role: 'admin' });
        for (const adminUser of admins) {
            await createNotification(
                req.app,
                adminUser._id,
                'New Service Request',
                `A new service request (#${serviceRequest._id}) has been submitted by ${req.user.name}`,
                'service',
                `/admin/services`
            );
        }

        // Confirmation email to customer
        try {
            await sendEmail({
                email: req.user.email,
                subject: `Service Request Received - #${serviceRequest._id}`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; line-height: 1.6; color: #111;">
                        <h2>Service Request Confirmed</h2>
                        <p>Your service request has been received successfully.</p>
                        <p><strong>Request ID:</strong> ${serviceRequest._id}</p>
                        <p><strong>Type:</strong> ${serviceRequest.type}</p>
                        <p><strong>Preferred Date:</strong> ${new Date(serviceRequest.preferredDate).toLocaleDateString()}</p>
                        <p><strong>Preferred Time:</strong> ${serviceRequest.preferredTime || 'N/A'}</p>
                    </div>
                `,
                notification: {
                    userId: req.user._id,
                    title: `Service Request Received - #${serviceRequest._id}`,
                    message: `Your service request #${serviceRequest._id} has been submitted successfully.`,
                    type: 'service',
                    link: '/my-services'
				}
            });
        } catch (emailErr) {
            console.error('Service request confirmation email failed:', emailErr);
        }

        res.status(201).json(serviceRequest);
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all service requests
// @route   GET /api/services
// @access  Private/Admin
router.get('/', protect, admin, async (req, res) => {
    try {
        const requests = await ServiceBooking.find({}).populate('user', 'name email').populate('order');
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get my service requests
// @route   GET /api/services/myrequests
// @access  Private
router.get('/myrequests', protect, async (req, res) => {
    try {
        const requests = await ServiceBooking.find({ user: req.user._id }).populate('order');
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update service request status
// @route   PUT /api/services/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const request = await ServiceBooking.findById(req.params.id);
        if (request) {
            const oldStatus = request.status;
            request.status = req.body.status || request.status;
            request.technician = req.body.technician || request.technician;
            request.adminNotes = req.body.adminNotes || request.adminNotes;

            const updatedRequest = await request.save();

            // Notify User of status change
            if (oldStatus !== req.body.status) {
                const statusNotification = await createNotification(
                    req.app,
                    request.user,
                    'Service Status Updated',
                    `Your service request #${request._id} status has been updated to ${req.body.status}.`,
                    'service',
                    `/my-services`
                );

                // Send Email Notification
                const user = await User.findById(request.user);
                if (user) {
                    await sendEmail({
                        email: user.email,
                        subject: `Service Request Update - #${request._id}`,
                        html: getServiceUpdateTemplate(request),
                        notification: {
                            userId: user._id,
                            notificationId: statusNotification?._id,
                            title: `Service Request Update - #${request._id}`,
                            message: `Your service request #${request._id} status has been updated to ${request.status}.`,
                            type: 'service',
                            link: '/my-services'
                        }
                    });

                    // Send SMS Notification
                    await sendSMS({
                        phone: user.phone,
                        message: `Hello ${user.name}, your service request #${request._id} status has been updated to ${request.status}.`
                    });
                }
            }

            res.json(updatedRequest);
        } else {
            res.status(404).json({ message: 'Service request not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Cancel service request
// @route   PUT /api/services/:id/cancel
// @access  Private
router.put('/:id/cancel', protect, async (req, res) => {
    try {
        const request = await ServiceBooking.findById(req.params.id);

        if (request) {
            if (request.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
                return res.status(401).json({ message: 'Not authorized' });
            }

            if (request.status === 'Completed' || request.status === 'Cancelled') {
                return res.status(400).json({ message: 'Cannot cancel request at this stage' });
            }

            request.status = 'Cancelled';
            const updatedRequest = await request.save();

            // Notify Admin of user cancellation
            const admins = await User.find({ role: 'admin' });
            for (const adminUser of admins) {
                await createNotification(
                    req.app,
                    adminUser._id,
                    'Service Order Cancelled',
                    `Service request #${request._id} has been cancelled by the user.`,
                    'service',
                    `/admin/services`
                );
            }

            res.json(updatedRequest);
        } else {
            res.status(404).json({ message: 'Service request not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete service request
// @route   DELETE /api/services/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const request = await ServiceBooking.findById(req.params.id);
        if (request) {
            await request.deleteOne();
            res.json({ message: 'Service request removed' });
        } else {
            res.status(404).json({ message: 'Service request not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
