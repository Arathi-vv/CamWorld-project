import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import { Bell } from 'lucide-react';

const AdminLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
    const [showNotifications, setShowNotifications] = useState(false);
    const [userInfo, setUserInfo] = useState(null);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || user.role !== 'admin') {
            navigate('/admin-login');
        } else {
            setUserInfo(user);
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/admin-login');
        window.location.reload();
    };

    const sidebarItems = [
        { name: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
        { name: 'Products', path: '/admin/products', icon: '📦' },
        { name: 'Inventory', path: '/admin/inventory', icon: '📋' },
        { name: 'Categories', path: '/admin/categories', icon: '🏷️' },
        { name: 'Orders', path: '/admin/orders', icon: '🛒' },
        { name: 'Refunds', path: '/admin/refunds', icon: '🔄' },
        { name: 'Services', path: '/admin/services', icon: '🔧' },
        { name: 'Payments', path: '/admin/payments', icon: '💳' },
        { name: 'Users', path: '/admin/users', icon: '👥' },
        { name: 'Notifications', path: '/admin/notifications', icon: '\uD83D\uDD14' },
        { name: 'Reviews', path: '/admin/reviews', icon: '⭐' },
        { name: 'Feedback', path: '/admin/feedback', icon: '💬' },
        { name: 'Coupons', path: '/admin/coupons', icon: '🎟️' },
        { name: 'Reports', path: '/admin/reports', icon: '📈' },
        { name: 'Settings', path: '/admin/settings', icon: '⚙️' },
    ];

    if (!userInfo) return null;

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#1a1d21', color: '#e0e0e0', fontFamily: 'var(--font-body)' }}>
            {/* Sidebar */}
            <aside style={{
                width: '260px',
                background: '#111315',
                borderRight: '1px solid #2d3035',
                display: 'flex',
                flexDirection: 'column',
                position: 'fixed',
                height: '100vh',
                zIndex: 100
            }}>
                <div style={{ padding: '1rem', borderBottom: '1px solid #2d3035' }}>
                    <h2 style={{ fontSize: '1.1rem', margin: 0, fontWeight: '700', color: '#fff', letterSpacing: 'var(--letter-spacing-tight)', fontFamily: 'var(--font-heading)' }}>
                        CamWorld <span style={{ color: '#00f3ff', fontSize: '0.7rem', verticalAlign: 'middle', marginLeft: '5px', fontWeight: '800', letterSpacing: '0.1em' }}>ADMIN</span>
                    </h2>
                </div>

                <nav className="admin-nav" style={{ flex: 1, padding: '0.75rem', overflowY: 'auto' }}>
                    <style>{`
                        .admin-nav::-webkit-scrollbar {
                            width: 4px;
                        }
                        .admin-nav::-webkit-scrollbar-track {
                            background: transparent;
                        }
                        .admin-nav::-webkit-scrollbar-thumb {
                            background: rgba(255, 255, 255, 0.1);
                            border-radius: 10px;
                        }
                        .admin-nav::-webkit-scrollbar-thumb:hover {
                            background: rgba(255, 255, 255, 0.2);
                        }
                    `}</style>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        {sidebarItems.map(item => {
                            const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
                            return (
                                <li key={item.name}>
                                    <Link to={item.path} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        padding: '10px 14px',
                                        borderRadius: '10px',
                                        textDecoration: 'none',
                                        color: isActive ? '#050a14' : '#9ca3af',
                                        background: isActive ? 'var(--primary)' : 'transparent',
                                        fontWeight: isActive ? '700' : '500',
                                        fontSize: '0.85rem',
                                        letterSpacing: '0.01em',
                                        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                                    }}>
                                        <span style={{ fontSize: '1rem' }}>{item.icon}</span>
                                        {item.name}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div style={{ padding: '1rem', borderTop: '1px solid #2d3035' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem', padding: '0 10px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            👤
                        </div>
                        <div style={{ overflow: 'hidden' }}>
                            <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '500', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{userInfo.name}</p>
                            <p style={{ margin: 0, fontSize: '0.75rem', color: '#9ca3af' }}>Administrator</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, marginLeft: '260px', display: 'flex', flexDirection: 'column' }}>
                {/* Header */}
                <header style={{
                    height: '64px',
                    background: '#111315',
                    borderBottom: '1px solid #2d3035',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 2rem',
                    position: 'sticky',
                    top: 0,
                    zIndex: 90
                }}>
                    <h2 style={{ fontSize: '1.35rem', fontWeight: '700', fontFamily: 'var(--font-heading)', letterSpacing: 'var(--letter-spacing-tight)', color: '#fff' }}>
                        {sidebarItems.find(i => i.path === location.pathname)?.name || 'Dashboard'}
                    </h2>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{ position: 'relative' }}>
                            <button 
                                onClick={() => setShowNotifications(!showNotifications)}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: '#9ca3af',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    position: 'relative',
                                    padding: '8px'
                                }}
                            >
                                <Bell size={22} />
                                {unreadCount > 0 && (
                                    <span style={{
                                        position: 'absolute',
                                        top: '4px',
                                        right: '4px',
                                        background: '#ef4444',
                                        color: '#fff',
                                        fontSize: '0.65rem',
                                        fontWeight: 'bold',
                                        borderRadius: '50%',
                                        minWidth: '16px',
                                        height: '16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: '0 4px',
                                        border: '2px solid #111315'
                                    }}>
                                        {unreadCount}
                                    </span>
                                )}
                            </button>

                            {showNotifications && (
                                <>
                                    <div 
                                        onClick={() => setShowNotifications(false)}
                                        style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000 }}
                                    />
                                    <div className="glass-panel" style={{
                                        position: 'absolute',
                                        top: '50px',
                                        right: '0',
                                        width: '350px',
                                        maxHeight: '450px',
                                        overflowY: 'auto',
                                        zIndex: 1001,
                                        padding: '1.25rem',
                                        background: '#1a1d21',
                                        border: '1px solid #2d3035',
                                        borderRadius: '12px',
                                        boxShadow: '0 20px 40px rgba(0,0,0,0.4)'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                                            <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '600' }}>Notifications</h4>
                                            <button 
                                                onClick={markAllAsRead}
                                                style={{ background: 'transparent', border: 'none', color: '#00f3ff', fontSize: '0.8rem', cursor: 'pointer', fontWeight: '600' }}
                                            >
                                                Mark all read
                                            </button>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                            {notifications.length === 0 ? (
                                                <div style={{ textAlign: 'center', padding: '2rem 0', color: '#6b7280' }}>
                                                    <p style={{ margin: 0 }}>No notifications yet</p>
                                                </div>
                                            ) : (
                                                notifications.map(n => (
                                                    <div 
                                                        key={n._id}
                                                        onClick={() => {
                                                            if(!n.isRead) markAsRead(n._id);
                                                            if(n.link) navigate(n.link);
                                                            setShowNotifications(false);
                                                        }}
                                                        style={{
                                                            padding: '1rem',
                                                            borderRadius: '10px',
                                                            background: n.isRead ? 'rgba(255,255,255,0.02)' : 'rgba(0, 243, 255, 0.05)',
                                                            border: '1px solid',
                                                            borderColor: n.isRead ? 'rgba(255,255,255,0.05)' : 'rgba(0, 243, 255, 0.1)',
                                                            cursor: 'pointer',
                                                            position: 'relative',
                                                            transition: 'all 0.2s'
                                                        }}
                                                    >
                                                        <div style={{ fontSize: '0.9rem', fontWeight: '600', color: n.isRead ? '#9ca3af' : '#fff', marginBottom: '4px' }}>{n.title}</div>
                                                        <div style={{ fontSize: '0.8rem', color: '#9ca3af', lineHeight: '1.4' }}>{n.message}</div>
                                                        <div style={{ fontSize: '0.7rem', color: '#6b7280', marginTop: '8px' }}>{new Date(n.createdAt).toLocaleString()}</div>
                                                        {!n.isRead && (
                                                            <span style={{ position: 'absolute', top: '12px', right: '12px', width: '8px', height: '8px', background: '#00f3ff', borderRadius: '50%', boxShadow: '0 0 10px rgba(0, 243, 255, 0.5)' }}></span>
                                                        )}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        <button onClick={handleLogout} style={{
                            background: 'transparent',
                            border: '1px solid #ef4444',
                            color: '#ef4444',
                            padding: '6px 16px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            fontWeight: '600',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => { e.target.style.background = '#ef4444'; e.target.style.color = '#fff'; }}
                        onMouseLeave={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#ef4444'; }}
                        >
                            Logout
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <div style={{ padding: '2rem', flex: 1, overflowY: 'auto' }}>
                    <Outlet />
                </div>

                {/* Footer */}
                <footer style={{
                    padding: '1rem 2rem',
                    textAlign: 'center',
                    fontSize: '0.75rem',
                    color: '#6b7280',
                    borderTop: '1px solid #2d3035'
                }}>
                    &copy; 2026 CamWorld Admin Panel. System Version 1.0.0
                </footer>
            </main>
        </div>
    );
};

export default AdminLayout;


