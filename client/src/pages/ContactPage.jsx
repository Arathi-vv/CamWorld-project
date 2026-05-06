import React from 'react';

const ContactPage = () => {
    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-dark)', paddingBottom: '5rem' }}>
            <div
                style={{
                    background: 'linear-gradient(135deg, #02040a 0%, #0f172a 100%)',
                    padding: '110px 0 95px 0',
                    textAlign: 'center',
                    color: 'white',
                    borderBottom: '1px solid rgba(255,255,255,0.05)'
                }}
            >
                <div className="container">
                    <h1 className="contact-hero-title" style={{ fontSize: '2.5rem', fontWeight: '800', margin: 0 }}>
                        CONTACT <span className="gradient-text">US</span>
                    </h1>
                    <p className="contact-hero-subtitle" style={{ fontSize: '1rem', color: 'var(--text-dim)', maxWidth: '700px', margin: '1rem auto 0' }}>
                        Reach us for product support, installation queries, and service help.
                    </p>
                </div>
            </div>

            <div className="container" style={{ marginTop: '-48px' }}>
                <div
                    className="glass-panel contact-panel"
                    style={{
                        borderRadius: '20px',
                        padding: '2.3rem',
                        maxWidth: '1000px',
                        margin: '0 auto',
                        border: '1px solid var(--glass-border)'
                    }}
                >
                    <h2
                        style={{
                            textAlign: 'center',
                            marginTop: 0,
                            marginBottom: '1.8rem',
                            fontSize: '1.5rem'
                        }}
                    >
                        Contact Information
                    </h2>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                            gap: '2rem'
                        }}
                    >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                            <div className="contact-card" style={{ ...infoCardStyle, animationDelay: '0.08s' }}>
                                <strong>Email</strong>
                                <a href="mailto:camworld193@gmail.com" style={infoLinkStyle}>camworld193@gmail.com</a>
                            </div>

                            <div className="contact-card" style={{ ...infoCardStyle, animationDelay: '0.16s' }}>
                                <strong>Phone</strong>
                                <a href="tel:+917907973193" style={infoLinkStyle}>+91 79079 73193</a>
                                <a href="tel:+919447896431" style={infoLinkStyle}>+91 94478 96431</a>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                            <div className="contact-card" style={{ ...infoCardStyle, animationDelay: '0.24s' }}>
                                <strong>Address</strong>
                                <p style={{ margin: '0.4rem 0 0', color: 'var(--text-dim)', lineHeight: 1.6 }}>
                                    Nalluthara, Palloor, Mahe, India
                                    <br />
                                    Kerala - 673310
                                </p>
                            </div>

                            <div className="contact-card" style={{ ...infoCardStyle, animationDelay: '0.32s' }}>
                                <strong>Business Hours</strong>
                                <p style={{ margin: '0.4rem 0 0', color: 'var(--text-dim)', lineHeight: 1.6 }}>
                                    Mon - Sat: 9:00 AM - 7:00 PM
                                    <br />
                                    Sunday: Closed
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes contactFadeUp {
                    from {
                        opacity: 0;
                        transform: translateY(16px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .contact-hero-title {
                    animation: contactFadeUp 0.7s ease-out;
                }

                .contact-hero-subtitle {
                    animation: contactFadeUp 0.7s ease-out 0.1s both;
                }

                .contact-panel {
                    animation: contactFadeUp 0.8s ease-out 0.15s both;
                }

                .contact-card {
                    animation: contactFadeUp 0.6s ease-out both;
                    transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
                }

                .contact-card:hover {
                    transform: translateY(-3px);
                    border-color: rgba(34, 211, 238, 0.35);
                    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.25);
                }

                @media (max-width: 760px) {
                    .contact-panel {
                        padding: 1.25rem !important;
                    }
                }
            `}</style>
        </div>
    );
};

const infoCardStyle = {
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '12px',
    padding: '1rem'
};

const infoLinkStyle = {
    display: 'block',
    marginTop: '0.4rem',
    color: 'var(--primary)',
    textDecoration: 'none'
};

export default ContactPage;
