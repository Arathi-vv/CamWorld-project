import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const PublicServicesPage = () => {
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    const handleRequestClick = () => {
        if (userInfo) {
            navigate('/services');
        } else {
            navigate('/login?redirect=services');
        }
    };

    const services = [
        {
            title: 'CCTV Installation',
            icon: '🔧',
            desc: 'Complete end-to-end installation of IP and Analog cameras with professional cabling and concealment.',
            features: ['Hidden wiring', 'Strategic placement', 'Mobile app setup', 'Remote view config']
        },
        {
            title: 'Maintenance & AMC',
            icon: '🛠️',
            desc: 'Annual Maintenance Contracts to ensure your security system never fails when you need it most.',
            features: ['Quarterly health checks', 'Camera cleaning', 'HDD backup verify', 'Priority support']
        },
        {
            title: 'Repair & Troubleshooting',
            icon: '🔌',
            desc: 'Fast repair services for DVRs, NVRs, Cameras, and power supplies to minimize downtime.',
            features: ['Faulty cable fix', 'Storage upgrade', 'Firmware updates', 'Hardware repair']
        },
        {
            title: 'Expert Site Survey',
            icon: '📐',
            desc: 'Not sure what you need? Our experts will visit your site and design the perfect security layout.',
            features: ['Blind spot analysis', 'Distance calculation', 'Lighting assessment', 'Cost optimization']
        },
        {
            title: 'Biometrics & Access',
            icon: '🆔',
            desc: 'Setup fingerprint, card, or face recognition systems for your office or residential complexes.',
            features: ['Time attendance', 'Door lock integration', 'Visitor management', 'Cloud reporting']
        },
        {
            title: 'Video Door Phones',
            icon: '🔔',
            desc: 'See who is at your door before you open it. Integration with smartphone for remote access.',
            features: ['Two-way audio', 'Snapshot logging', 'Electric lock control', 'Night vision']
        }
    ];

    return (
        <div style={{ paddingTop: '40px', paddingBottom: '6rem' }}>
            <div className="container">
                <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                        OUR <span className="gradient-text">SERVICES</span>
                    </h1>
                    <p style={{ color: 'var(--text-dim)', maxWidth: '700px', margin: '0 auto', fontSize: '1.1rem', lineHeight: '1.6' }}>
                        We provide state-of-the-art security solutions for homes, offices, and industries. 
                        From professional installation to reliable 24/7 maintenance support.
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
                    {services.map((s, i) => (
                        <div key={i} className="glass-panel" style={{ padding: '2.5rem', borderRadius: '20px', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '1.5rem', background: 'rgba(0, 243, 255, 0.1)', width: '70px', height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '15px' }}>
                                {s.icon}
                            </div>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{s.title}</h3>
                            <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem', lineHeight: '1.6' }}>{s.desc}</p>
                            <ul style={{ listStyle: 'none', padding: 0, marginTop: 'auto' }}>
                                {s.features.map((f, fi) => (
                                    <li key={fi} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#ccc' }}>
                                        <span style={{ color: 'var(--primary)' }}>✓</span> {f}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="glass-panel" style={{ 
                    marginTop: '4rem', 
                    padding: '4rem 2rem', 
                    borderRadius: '24px', 
                    textAlign: 'center',
                    background: 'linear-gradient(135deg, rgba(0, 243, 255, 0.05) 0%, rgba(0,0,0,0) 100%)',
                    border: '1px solid rgba(0, 243, 255, 0.2)'
                }}>
                    <h2 style={{ fontSize: '2.2rem', marginBottom: '1rem' }}>Ready to Secure Your Space?</h2>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '2.5rem', maxWidth: '600px', margin: '0 auto 2.5rem auto' }}>
                        Book a professional service or a free site survey today. 
                        Our team will reach out to you within 24 hours.
                    </p>
                    <button 
                        onClick={handleRequestClick}
                        style={{
                            padding: '16px 48px',
                            background: 'var(--primary)',
                            color: '#000',
                            border: 'none',
                            borderRadius: '50px',
                            fontWeight: 'bold',
                            fontSize: '1.1rem',
                            cursor: 'pointer',
                            boxShadow: '0 0 30px rgba(0, 243, 255, 0.3)',
                            transition: 'all 0.3s'
                        }}
                        onMouseOver={e => e.target.style.transform = 'scale(1.05)'}
                        onMouseOut={e => e.target.style.transform = 'scale(1)'}
                    >
                        REQUEST A SERVICE NOW
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PublicServicesPage;
