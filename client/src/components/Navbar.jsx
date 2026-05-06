import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useNotifications } from '../context/NotificationContext';
import { Bell, ChevronRight, Check, ShoppingBag } from 'lucide-react';

const Navbar = () => {
    const location = useLocation();
    const { cartItems } = useCart();
    const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
    const [showNotifications, setShowNotifications] = React.useState(false);
    
    const itemCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

    const isActive = (path) => {
        return location.pathname === path 
            ? { color: 'var(--primary)', fontWeight: 600 } 
            : { color: 'var(--text-dim)' };
    };

    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        window.location.reload();
    };

    return (
        <nav className="glass-panel" style={{
            position: 'fixed',
            top: 0,
            width: '100%',
            zIndex: 1000,
            padding: '1rem 0',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
            background: 'rgba(2, 6, 15, 0.7)',
        }}>
            <div className="container" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}>
                {/* Logo Section */}
                <Link to="/" style={{ 
                    fontSize: '1.6rem', 
                    fontWeight: '900', 
                    textDecoration: 'none', 
                    letterSpacing: '3px', 
                    color: '#fff', 
                    display: 'flex', 
                    alignItems: 'center' 
                }}>
                    CAM<span className="gradient-text">WORLD</span>
                </Link>

                {/* Center Navigation */}
                <div style={{ 
                    display: 'flex', 
                    gap: '2.5rem', 
                    alignItems: 'center'
                }}>
                    <Link to="/" style={{ ...isActive('/'), textDecoration: 'none', fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Home</Link>
                    <Link to="/categories" style={{ ...isActive('/categories'), textDecoration: 'none', fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Categories</Link>
                    <Link to="/products" style={{ ...isActive('/products'), textDecoration: 'none', fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Products</Link>
                    <Link to="/contact" style={{ ...isActive('/contact'), textDecoration: 'none', fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Contact</Link>
                    
                    {userInfo && (
                        <Link to="/services" style={{ ...isActive('/services'), textDecoration: 'none', fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Services</Link>
                    )}
                </div>

                {/* Right Action Buttons */}
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <Link to="/cart" style={{ textDecoration: 'none', position: 'relative', display: 'flex', alignItems: 'center' }}>
                        <ShoppingBag size={22} color="#fff" />
                        <span className="animate-glow" style={{ 
                            position: 'absolute', top: '-10px', right: '-12px', 
                            background: 'var(--primary)', color: '#000', 
                            borderRadius: '50%', width: '20px', height: '20px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '0.7rem', fontWeight: '900',
                            border: '2px solid #02060f'
                        }}>{itemCount}</span>
                    </Link>

                    {userInfo ? (
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <Link to="/profile" className="btn-outline" style={{ 
                                padding: '8px 24px',
                                fontSize: '0.8rem',
                                border: '1px solid rgba(0, 243, 255, 0.2)',
                                background: 'rgba(0, 243, 255, 0.05)',
                                fontWeight: '700'
                            }}>
                                {userInfo.name.split(' ')[0]}
                            </Link>
                            <button onClick={handleLogout} style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'rgba(255,255,255,0.4)',
                                cursor: 'pointer',
                                fontWeight: '700',
                                fontSize: '0.8rem',
                                transition: '0.3s'
                            }}
                            onMouseEnter={e => e.target.style.color = '#ef4444'}
                            onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.4)'}
                            >
                                EXIT
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <Link to="/login" style={{ 
                                color: 'rgba(255,255,255,0.7)', 
                                fontWeight: '700', 
                                textDecoration: 'none', 
                                fontSize: '0.85rem',
                                letterSpacing: '1px'
                            }}
                            onMouseEnter={e => e.target.style.color = '#fff'}
                            onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.7)'}
                            >LOGIN</Link>
                            <Link to="/register" className="btn-premium" style={{ 
                                padding: '10px 25px',
                                fontSize: '0.8rem'
                            }}>JOIN NOW</Link>
                        </div>
                    )}
                </div>
            </div>
            {/* Overlay to close notifications */}
            {showNotifications && (
                <div 
                    onClick={() => setShowNotifications(false)}
                    style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000 }}
                />
            )}
        </nav>
    );
};

export default Navbar;
