import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Key, ShieldAlert, CheckCircle, ArrowLeft, Send, Lock } from 'lucide-react';
import { forgotPassword, resetPassword } from '../api';

const ForgotPasswordPage = () => {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const navigate = useNavigate();

    const handleRequestOtp = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setIsLoading(true);

        try {
            const response = await forgotPassword(email);
            setMessage(response.data.message || 'OTP sent successfully.');
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        
        setIsLoading(true);

        try {
            const response = await resetPassword({ email, otp, password });
            setMessage(response.data.message || 'Password reset successful!');
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid OTP or error resetting password.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            paddingTop: '80px',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background Decor */}
            <div style={{ position: 'absolute', top: '20%', left: '10%', width: '300px', height: '300px', background: 'var(--primary)', opacity: '0.04', filter: 'blur(100px)', borderRadius: '50%' }}></div>
            <div style={{ position: 'absolute', bottom: '15%', right: '10%', width: '400px', height: '400px', background: 'var(--secondary)', opacity: '0.04', filter: 'blur(120px)', borderRadius: '50%' }}></div>

            <div className="glass-panel" style={{
                padding: '3.5rem 2.5rem',
                borderRadius: '32px',
                width: '100%',
                maxWidth: '440px',
                border: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(255, 255, 255, 0.01)',
                backdropFilter: 'blur(25px)',
                zIndex: 1,
                boxShadow: '0 30px 60px -12px rgba(0, 0, 0, 0.6)',
                textAlign: 'center'
            }}>
                <div style={{
                    width: '72px', height: '72px',
                    background: 'linear-gradient(135deg, var(--primary) 0%, #00f3ff 100%)',
                    borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 2rem', boxShadow: '0 10px 25px rgba(0, 225, 255, 0.3)'
                }}>
                    <Key size={36} color="#000" strokeWidth={2.5} />
                </div>

                <h2 style={{ fontSize: '2.4rem', fontWeight: '800', color: '#fff', marginBottom: '0.75rem', letterSpacing: '-1px' }}>
                    Forgot <span className="gradient-text">Password</span>
                </h2>
                <p style={{ color: 'var(--text-dim)', fontSize: '1rem', marginBottom: '2.5rem', lineHeight: '1.6' }}>
                    Enter your email address and we'll send you a link to reset your password.
                </p>

                {error && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.08)', borderLeft: '4px solid #ef4444', color: '#f87171', padding: '14px', borderRadius: '8px', marginBottom: '2rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <ShieldAlert size={18} /> {error}
                    </div>
                )}

                {message && (
                    <div style={{ background: 'rgba(16, 185, 129, 0.08)', borderLeft: '4px solid #10b981', color: '#34d399', padding: '14px', borderRadius: '8px', marginBottom: '2rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <CheckCircle size={18} /> {message}
                    </div>
                )}

                {step === 1 ? (
                    <form onSubmit={handleRequestOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ position: 'relative' }}>
                            <Mail style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#334155' }} size={20} />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Email address"
                                required
                                style={{
                                    width: '100%', padding: '16px 16px 16px 52px', background: 'rgba(0,0,0,0.4)',
                                    border: '1px solid rgba(255,255,255,0.05)', color: '#fff', borderRadius: '14px',
                                    outline: 'none', fontSize: '1rem', transition: '0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <button type="submit" disabled={isLoading} style={{
                            marginTop: '1rem', width: '100%', height: '56px',
                            background: 'linear-gradient(90deg, var(--primary) 0%, #00f3ff 100%)',
                            color: '#000', fontSize: '1.1rem', fontWeight: '800', border: 'none',
                            borderRadius: '16px', cursor: isLoading ? 'not-allowed' : 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            boxShadow: '0 12px 24px -10px rgba(0, 225, 255, 0.4)',
                            opacity: isLoading ? 0.7 : 1
                        }}>
                            {isLoading ? 'SENDING...' : (
                                <>
                                    SEND OTP <Send size={18} strokeWidth={2.5} />
                                </>
                            )}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ position: 'relative' }}>
                            <Mail style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#334155' }} size={20} />
                            <input
                                type="email"
                                value={email}
                                disabled
                                style={{
                                    width: '100%', padding: '16px 16px 16px 52px', background: 'rgba(0,0,0,0.6)',
                                    border: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-dim)', borderRadius: '14px',
                                    outline: 'none', fontSize: '1rem', boxSizing: 'border-box', cursor: 'not-allowed'
                                }}
                            />
                        </div>
                        <div style={{ position: 'relative' }}>
                            <Key style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#334155' }} size={20} />
                            <input
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                placeholder="6-digit OTP"
                                required
                                maxLength={6}
                                style={{
                                    width: '100%', padding: '16px 16px 16px 52px', background: 'rgba(0,0,0,0.4)',
                                    border: '1px solid rgba(255,255,255,0.05)', color: '#fff', borderRadius: '14px',
                                    outline: 'none', fontSize: '1rem', transition: '0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxSizing: 'border-box',
                                    letterSpacing: '4px', textAlign: 'center'
                                }}
                            />
                        </div>
                        <div style={{ position: 'relative' }}>
                            <Lock style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#334155' }} size={20} />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="New Password"
                                required
                                minLength={6}
                                style={{
                                    width: '100%', padding: '16px 16px 16px 52px', background: 'rgba(0,0,0,0.4)',
                                    border: '1px solid rgba(255,255,255,0.05)', color: '#fff', borderRadius: '14px',
                                    outline: 'none', fontSize: '1rem', transition: '0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxSizing: 'border-box'
                                }}
                            />
                        </div>
                        <div style={{ position: 'relative' }}>
                            <Lock style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#334155' }} size={20} />
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm Password"
                                required
                                minLength={6}
                                style={{
                                    width: '100%', padding: '16px 16px 16px 52px', background: 'rgba(0,0,0,0.4)',
                                    border: '1px solid rgba(255,255,255,0.05)', color: '#fff', borderRadius: '14px',
                                    outline: 'none', fontSize: '1rem', transition: '0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <button type="submit" disabled={isLoading} style={{
                            marginTop: '1rem', width: '100%', height: '56px',
                            background: 'linear-gradient(90deg, var(--primary) 0%, #00f3ff 100%)',
                            color: '#000', fontSize: '1.1rem', fontWeight: '800', border: 'none',
                            borderRadius: '16px', cursor: isLoading ? 'not-allowed' : 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            boxShadow: '0 12px 24px -10px rgba(0, 225, 255, 0.4)',
                            opacity: isLoading ? 0.7 : 1
                        }}>
                            {isLoading ? 'RESETTING...' : (
                                <>
                                    RESET PASSWORD <CheckCircle size={18} strokeWidth={2.5} />
                                </>
                            )}
                        </button>
                    </form>
                )}

                <div style={{ marginTop: '3rem', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '1.5rem' }}>
                    <Link to="/login" style={{ 
                        color: 'var(--text-dim)', fontSize: '0.9rem', 
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                        textDecoration: 'none', transition: '0.3s'
                    }} onMouseOver={e => e.target.style.color = '#fff'} onMouseOut={e => e.target.style.color = 'var(--text-dim)'}>
                        <ArrowLeft size={16} /> Back to Login
                    </Link>
                </div>
            </div>
            <style>{`
                input:focus { border-color: var(--primary) !important; background: rgba(0, 0, 0, 0.6) !important; box-shadow: 0 0 0 2px rgba(0, 243, 255, 0.1); }
            `}</style>
        </div>
    );
};

export default ForgotPasswordPage;
