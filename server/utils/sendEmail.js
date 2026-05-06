const nodemailer = require('nodemailer');
const Notification = require('../models/Notification');

const createPrimaryTransporter = async () => {
    if (process.env.SMTP_EMAIL && process.env.SMTP_PASSWORD && process.env.SMTP_HOST) {
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT == 465 ? 465 : 587,
            secure: process.env.SMTP_PORT == 465,
            auth: {
                user: process.env.SMTP_EMAIL,
                pass: process.env.SMTP_PASSWORD
            }
        });
    }

    console.log('No SMTP credentials detected. Generating Ethereal mock email account for testing.');
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
            user: testAccount.user,
            pass: testAccount.pass
        }
    });
};

const createFallbackTransporter = async () => {
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
            user: testAccount.user,
            pass: testAccount.pass
        }
    });
};

const createOrUpdatePendingNotification = async (options) => {
    const tracking = options.notification;
    if (!tracking) return null;

    if (tracking.notificationId) {
        return Notification.findByIdAndUpdate(
            tracking.notificationId,
            {
                status: 'pending',
                failureReason: '',
                email: options.email || undefined,
                title: tracking.title || options.subject,
                message: tracking.message || options.message || '',
                type: tracking.type || 'system',
                link: tracking.link || '#'
            },
            { new: true }
        );
    }

    if (!tracking.userId) return null;

    return Notification.create({
        user: tracking.userId,
        email: options.email || undefined,
        title: tracking.title || options.subject,
        message: tracking.message || options.message || '',
        type: tracking.type || 'system',
        link: tracking.link || '#',
        status: 'pending'
    });
};

const markNotificationSent = async (notification) => {
    if (!notification?._id) return;
    await Notification.findByIdAndUpdate(notification._id, {
        status: 'sent',
        sentAt: new Date(),
        failureReason: ''
    });
};

const markNotificationFailed = async (notification, reason) => {
    if (!notification?._id) return;
    await Notification.findByIdAndUpdate(notification._id, {
        status: 'failed',
        failureReason: String(reason || 'Unknown email error').slice(0, 500)
    });
};

const sendEmail = async (options) => {
    let trackedNotification = null;
    try {
        trackedNotification = await createOrUpdatePendingNotification(options);
    } catch (trackingError) {
        console.error('Notification tracking setup failed:', trackingError.message);
    }

    const message = {
        from: `${process.env.FROM_NAME || 'CamWorld'} <${process.env.FROM_EMAIL || 'noreply@camworld.com'}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
        html: options.html
    };

    try {
        const transporter = await createPrimaryTransporter();
        const info = await transporter.sendMail(message);
        console.log('Message sent: %s', info.messageId);

        if (!process.env.SMTP_EMAIL || process.env.SMTP_EMAIL === 'your_email@gmail.com') {
            const previewUrl = nodemailer.getTestMessageUrl(info);
            if (previewUrl) console.log(`[TESTING] View Mock Email: ${previewUrl}`);
        }

        await markNotificationSent(trackedNotification);
        return info;
    } catch (primaryError) {
        console.error('Failed to send email via primary SMTP:', primaryError.message);
        console.log('Falling back to Ethereal testing mode...');

        try {
            const fallbackTransporter = await createFallbackTransporter();
            const info = await fallbackTransporter.sendMail(message);
            console.log('Message sent via fallback: %s', info.messageId);
            const previewUrl = nodemailer.getTestMessageUrl(info);
            if (previewUrl) console.log(`[DEVELOPER TESTING LINK] ${previewUrl}`);

            await markNotificationSent(trackedNotification);
            return info;
        } catch (fallbackError) {
            await markNotificationFailed(trackedNotification, fallbackError.message || primaryError.message);
            throw fallbackError;
        }
    }
};

module.exports = sendEmail;
