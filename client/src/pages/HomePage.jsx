import React from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import BrandSection from '../components/BrandSection';
import heroBg from '../assets/final-bg.jpg';
import commandCenter from '../assets/command-center.png';
import { Wrench, Settings, Zap, Smartphone, ArrowRight } from 'lucide-react';

const HomePage = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    return (
        <>
            <Hero />
            
            {/* About Us Section */}
            <div style={{ padding: '10rem 0', position: 'relative', overflow: 'hidden', background: '#05070a' }}>
                <div className="container" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: '6rem', alignItems: 'center' }}>
                    <div className="reveal" style={{ position: 'relative' }}>
                        <div style={{
                            position: 'relative',
                            borderRadius: '40px',
                            overflow: 'hidden',
                            boxShadow: '0 40px 100px rgba(0,0,0,0.8)',
                            border: '1px solid rgba(255,255,255,0.05)',
                            height: '600px'
                        }}>
                            <img 
                                src={commandCenter} 
                                alt="Modern Command Center" 
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                className="slow-zoom"
                            />
                            {/* Futuristic Overlay Effect */}
                            <div style={{
                                position: 'absolute',
                                top: 0, left: 0, right: 0, bottom: 0,
                                background: 'linear-gradient(135deg, rgba(0,0,0,0.6), transparent, rgba(0,243,255,0.1))',
                                pointerEvents: 'none'
                            }}></div>
                        </div>
                        {/* Experience Badge - Styled like screenshot */}
                        <div className="glass-panel" style={{
                            position: 'absolute',
                            bottom: '-5%',
                            right: '-5%',
                            padding: '3rem',
                            borderRadius: '32px',
                            textAlign: 'center',
                            minWidth: '240px',
                            zIndex: 10
                        }}>
                            <span style={{ fontSize: '4.5rem', fontWeight: '900', color: 'var(--primary)', display: 'block', lineHeight: 1 }}>10+</span>
                            <span style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '4px', marginTop: '1rem', display: 'block', fontWeight: '700' }}>Years Excellence</span>
                        </div>
                    </div>

                    <div className="reveal" style={{ transitionDelay: '0.2s' }}>
                        <h4 style={{ color: 'var(--primary)', letterSpacing: '6px', textTransform: 'uppercase', fontSize: '0.9rem', marginBottom: '1.5rem', fontWeight: '900' }}>EXPERTISE YOU CAN TRUST</h4>
                        <h2 style={{ fontSize: '4rem', marginBottom: '2rem', lineHeight: 1.1, fontWeight: '900' }}>
                            WE ARE <span className="gradient-text">CAMWORLD</span> <br />
                            SECURITY SOLUTIONS
                        </h2>
                        <p style={{ color: 'var(--text-dim)', fontSize: '1.15rem', marginBottom: '3rem', lineHeight: '1.9', fontWeight: '400' }}>
                            At CamWorld, we specialize in providing cutting-edge surveillance and security systems for homes and businesses. 
                            Our mission is to empower our clients with advanced AI-driven technology that ensures safety, efficiency, and complete peace of mind.
                        </p>
                        
                        <div style={{ display: 'grid', gap: '2.5rem', marginBottom: '4rem' }}>
                            <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                                <div style={{ background: 'rgba(0, 243, 255, 0.1)', padding: '12px', borderRadius: '14px', color: 'var(--primary)' }}>⚡</div>
                                <div>
                                    <h3 style={{ fontSize: '1.4rem', marginBottom: '0.6rem', fontWeight: '700' }}>Innovative Technology</h3>
                                    <p style={{ fontSize: '1rem', color: 'var(--text-dim)', lineHeight: '1.6' }}>Latest AI and 4K technology for clear, smart vision in any lighting condition.</p>
                                </div>
                            </div>
                        </div>

                        <Link to="/contact" className="btn-premium">
                            LEARN MORE <ArrowRight size={20} />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Shop by Category Section */}
            <div style={{ padding: '6rem 0 10rem 0', background: '#02060f' }}>
                <div className="container">
                    <div className="reveal" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '5rem' }}>
                        <div>
                            <h2 style={{ fontSize: '3.5rem', fontWeight: '900', margin: 0 }}>SHOP BY <span className="gradient-text">CATEGORY</span></h2>
                            <p style={{ color: '#94a3b8', marginTop: '0.8rem', fontSize: '1.1rem' }}>Select a category to view specialized security products.</p>
                        </div>
                        <Link to="/categories" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '1px' }}>
                            VIEW ALL <ArrowRight size={18} />
                        </Link>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2.5rem' }}>
                        {[
                            { name: 'NVR & IP Camera', icon: '🌐', image: '/uploads/nvr_recorder_pro.png' },
                            { name: 'CCTV Camera', icon: '📷', image: '/uploads/analog_bullet_pro.png' },
                            { name: 'Biometrics', icon: '☝️', image: '/uploads/fingerprint_system_pro.png' },
                            { name: 'Gate Automation', icon: '⛩️', image: '/uploads/sliding_gate_motor_pro.png' }
                        ].map((cat, i) => (
                            <Link to={`/products?category=${cat.name}`} key={i} className="reveal stagger-1" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{
                                    height: '300px',
                                    borderRadius: '32px',
                                }}>
                                    <img src={cat.image} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} className="slow-zoom" />
                                    <div style={{
                                        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                                        background: 'linear-gradient(to top, rgba(2, 6, 15, 0.95) 0%, transparent 70%)',
                                        display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '2.5rem'
                                    }}>
                                        <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#fff' }}>{cat.name}</div>
                                        <div style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: '700', marginTop: '0.8rem', letterSpacing: '1px' }}>EXPLORE COLLECTION →</div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            <BrandSection />

            {/* Services Section */}
            <div style={{ padding: '10rem 0', position: 'relative', background: '#02060f' }}>
                <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
                    <div className="reveal">
                        <h2 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', fontWeight: '900' }}>
                            OUR <span className="gradient-text">SERVICES</span>
                        </h2>
                        <p style={{ color: '#94a3b8', marginBottom: '6rem', fontSize: '1.2rem', maxWidth: '700px', margin: '0 auto 6rem auto', lineHeight: '1.7' }}>
                            Comprehensive security solutions tailored for your peace of mind. We provide end-to-end expertise.
                        </p>
                    </div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '3rem' }}>
                        {[
                            { title: 'Installation', icon: <Wrench size={36} />, desc: 'Professional setup of CCTV systems with optimized coverage and hidden wiring.' },
                            { title: 'Maintenance', icon: <Settings size={36} />, desc: 'Proactive health checks and comprehensive AMC plans for 24/7 uptime.' },
                            { title: 'Repair', icon: <Zap size={36} />, desc: 'Express troubleshooting and component-level repairs by certified technicians.' },
                            { title: 'Smart Home', icon: <Smartphone size={36} />, desc: 'Seamless integration of security systems with your automated home devices.' }
                        ].map((s, i) => (
                            <div key={i} className="glass-panel reveal stagger-1" style={{ 
                                padding: '5rem 2.5rem', 
                                borderRadius: '32px', 
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                            }}>
                                <div style={{ 
                                    marginBottom: '2.5rem',
                                    width: '100px', height: '100px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    borderRadius: '50%',
                                    background: 'rgba(0, 243, 255, 0.05)',
                                    color: 'var(--primary)',
                                    boxShadow: '0 0 30px rgba(0, 243, 255, 0.1)'
                                }}>
                                    {s.icon}
                                </div>
                                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.6rem', fontWeight: '800' }}>{s.title}</h3>
                                <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: '1.7' }}>{s.desc}</p>
                            </div>
                        ))}
                    </div>

                    {userInfo && (
                        <div className="reveal" style={{ marginTop: '6rem' }}>
                            <Link to="/services" className="btn-premium" style={{ background: 'transparent', color: 'var(--primary)', border: '2px solid var(--primary)', padding: '16px 50px' }}>
                                BOOK SERVICES <ArrowRight size={20} />
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Hidden Admin Login Easter Egg */}
            <div
                style={{ position: 'fixed', bottom: '10px', right: '10px', width: '20px', height: '20px', cursor: 'pointer', zIndex: 9999, opacity: 0 }}
                onClick={() => window.location.href = '/admin-login'}
                title="Admin Portal"
            ></div>
        </>
    );
};

export default HomePage;
