import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShieldAlert, CheckCircle, ArrowRight, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import * as api from '../api';

const ResetPasswordPage = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setIsLoading(true);

        try {
            await api.resetPassword(token, password);
            setSuccess(true);
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. The link might be expired.');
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
            <div style={{ position: 'absolute', top: '25%', left: '12%', width: '300px', height: '300px', background: 'var(--primary)', opacity: '0.04', filter: 'blur(100px)', borderRadius: '50%' }}></div>
            <div style={{ position: 'absolute', bottom: '15%', right: '12%', width: '400px', height: '400px', background: 'var(--secondary)', opacity: '0.04', filter: 'blur(120px)', borderRadius: '50%' }}></div>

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
                    <ShieldCheck size={36} color="#000" strokeWidth={2.5} />
                </div>

                <h2 style={{ fontSize: '2.4rem', fontWeight: '800', color: '#fff', marginBottom: '0.75rem', letterSpacing: '-1px' }}>
                    Reset <span className="gradient-text">Password</span>
                </h2>
                <p style={{ color: 'var(--text-dim)', fontSize: '1rem', marginBottom: '2.5rem', lineHeight: '1.6' }}>
                    Create a new strong password to secure your account.
                </p>

                {error && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.08)', borderLeft: '4px solid #ef4444', color: '#f87171', padding: '14px', borderRadius: '8px', marginBottom: '2rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <ShieldAlert size={18} /> {error}
                    </div>
                )}

                {success && (
                    <div style={{ background: 'rgba(16, 185, 129, 0.08)', borderLeft: '4px solid #10b981', color: '#34d399', padding: '14px', borderRadius: '8px', marginBottom: '2rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <CheckCircle size={18} /> Password reset successful! Redirecting to login...
                    </div>
                )}

                {!success && (
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ position: 'relative' }}>
                            <Lock style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#334155' }} size={20} />
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="New Password"
                                required
                                style={inputStyle}
                            />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} style={toggleStyle}>
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        <div style={{ position: 'relative' }}>
                            <Lock style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#334155' }} size={20} />
                            <input
                                type={showPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm New Password"
                                required
                                style={inputStyle}
                            />
                        </div>

                        <button type="submit" disabled={isLoading} style={{
                            marginTop: '1.5rem', width: '100%', height: '56px',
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
                                    RESET PASSWORD <ArrowRight size={18} strokeWidth={2.5} />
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
                         Back to Login
                    </Link>
                </div>
            </div>
            <style>{`
                input:focus { border-color: var(--primary) !important; background: rgba(0, 0, 0, 0.6) !important; box-shadow: 0 0 0 2px rgba(0, 243, 255, 0.1); }
            `}</style>
        </div>
    );
};

const inputStyle = {
    width: '100%', padding: '16px 16px 16px 52px', background: 'rgba(0,0,0,0.4)',
    border: '1px solid rgba(255,255,255,0.05)', color: '#fff', borderRadius: '14px',
    outline: 'none', fontSize: '1rem', transition: '0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxSizing: 'border-box'
};

const toggleStyle = {
    position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)',
    background: 'transparent', border: 'none', color: '#4b5563', cursor: 'pointer', padding: 0
};

export default ResetPasswordPage;
