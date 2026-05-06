import React, { useEffect } from 'react';

const SuccessModal = ({ show, title, message, onClose }) => {
    useEffect(() => {
        if (show) {
            document.body.style.overflow = 'hidden';
            const timer = setTimeout(() => {
                onClose();
            }, 3000);
            return () => {
                clearTimeout(timer);
                document.body.style.overflow = 'unset';
            };
        }
    }, [show, onClose]);

    if (!show) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            animation: 'fadeIn 0.3s ease-out'
        }}>
            <div style={{
                background: 'rgba(20, 20, 20, 0.95)',
                padding: '3rem',
                borderRadius: '24px',
                textAlign: 'center',
                boxShadow: '0 0 50px rgba(0, 243, 255, 0.2), inset 0 0 20px rgba(0, 243, 255, 0.1)',
                border: '1px solid rgba(0, 243, 255, 0.3)',
                maxWidth: '400px',
                width: '90%',
                animation: 'scaleUp 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
            }}>
                <div style={{
                    width: '80px',
                    height: '80px',
                    background: 'var(--primary)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.5rem auto',
                    boxShadow: '0 0 20px var(--primary)',
                    animation: 'pulse 2s infinite'
                }}>
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </div>
                <h2 style={{ color: '#fff', fontSize: '1.8rem', marginBottom: '1rem', letterSpacing: '1px' }}>{title || 'SUCCESS!'}</h2>
                <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: '1.6', fontSize: '1.1rem' }}>{message || 'Your action was completed successfully.'}</p>

                <div style={{ marginTop: '2rem', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{
                        height: '100%',
                        background: 'var(--primary)',
                        width: '100%',
                        animation: 'progress 3s linear'
                    }}></div>
                </div>

                <style>{`
                    @keyframes fadeIn {
                        from { opacity: 0; }
                        to { opacity: 1; }
                    }
                    @keyframes scaleUp {
                        from { transform: scale(0.8); opacity: 0; }
                        to { transform: scale(1); opacity: 1; }
                    }
                    @keyframes pulse {
                        0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(0, 243, 255, 0.7); }
                        70% { transform: scale(1.05); box-shadow: 0 0 0 15px rgba(0, 243, 255, 0); }
                        100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(0, 243, 255, 0); }
                    }
                    @keyframes progress {
                        from { width: 0%; }
                        to { width: 100%; }
                    }
                `}</style>
            </div>
        </div>
    );
};

export default SuccessModal;
