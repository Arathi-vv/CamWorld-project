import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import heroBg from '../assets/final-bg.jpg';
import finalHeroCamera from '../assets/final-hero-camera.png';

const Hero = () => {
    return (
        <div style={{
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            position: 'relative',
            overflow: 'hidden',
        }}>
            {/* Dark/Gradient Background with Image overlay */}
            <div className="slow-zoom" style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                background: `url(${heroBg}) no-repeat center center/cover`,
                opacity: 0.9,
                zIndex: -2
            }}></div>

            {/* Glowing Orb Effects */}
            <div style={{
                position: 'absolute',
                top: '-10%', left: '-10%',
                width: '500px', height: '500px',
                background: 'radial-gradient(circle, rgba(0, 225, 255, 0.25) 0%, transparent 60%)',
                filter: 'blur(60px)',
                zIndex: -1,
                animation: 'float 8s ease-in-out infinite'
            }}></div>
            <div style={{
                position: 'absolute',
                bottom: '-20%', right: '-10%',
                width: '600px', height: '600px',
                background: 'radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, transparent 60%)',
                filter: 'blur(80px)',
                zIndex: -1,
                animation: 'float 10s ease-in-out infinite reverse'
            }}></div>

            <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                background: 'linear-gradient(to right, rgba(2,4,10,0.98) 0%, rgba(2,4,10,0.8) 40%, rgba(2,4,10,0.4) 100%)',
                zIndex: -1
            }}></div>

            <div className="container" style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4rem' }}>
                <div style={{ flex: '1.2', maxWidth: '800px' }}>
                    <h1 className="stagger-1" style={{
                        fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
                        marginBottom: '1.5rem',
                        lineHeight: 1,
                        fontWeight: '900',
                    }}>
                        SECURE YOUR SPACE <br />
                        <span className="gradient-text">WITH AI-POWERED</span> <br />
                        VISION
                    </h1>
                    <p className="stagger-2" style={{
                        fontSize: '1.2rem',
                        color: 'var(--text-dim)',
                        maxWidth: '650px',
                        marginBottom: '3.5rem',
                        lineHeight: '1.8',
                        fontWeight: '400'
                    }}>
                        Experience absolute peace of mind with 4K HDR vision, 
                        intelligent motion tracking, and military-grade encryption.
                    </p>
                    <div className="stagger-3">
                        <Link to="/products" className="btn-premium" style={{ padding: '18px 50px', fontSize: '1.1rem' }}>
                            EXPLORE PRODUCTS <ArrowRight size={22} />
                        </Link>
                    </div>

                    <div className="stagger-4" style={{ display: 'flex', gap: '3rem', marginTop: '4rem', opacity: 0.7 }}>
                        <div>
                            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#fff' }}>4K</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '2px' }}>Ultra HDR</div>
                        </div>
                        <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)' }}></div>
                        <div>
                            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#fff' }}>24/7</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '2px' }}>Live Coverage</div>
                        </div>
                    </div>
                </div>

                <div className="reveal-right" style={{ 
                    flex: '1', 
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center',
                    position: 'relative'
                }}>
                    <div className="animate-float" style={{
                        position: 'relative',
                        width: '100%',
                        maxWidth: '600px',
                        borderRadius: '48px',
                        overflow: 'hidden',
                        boxShadow: '0 50px 100px rgba(0,0,0,0.8)',
                        border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                        <img 
                            src={finalHeroCamera} 
                            alt="Smart CCTV Camera" 
                            style={{ 
                                width: '100%', 
                                height: 'auto',
                                transform: 'scale(1.05)'
                            }} 
                        />
                        <div style={{
                            position: 'absolute',
                            top: 0, left: 0, right: 0, bottom: 0,
                            background: 'linear-gradient(rgba(0,0,0,0.3), transparent, rgba(0,243,255,0.1))',
                        }}></div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Hero;
