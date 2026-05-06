import React, { createContext, useContext, useState, useEffect } from 'react';
import io from 'socket.io-client';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [socket, setSocket] = useState(null);
    const [toast, setToast] = useState(null);

    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    const showToast = (title, message) => {
        setToast({ title, message });
        setTimeout(() => setToast(null), 5000);
    };

    useEffect(() => {
        if (userInfo && userInfo.token) {
            fetchNotifications();
            
            const socketUrl = window.location.hostname === 'localhost' ? 'http://localhost:5001' : window.location.origin;
            const newSocket = io(socketUrl);
            setSocket(newSocket);

            newSocket.emit('join', userInfo._id);

            newSocket.on('newNotification', (notification) => {
                setNotifications(prev => [notification, ...prev]);
                setUnreadCount(prev => prev + 1);
                showToast(notification.title, notification.message);
            });

            newSocket.on('newGlobalNotification', (data) => {
                // Since global notifications are also saved in DB for each user,
                // we could just fetch notifications again to be sure we have the _id
                fetchNotifications();
                showToast(data.title, data.message);
            });

            return () => newSocket.disconnect();
        }
    }, [userInfo?.token]);

    const fetchNotifications = async () => {
        try {
            const res = await fetch('/api/notifications', {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`
                }
            });
            if (res.ok) {
                const data = await res.json();
                setNotifications(data);
                setUnreadCount(data.filter(n => !n.isRead).length);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    const markAsRead = async (id) => {
        try {
            const res = await fetch(`/api/notifications/${id}/read`, {
                method: 'PUT',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`
                }
            });
            if (res.ok) {
                setNotifications(prev => 
                    prev.map(n => n._id === id ? { ...n, isRead: true } : n)
                );
                setUnreadCount(prev => Math.max(0, prev - 1));
            }
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            const res = await fetch('/api/notifications/read-all', {
                method: 'PUT',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`
                }
            });
            if (res.ok) {
                setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                setUnreadCount(0);
            }
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
        }
    };

    return (
        <NotificationContext.Provider value={{ 
            notifications, 
            unreadCount, 
            toast,
            setToast,
            markAsRead, 
            markAllAsRead,
            fetchNotifications,
            showToast
        }}>
            {children}
        </NotificationContext.Provider>
    );
};
