import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Mail, CheckCircle2, AlertTriangle, ArrowRight, RefreshCw, Loader2 } from 'lucide-react';
import * as api from '../api';

const VerifyEmailPage = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    
    const [status, setStatus] = useState('verifying'); // verifying, success, error
    const [message, setMessage] = useState('Securing your connection to the verification server...');
    const [isResending, setIsResending] = useState(false);
    const [resendEmail, setResendEmail] = useState('');

    useEffect(() => {
        const verify = async () => {
            if (!token) {
                setStatus('error');
                setMessage('No verification token found. Please check your email link.');
                return;
            }

            try {
                const { data } = await api.verifyEmailToken(token);
                setStatus('success');
                setMessage(data.message || 'Email verified successfully!');
            } catch (err) {
                setStatus('error');
                setMessage(err.response?.data?.message || 'Verification link expired or invalid.');
            }
        };

        if (token) {
            verify();
        } else {
            // If no token in URL, we are likely in the "Waiting" state
            setStatus('waiting');
            setMessage('Please check your email inbox for a verification link.');
            const storedEmail = sessionStorage.getItem('unverifiedEmail');
            if (storedEmail) setResendEmail(storedEmail);
        }
    }, [token]);

    const handleResend = async () => {
        if (!resendEmail) {
            alert("Please enter your email to resend");
            return;
        }

        setIsResending(true);
        try {
            await api.resendVerification(resendEmail);
            alert("A new verification link has been sent!");
        } catch (err) {
            alert(err.response?.data?.message || "Failed to resend link.");
        } finally {
            setIsResending(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: '80px',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background Effects */}
            <div style={{ position: 'absolute', top: '20%', left: '10%', width: '300px', height: '300px', background: 'var(--primary)', opacity: '0.03', filter: 'blur(100px)', borderRadius: '50%' }}></div>
            
            <div className="glass-panel" style={{
                padding: '3.5rem',
                borderRadius: '32px',
                width: '100%',
                maxWidth: '500px',
                border: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(255, 255, 255, 0.01)',
                backdropFilter: 'blur(25px)',
                textAlign: 'center',
                boxShadow: '0 40px 80px -20px rgba(0,0,0,0.6)',
                margin: '0 20px',
                zIndex: 1
            }}>
                {/* ICON DYNAMIC STATE */}
                <div style={{
                    width: '80px', height: '80px',
                    margin: '0 auto 2rem',
                    borderRadius: '24px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: status === 'success' ? 'rgba(16, 185, 129, 0.1)' : (status === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(0, 225, 255, 0.1)'),
                    color: status === 'success' ? '#10b981' : (status === 'error' ? '#ef4444' : 'var(--primary)')
                }}>
                    {status === 'verifying' && <Loader2 size={40} className="animate-spin" />}
                    {status === 'success' && <CheckCircle2 size={40} />}
                    {status === 'error' && <AlertTriangle size={40} />}
                    {status === 'waiting' && <Mail size={40} />}
                </div>

                <h2 style={{ fontSize: '2.2rem', fontWeight: '950', color: '#fff', marginBottom: '1rem', letterSpacing: '-1.5px' }}>
                    {status === 'verifying' && "Verifying Email..."}
                    {status === 'success' && "Email Verified"}
                    {status === 'error' && "Verification Error"}
                    {status === 'waiting' && "Verify Your Account"}
                </h2>

                <p style={{ color: 'rgba(255,255,255,0.6)', lineHeight: '1.6', fontSize: '1rem', marginBottom: '2.5rem' }}>
                    {message}
                </p>

                {/* SUCCESS ACTION */}
                {status === 'success' && (
                    <button onClick={() => navigate('/login')} style={{
                        width: '100%', height: '56px',
                        background: 'var(--primary)', color: '#000',
                        border: 'none', borderRadius: '16px', fontWeight: '900',
                        fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                        boxShadow: '0 10px 30px rgba(0, 225, 255, 0.2)'
                    }}>
                        GO TO LOGIN <ArrowRight size={18} />
                    </button>
                )}

                {/* ERROR/WAITING ACTION */}
                {(status === 'error' || status === 'waiting') && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ position: 'relative' }}>
                            <Mail size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                            <input 
                                type="email" 
                                placeholder="Enter your registered email"
                                value={resendEmail}
                                onChange={(e) => setResendEmail(e.target.value)}
                                style={{ width: '100%', padding: '14px 14px 14px 44px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', color: '#fff', outline: 'none' }}
                            />
                        </div>
                        <button 
                            disabled={isResending} 
                            onClick={handleResend}
                            style={{
                                width: '100%', height: '56px',
                                background: 'rgba(255,255,255,0.05)', color: '#fff',
                                border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', fontWeight: '800',
                                fontSize: '0.95rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
                            }}
                        >
                            {isResending ? "RESENDING..." : <><RefreshCw size={18} /> RESEND VERIFICATION LINK</>}
                        </button>
                        <Link to="/" style={{ marginTop: '1rem', color: 'var(--primary)', fontWeight: '700', textDecoration: 'none', fontSize: '0.9rem' }}>Back to Home</Link>
                    </div>
                )}
            </div>

            <style>{`
                .animate-spin { animation: spin 2s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default VerifyEmailPage;
