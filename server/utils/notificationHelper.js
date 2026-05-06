const Notification = require('../models/Notification');
const User = require('../models/User');

const createNotification = async (app, userId, title, message, type, link, meta = {}) => {
    try {
        let email = meta.email;
        if (!email && userId) {
            const user = await User.findById(userId).select('email');
            email = user?.email || undefined;
        }

        const notification = new Notification({
            user: userId,
            email,
            title,
            message,
            type,
            link,
            status: meta.status || 'sent',
            sentAt: meta.sentAt || (meta.status === 'sent' ? new Date() : undefined),
            failureReason: meta.failureReason || ''
        });
        const savedNotification = await notification.save();
        
        const io = app.get('io');
        if (io) {
            io.to(userId.toString()).emit('newNotification', savedNotification);
        }
        
        return savedNotification;
    } catch (error) {
        console.error('Error creating notification:', error);
    }
};

const createNotificationForAll = async (app, title, message, type, link) => {
    try {
        const users = await User.find({ role: 'user' }); // Only notify customers
        
        const io = app.get('io');
        
        const notifications = users.map(user => ({
            user: user._id,
            email: user.email,
            title,
            message,
            type: type || 'system',
            link: link || '#',
            status: 'sent',
            sentAt: new Date()
        }));

        const savedNotifications = await Notification.insertMany(notifications);
        
        if (io) {
            io.emit('newGlobalNotification', { title, message, type, link });
        }
        
        return savedNotifications;
    } catch (error) {
        console.error('Error creating global notifications:', error);
    }
};

module.exports = { createNotification, createNotificationForAll };
