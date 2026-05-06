import React from 'react';
import Navbar from '../components/Navbar';
import { Outlet, useLocation, Link } from 'react-router-dom';
import WhatsAppButton from './WhatsAppButton';
import { Instagram } from 'lucide-react';
import finalBg from '../assets/final-bg.jpg';

const PublicLayout = () => {
    const location = useLocation();

    return (
        <div style={{ paddingTop: '80px', minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
            {/* Global Fixed Background specifically for all main pages */}
            <div style={{
                position: 'fixed',
                top: 0, left: 0, right: 0, bottom: 0,
                background: `url(${finalBg}) no-repeat center center/cover`,
                opacity: 0.5,
                filter: 'brightness(0.3) saturate(1.2)',
                zIndex: -10,
                pointerEvents: 'none',
            }}></div>
            <Navbar />
            <main style={{ flex: 1 }}>
                <Outlet />
            </main>
            <footer style={{
                background: 'rgba(2, 6, 15, 0.98)',
                padding: '100px 0 60px',
                borderTop: '1px solid rgba(255,255,255,0.05)',
                marginTop: 'auto',
                backdropFilter: 'blur(30px)'
            }}>
                <div className="container">
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                        gap: '60px',
                        marginBottom: '80px'
                    }}>
                        <div>
                            <h3 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', fontWeight: '900', letterSpacing: '2px' }}>
                                CAM<span className="gradient-text">WORLD</span>
                            </h3>
                            <p style={{ color: '#94a3b8', fontSize: '1rem', maxWidth: '320px', lineHeight: '1.8' }}>
                                Redefining security with intelligent AI-powered surveillance solutions for a safer tomorrow.
                            </p>
                            <div style={{ display: 'flex', gap: '20px', marginTop: '30px' }}>
                                <a 
                                    href="https://instagram.com/camworld193" 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="action-icon-btn"
                                    style={{ background: 'rgba(255,255,255,0.05)', width: '45px', height: '45px' }}
                                >
                                    <Instagram size={22} color="var(--primary)" />
                                </a>
                            </div>
                        </div>

                        <div>
                            <h4 style={{ fontSize: '0.9rem', color: '#fff', marginBottom: '2rem', textTransform: 'uppercase', letterSpacing: '3px', fontWeight: '800' }}>Navigation</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                <Link to="/products" style={{ color: '#94a3b8', fontSize: '1rem', transition: '0.3s' }} onMouseEnter={e => e.target.style.color = 'var(--primary)'} onMouseLeave={e => e.target.style.color = '#94a3b8'}>Products</Link>
                                <Link to="/services-info" style={{ color: '#94a3b8', fontSize: '1rem', transition: '0.3s' }} onMouseEnter={e => e.target.style.color = 'var(--primary)'} onMouseLeave={e => e.target.style.color = '#94a3b8'}>Services</Link>
                                <Link to="/contact" style={{ color: '#94a3b8', fontSize: '1rem', transition: '0.3s' }} onMouseEnter={e => e.target.style.color = 'var(--primary)'} onMouseLeave={e => e.target.style.color = '#94a3b8'}>Support</Link>
                            </div>
                        </div>

                        <div>
                            <h4 style={{ fontSize: '0.9rem', color: '#fff', marginBottom: '2rem', textTransform: 'uppercase', letterSpacing: '3px', fontWeight: '800' }}>Connect</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                <p style={{ color: '#94a3b8', fontSize: '1rem', margin: 0 }}>Mahe, Kerala, India</p>
                                <p style={{ color: 'var(--primary)', fontSize: '1.2rem', fontWeight: '800', margin: 0 }}>+91 79079 73193</p>
                                <p style={{ color: '#94a3b8', fontSize: '1rem', margin: 0 }}>support@camworld.in</p>
                            </div>
                        </div>
                    </div>
                    
                    <div style={{ 
                        borderTop: '1px solid rgba(255,255,255,0.05)', 
                        paddingTop: '40px', 
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '20px'
                    }}>
                        <div style={{ color: '#475569', fontSize: '0.9rem' }}>
                            &copy; 2026 CamWorld Security. Professional Surveillance Systems.
                        </div>
                        <Link to="/admin-login" style={{ color: '#334155', fontSize: '0.8rem', textDecoration: 'none', transition: '0.3s' }} onMouseEnter={e => e.target.style.color = '#94a3b8'} onMouseLeave={e => e.target.style.color = '#334155'}>Admin Console</Link>
                    </div>
                </div>
            </footer>
            {location.pathname === '/' && <WhatsAppButton />}
        </div>
    );
};

export default PublicLayout;
