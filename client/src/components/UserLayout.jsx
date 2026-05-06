import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import WhatsAppButton from './WhatsAppButton';
import { Instagram, Facebook } from 'lucide-react';
import finalBg from '../assets/final-bg.jpg';

const UserLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    React.useEffect(() => {
        if (!userInfo) {
            navigate('/login');
        }
    }, [userInfo, navigate]);

    if (!userInfo) {
        return null;
    }

    const isActive = (path) => {
        return location.pathname === path ?
            { background: 'var(--primary)', color: '#000', fontWeight: 'bold' } :
            { background: 'transparent', color: '#ccc' };
    };

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', paddingTop: '80px', position: 'relative' }}>
            {/* Global Fixed Background specifically for all dashboard pages */}
            <div style={{
                position: 'fixed',
                top: 0, left: 0, right: 0, bottom: 0,
                background: `url(${finalBg}) no-repeat center center/cover`,
                opacity: 0.2,
                zIndex: -10,
                pointerEvents: 'none'
            }}></div>
            <Navbar />
            {/* Sidebar */}
            <div style={{
                width: '260px',
                background: '#111315',
                borderRight: '1px solid #2d3035',
                display: 'flex',
                flexDirection: 'column',
                position: 'fixed',
                top: '80px',
                bottom: 0,
                left: 0,
                zIndex: 10
            }}>
                <div style={{ padding: '1rem', borderBottom: '1px solid #2d3035', textAlign: 'center' }}>
                    <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 'bold', color: '#000', margin: '0 auto 0.5rem auto', textTransform: 'capitalize' }}>
                        {userInfo.name.charAt(0)}
                    </div>
                    <h3 style={{ margin: 0, color: '#fff', textTransform: 'capitalize' }}>{userInfo.name}</h3>
                    <p style={{ color: '#666', fontSize: '0.8rem', marginTop: '0.5rem' }}>{userInfo.email}</p>
                </div>

                <nav style={{ padding: '0.5rem 1rem', flex: 1, overflowY: 'auto', minHeight: 0 }}>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        <li style={{ marginBottom: '0.2rem' }}>
                            <Link to="/" style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '8px 16px',
                                borderRadius: '8px',
                                textDecoration: 'none',
                                transition: 'all 0.3s',
                                color: '#ccc'
                            }}>
                                <span>🏠</span> Back to Home
                            </Link>
                        </li>
                        <li style={{ marginBottom: '0.2rem' }}>
                            <Link to="/profile" style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '8px 16px',
                                borderRadius: '8px',
                                textDecoration: 'none',
                                transition: 'all 0.3s',
                                ...isActive('/profile')
                            }}>
                                <span>📊</span> Overview
                            </Link>
                        </li>
                        <li style={{ marginBottom: '0.2rem' }}>
                            <Link to="/my-orders" style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '8px 16px',
                                borderRadius: '8px',
                                textDecoration: 'none',
                                transition: 'all 0.3s',
                                ...isActive('/my-orders')
                            }}>
                                <span>📦</span> My Orders
                            </Link>
                        </li>
                        <li style={{ marginBottom: '0.2rem' }}>
                            <Link to="/my-refunds" style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '8px 16px',
                                borderRadius: '8px',
                                textDecoration: 'none',
                                transition: 'all 0.3s',
                                ...isActive('/my-refunds')
                            }}>
                                <span>🔄</span> My Returns & Refunds
                            </Link>
                        </li>
                        <li style={{ marginBottom: '0.2rem' }}>
                            <Link to="/my-services" style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '8px 16px',
                                borderRadius: '8px',
                                textDecoration: 'none',
                                transition: 'all 0.3s',
                                ...isActive('/my-services')
                            }}>
                                <span>🛠️</span> My Services
                            </Link>
                        </li>


                        <li style={{ marginBottom: '0.2rem' }}>
                            <Link to="/my-wishlist" style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '8px 16px',
                                borderRadius: '8px',
                                textDecoration: 'none',
                                transition: 'all 0.3s',
                                ...isActive('/my-wishlist')
                            }}>
                                <span>❤️</span> My Wishlist
                            </Link>
                        </li>

                        <li style={{ marginBottom: '0.2rem' }}>
                            <Link to="/my-feedback" style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '8px 16px',
                                borderRadius: '8px',
                                textDecoration: 'none',
                                transition: 'all 0.3s',
                                ...isActive('/my-feedback')
                            }}>
                                <span>💬</span> My Feedback
                            </Link>
                        </li>

                        <li style={{ marginBottom: '0.2rem' }}>
                            <Link to="/settings" style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '8px 16px',
                                borderRadius: '8px',
                                textDecoration: 'none',
                                transition: 'all 0.3s',
                                ...isActive('/settings')
                            }}>
                                <span>⚙️</span> Account Setting
                            </Link>
                        </li>
                    </ul>
                </nav>

                <div style={{ padding: '1rem', borderTop: '1px solid #2d3035' }}>
                    <button
                        onClick={handleLogout}
                        style={{
                            width: '100%',
                            padding: '10px',
                            background: 'rgba(239, 68, 68, 0.1)',
                            color: '#ef4444',
                            border: '1px solid rgba(239, 68, 68, 0.2)',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            fontWeight: 'bold'
                        }}
                    >
                        <span>🚪</span> Logout
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', marginLeft: '260px' }}>
                <div style={{ padding: '2rem', flex: 1 }}>
                    <Outlet />
                </div>

                {/* Dashboard Footer */}
                <footer style={{
                    background: '#05070a',
                    padding: '40px 0 20px',
                    borderTop: '1px solid rgba(255,255,255,0.03)',
                    textAlign: 'center'
                }}>
                    <div style={{ marginBottom: '1rem' }}>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '0.4rem' }}>
                            Cam<span className="gradient-text">World</span>
                        </h4>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
                            <a href="https://instagram.com/camworld193" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-dim)', transition: '0.3s' }} onMouseOver={e => e.currentTarget.style.color = 'var(--primary)'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-dim)'}>
                                <Instagram size={18} strokeWidth={1.5} />
                            </a>
                            <a href="#" style={{ color: 'var(--text-dim)', transition: '0.3s' }} onMouseOver={e => e.currentTarget.style.color = 'var(--primary)'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-dim)'}>
                                <Facebook size={18} strokeWidth={1.5} />
                            </a>
                        </div>
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '1.2rem' }}>
                        <Link to="/" style={{ color: 'var(--text-dim)', fontSize: '0.8rem', textDecoration: 'none' }}>Home</Link>
                        <Link to="/products" style={{ color: 'var(--text-dim)', fontSize: '0.8rem', textDecoration: 'none' }}>Products</Link>
                        <Link to="/contact" style={{ color: 'var(--text-dim)', fontSize: '0.8rem', textDecoration: 'none' }}>Support</Link>
                        <Link to="/admin-login" style={{ color: '#333', fontSize: '0.8rem', textDecoration: 'none' }}>Admin</Link>
                    </div>

                    <div style={{ color: '#444', fontSize: '0.7rem' }}>
                        &copy; 2026 CamWorld Security. Professional Surveillance Solutions.
                    </div>
                </footer>
            </div>
            {location.pathname === '/' && <WhatsAppButton />}
        </div>
    );
};

export default UserLayout;


