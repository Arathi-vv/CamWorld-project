const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Wishlist = require('../models/Wishlist');
const OTP = require('../models/OTP');
const LoginHistory = require('../models/LoginHistory');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { createNotification } = require('../utils/notificationHelper');
const sendEmail = require('../utils/sendEmail');
const sendSMS = require('../utils/sendSMS');
const { getRegistrationTemplate, getResetPasswordTemplate, getVerificationOTPTemplate, getVerificationLinkTemplate, getResetPasswordOTPTemplate } = require('../utils/emailTemplates');
const { protect, admin } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

// Multer Config
const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, 'uploads/profiles/');
    },
    filename(req, file, cb) {
        cb(null, `user-${req.user._id}-${Date.now()}${path.extname(file.originalname)}`);
    },
});

function checkFileType(file, cb) {
    const filetypes = /jpg|jpeg|png/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb('Images only!');
    }
}

const upload = multer({
    storage,
    fileFilter(req, file, cb) {
        checkFileType(file, cb);
    },
});

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            if (!user.isVerified) {
                try {
                    const activeOtp = await OTP.findOne({
                        userId: user._id,
                        type: 'verification',
                        expiresAt: { $gt: Date.now() }
                    });

                    const otpCode = activeOtp?.otp || Math.floor(100000 + Math.random() * 900000).toString();

                    if (!activeOtp) {
                        await OTP.findOneAndUpdate(
                            { userId: user._id, type: 'verification' },
                            { otp: otpCode, expiresAt: new Date(Date.now() + 10 * 60 * 1000) },
                            { upsert: true }
                        );
                    }

                    await sendEmail({
                        email: user.email,
                        subject: 'CamWorld - Your Verification Code',
                        html: getVerificationOTPTemplate(user.name, otpCode),
                        notification: {
                            userId: user._id,
                            title: 'CamWorld - Verification Code',
                            message: 'A verification code was sent after login attempt.',
                            type: 'account',
                            link: '/verify-email'
                        }
                    });

                    return res.status(401).json({
                        message: 'Account is not verified. A 6-digit verification code has been sent to your email.',
                        needsVerification: true
                    });
                } catch (otpError) {
                    console.error('Failed to send verification OTP on login:', otpError.message);
                    return res.status(401).json({
                        message: 'Account is not verified. Please open Verify Now and click Resend Code.',
                        needsVerification: true
                    });
                }
            }

            if (user.status === 'Suspended') {
                return res.status(403).json({ message: 'Account is suspended. Please contact support.' });
            }

            // Track Login History
            await LoginHistory.create({
                user: user._id,
                ipAddress: req.ip || req.connection.remoteAddress,
                device: req.headers['user-agent'],
                status: 'Success',
                loginTime: new Date()
            });

            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                token: generateToken(user._id),
            });
        } else {
            if (user) {
                await LoginHistory.create({
                    user: user._id,
                    ipAddress: req.ip || req.connection.remoteAddress,
                    device: req.headers['user-agent'],
                    status: 'Failed',
                    loginTime: new Date()
                });
            }
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
router.post('/', async (req, res) => {
    const { name, email, password, phone } = req.body;

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            if (userExists.isVerified) {
                return res.status(400).json({ message: 'User already exists and is already verified. Please login.' });
            }
            
            const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
            await OTP.findOneAndUpdate(
                { userId: userExists._id, type: 'verification' },
                { $set: { otp: otpCode, expiresAt: new Date(Date.now() + 10 * 60 * 1000) } },
                { upsert: true, new: true }
            );

            userExists.name = name;
            userExists.phone = phone;
            userExists.password = password; 
            await userExists.save();

            await sendEmail({
                email: userExists.email,
                subject: `CamWorld - Your Verification Code (Resent - ${new Date().toLocaleTimeString()})`,
                html: getVerificationOTPTemplate(name, otpCode),
                notification: {
                    userId: userExists._id,
                    title: 'CamWorld - Verification Code (Resent)',
                    message: 'A new email verification code has been sent to your account.',
                    type: 'account',
                    link: '/verify-email'
                }
            });

            return res.status(200).json({ message: 'User already exists but is unverified. A new OTP code has been sent to your email.' });
        }

        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        
        const user = await User.create({
            name,
            email,
            password,
            phone,
            isVerified: false
        });

        if (user) {
            await OTP.create({
                userId: user._id,
                otp: otpCode,
                type: 'verification',
                expiresAt: new Date(Date.now() + 10 * 60 * 1000)
            });

            try {
                await sendEmail({
                    email: user.email,
                    subject: 'CamWorld - Your Verification Code',
                    html: getVerificationOTPTemplate(user.name, otpCode),
                    notification: {
                        userId: user._id,
                        title: 'CamWorld - Verification Code',
                        message: 'Your email verification code has been generated.',
                        type: 'account',
                        link: '/verify-email'
                    }
                });

                res.status(201).json({ message: 'Registration successful! Please check your email for the 6-digit verification code.' });
            } catch (err) {
                console.error(err);
                res.status(500).json({ message: 'User created but failed to send OTP. Please try logging in to resend.' });
            }
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Verify email with OTP
// @route   POST /api/users/verify-otp
// @access  Public
router.post('/verify-otp', async (req, res) => {
    try {
        const { email, otp } = req.body;
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const otpRecord = await OTP.findOne({
            userId: user._id,
            otp: otp,
            type: 'verification',
            expiresAt: { $gt: Date.now() }
        });

        if (!otpRecord) {
            return res.status(400).json({ message: 'Invalid or expired OTP code.' });
        }

        user.isVerified = true;
        await user.save();
        
        await OTP.deleteOne({ _id: otpRecord._id });

        // Notify Admins
        const admins = await User.find({ role: 'admin' });
        for (const adminUser of admins) {
            await createNotification(
                req.app,
                adminUser._id,
                'New User Verified',
                `${user.name} has verified their email with OTP.`,
                'user',
                `/admin/users`
            );
        }

        // Send Welcome Template
        try {
            await sendEmail({
                email: user.email,
                subject: 'CamWorld - Welcome Aboard!',
                html: getRegistrationTemplate(user.name),
                notification: {
                    userId: user._id,
                    title: 'CamWorld - Welcome Aboard!',
                    message: 'Your account has been verified successfully. Welcome to CamWorld.',
                    type: 'account',
                    link: '/profile'
                }
            });
        } catch (err) { console.error('Welcome email failed:', err); }

        res.json({ message: 'Account verified successfully! You can now login.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Resend OTP Code
// @route   POST /api/users/resend-otp
// @access  Public
router.post('/resend-otp', async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user || user.isVerified) {
            return res.status(400).json({ message: 'Invalid request or user already verified.' });
        }

        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        
        await OTP.findOneAndUpdate(
            { userId: user._id, type: 'verification' },
            { $set: { otp: otpCode, expiresAt: new Date(Date.now() + 10 * 60 * 1000) } },
            { upsert: true, new: true }
        );

        await sendEmail({
            email: user.email,
            subject: `CamWorld - Your New Verification Code (${new Date().toLocaleTimeString()})`,
            html: getVerificationOTPTemplate(user.name, otpCode),
            notification: {
                userId: user._id,
                title: 'CamWorld - New Verification Code',
                message: 'A new OTP has been sent for email verification.',
                type: 'account',
                link: '/verify-email'
            }
        });

        res.json({ message: 'A new 6-digit code has been sent to your email.' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to resend OTP.' });
    }
});

// @desc    Admin login
// @route   POST /api/users/admin-login
router.post('/admin-login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && user.role === 'admin' && (await user.matchPassword(password))) {
            // Track Login History
            await LoginHistory.create({
                user: user._id,
                ipAddress: req.ip || req.connection.remoteAddress,
                device: req.headers['user-agent'],
                status: 'Success',
                loginTime: new Date()
            });

            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                token: generateToken(user._id),
            });
        } else {
            if (user) {
                await LoginHistory.create({
                    user: user._id,
                    ipAddress: req.ip || req.connection.remoteAddress,
                    device: req.headers['user-agent'],
                    status: 'Failed',
                    loginTime: new Date()
                });
            }
            res.status(401).json({ message: 'Invalid admin credentials' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

const { OAuth2Client } = require('google-auth-library');
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// @desc    Auth user with Google
// @route   POST /api/users/google-login
router.post('/google-login', async (req, res) => {
    const { token } = req.body;

    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const { name, email, picture } = ticket.getPayload();

        let user = await User.findOne({ email });

        if (!user) {
            user = await User.create({
                name,
                email,
                password: crypto.randomBytes(16).toString('hex'),
                isVerified: true,
                profilePicture: picture,
                phone: 'Not Provided'
            });
        }

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Forgot password
// @route   POST /api/users/forgot-password
router.post('/forgot-password', async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

        await OTP.findOneAndUpdate(
            { userId: user._id, type: 'password-reset' },
            { otp: otpCode, expiresAt: new Date(Date.now() + 10 * 60 * 1000) },
            { upsert: true }
        );

        try {
            await sendEmail({
                email: user.email,
                subject: 'CamWorld - Password Reset OTP',
                html: getResetPasswordOTPTemplate(user.name, otpCode),
                notification: {
                    userId: user._id,
                    title: 'Password Reset OTP',
                    message: 'A password reset OTP was sent to your email.',
                    type: 'account'
                }
            });
            res.json({ message: 'Password reset OTP sent to your email.' });
        } catch (error) {
            await OTP.deleteOne({ userId: user._id, type: 'password-reset' });
            res.status(500).json({ message: 'Email could not be sent' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Reset password
// @route   POST /api/users/reset-password
router.post('/reset-password', async (req, res) => {
    try {
        const { email, otp, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const otpRecord = await OTP.findOne({
            userId: user._id,
            otp: otp,
            type: 'password-reset',
            expiresAt: { $gt: Date.now() }
        });

        if (!otpRecord) {
            return res.status(400).json({ message: 'Invalid or expired OTP code.' });
        }

        user.password = password;
        await user.save();

        await OTP.deleteOne({ _id: otpRecord._id });

        res.json({ message: 'Password reset successful!' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Verify email with link
// @route   GET /api/users/verify-email/:id
router.get('/verify-email/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.isVerified = true;
        await user.save();

        res.json({ message: 'Email verified successfully!' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Resend verification email
// @route   POST /api/users/resend-verification
router.post('/resend-verification', async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.isVerified) {
            return res.status(400).json({ message: 'User is already verified' });
        }

        const verifyUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email/${user._id}`;

        await sendEmail({
            email: user.email,
            subject: 'CamWorld - Verify Your Email',
            html: getVerificationLinkTemplate(user.name, verifyUrl),
            notification: {
                userId: user._id,
                title: 'Verification Link Sent',
                message: 'A new verification link has been sent to your email.',
                type: 'account'
            }
        });

        res.json({ message: 'Verification link sent!' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                address: user.address,
                role: user.role,
                profilePicture: user.profilePicture,
                isFraudFlagged: user.isFraudFlagged,
                refundRestrictions: user.refundRestrictions
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            user.name = req.body.name || user.name;
            user.email = req.body.email || user.email;
            user.phone = req.body.phone || user.phone;
            
            if (req.body.address) {
                user.address = {
                    street: req.body.address.street || user.address?.street,
                    city: req.body.address.city || user.address?.city,
                    state: req.body.address.state || user.address?.state,
                    zipCode: req.body.address.zipCode || user.address?.zipCode,
                    country: req.body.address.country || user.address?.country,
                };
            }

            if (req.body.password) {
                user.password = req.body.password;
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                phone: updatedUser.phone,
                address: updatedUser.address,
                role: updatedUser.role,
                profilePicture: updatedUser.profilePicture,
                token: generateToken(updatedUser._id),
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Upload profile picture
// @route   POST /api/users/profile-picture
// @access  Private
router.post('/profile-picture', protect, upload.single('image'), async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (user) {
            user.profilePicture = `/uploads/profiles/${req.file.filename}`;
            await user.save();
            res.json({ profilePicture: user.profilePicture });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Toggle wishlist item
// @route   POST /api/users/wishlist/toggle
// @access  Private
router.post('/wishlist/toggle', protect, async (req, res) => {
    try {
        const { productId } = req.body;
        let wishlist = await Wishlist.findOne({ user: req.user._id });

        if (!wishlist) {
            wishlist = await Wishlist.create({ user: req.user._id, items: [] });
        }

        const index = wishlist.items.findIndex(item => item.product.toString() === productId);

        if (index > -1) {
            wishlist.items.splice(index, 1);
        } else {
            wishlist.items.push({ product: productId });
        }

        await wishlist.save();
        res.json(wishlist.items.map(i => i.product));
    } catch (error) {
        console.error('Wishlist Error:', error);
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get user wishlist
// @route   GET /api/users/wishlist
// @access  Private
router.get('/wishlist', protect, async (req, res) => {
    try {
        let wishlist = await Wishlist.findOne({ user: req.user._id }).populate('items.product');
        if (!wishlist) {
            wishlist = await Wishlist.create({ user: req.user._id, items: [] });
        }

        const products = wishlist.items.map(item => item.product).filter(p => p !== null);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

const formatAddressForClient = (address) => {
    if (!address || !address.addressLine) return null;

    return {
        _id: 'primary',
        fullName: address.fullName || '',
        phone: address.phone || '',
        pincode: address.pincode || '',
        city: address.city || '',
        state: address.state || '',
        addressLine: address.addressLine || '',
        landmark: address.landmark || '',
        country: address.country || '',
        isDefault: address.isDefault !== false
    };
};

const mergeAddress = (currentAddress = {}, patch = {}) => ({
    fullName: patch.fullName ?? currentAddress.fullName ?? '',
    phone: patch.phone ?? currentAddress.phone ?? '',
    pincode: patch.pincode ?? currentAddress.pincode ?? '',
    city: patch.city ?? currentAddress.city ?? '',
    state: patch.state ?? currentAddress.state ?? '',
    addressLine: patch.addressLine ?? currentAddress.addressLine ?? '',
    landmark: patch.landmark ?? currentAddress.landmark ?? '',
    country: patch.country ?? currentAddress.country ?? '',
    isDefault: patch.isDefault !== undefined ? Boolean(patch.isDefault) : currentAddress.isDefault !== false
});

// @desc    Get user addresses
// @route   GET /api/users/addresses
// @access  Private
router.get('/addresses', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const address = formatAddressForClient(user?.address);
        res.json(address ? [address] : []);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Add user address
// @route   POST /api/users/addresses
// @access  Private
router.post('/addresses', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.address = mergeAddress({}, req.body || {});
        await user.save();
        const address = formatAddressForClient(user.address);
        res.status(201).json(address ? [address] : []);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update user address
// @route   PUT /api/users/addresses/:id
// @access  Private
router.put('/addresses/:id', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (!user.address || !user.address.addressLine) {
            return res.status(404).json({ message: 'Address not found' });
        }

        user.address = mergeAddress(user.address, req.body || {});
        await user.save();
        const address = formatAddressForClient(user.address);
        res.json(address ? [address] : []);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete user address
// @route   DELETE /api/users/addresses/:id
// @access  Private
router.delete('/addresses/:id', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.address = undefined;
        await user.save();
        res.json([]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all users (admin)
// @route   GET /api/users
router.get('/', protect, admin, async (req, res) => {
    try {
        const users = await User.find({});
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
