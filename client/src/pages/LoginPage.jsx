import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { Mail, Lock, LogIn, ChevronRight, Fingerprint, Eye, EyeOff } from 'lucide-react';
import * as api from '../api';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError('Please enter a valid email address.');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        setIsLoading(true);

        try {
            const { data } = await api.login({ email, password });

            if (String(data.role).toLowerCase() === 'admin') {
                setError('Admin accounts must use the Admin Portal.');
                setIsLoading(false);
                return;
            }
            localStorage.setItem('userInfo', JSON.stringify(data));

            const params = new URLSearchParams(window.location.search);
            const redirect = params.get('redirect');

            if (redirect) {
                navigate(`/${redirect}`);
            } else {
                navigate('/');
            }
            setTimeout(() => window.location.reload(), 100);
        } catch (err) {
            const msg = err.response?.data?.message || 'Invalid credentials. Please try again.';
            if (msg.includes('verify your email')) {
                setError(
                    <span>
                        {msg} <Link to="/verify-email" state={{ email }} style={{ color: 'var(--primary)', textDecoration: 'underline' }}>Verify Now</Link>
                    </span>
                 );
            } else {
                setError(msg);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        setIsLoading(true);
        try {
            const { data } = await api.googleLogin(credentialResponse.credential);
            localStorage.setItem('userInfo', JSON.stringify(data));
            const params = new URLSearchParams(window.location.search);
            const redirect = params.get('redirect');
            if (redirect) navigate(`/${redirect}`);
            else navigate('/');
            setTimeout(() => window.location.reload(), 100);
        } catch (err) {
            setError(err.response?.data?.message || 'Google Login failed');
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
            {/* Dynamic Background Elements */}
            <div style={{ position: 'absolute', top: '15%', left: '8%', width: '300px', height: '300px', background: 'var(--primary)', opacity: '0.04', filter: 'blur(100px)', borderRadius: '50%' }}></div>
            <div style={{ position: 'absolute', bottom: '15%', right: '8%', width: '400px', height: '400px', background: 'var(--secondary)', opacity: '0.04', filter: 'blur(120px)', borderRadius: '50%' }}></div>

            <div className="glass-panel" style={{
                padding: '3.5rem 3rem',
                borderRadius: '28px',
                width: '100%',
                maxWidth: '440px',
                border: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(255, 255, 255, 0.01)',
                backdropFilter: 'blur(25px)',
                zIndex: 1,
                boxShadow: '0 30px 60px -12px rgba(0, 0, 0, 0.7)',
                margin: '0 20px'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <div style={{
                        width: '68px', height: '68px',
                        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                        border: '1px solid rgba(0, 225, 255, 0.3)',
                        borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 1.5rem', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)'
                    }}>
                        <Fingerprint size={32} color="var(--primary)" strokeWidth={1.5} />
                    </div>
                    <h2 style={{ fontSize: '2.4rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem', letterSpacing: '-1px' }}>
                        Welcome <span className="gradient-text">Back</span>
                    </h2>
                    <p style={{ color: 'var(--text-dim)', fontSize: '1rem', opacity: 0.8 }}>Log in to your account</p>
                </div>

                {error && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.08)', borderLeft: '4px solid #ef4444', color: '#f87171', padding: '14px 18px', borderRadius: '4px 10px 10px 4px', marginBottom: '2rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '1.2rem' }}>⚠</span> {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
                    <div style={inputContainerStyle}>
                        <Mail size={18} style={iconStyle} />
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" required style={inputStyle} />
                    </div>

                    <div style={inputContainerStyle}>
                        <Lock size={18} style={iconStyle} />
                        <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" required style={inputStyle} />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#4b5563', cursor: 'pointer', padding: 0 }}>
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-0.5rem' }}>
                        <Link to="/forgot-password" style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: '600', opacity: 0.9, transition: '0.3s' }} onMouseOver={e => e.target.style.opacity = 1} onMouseOut={e => e.target.style.opacity = 0.9}>Forgot Password?</Link>
                    </div>

                    <button type="submit" disabled={isLoading} style={{
                        marginTop: '1.5rem', width: '100%', height: '54px',
                        background: 'linear-gradient(90deg, var(--primary) 0%, #00f3ff 100%)',
                        color: '#000', fontSize: '1.1rem', fontWeight: '800', border: 'none',
                        borderRadius: '14px', cursor: isLoading ? 'not-allowed' : 'pointer',
                        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                        boxShadow: '0 12px 30px -10px rgba(0, 225, 255, 0.4)', opacity: isLoading ? 0.7 : 1
                    }}>
                        {isLoading ? 'LOGGING IN...' : (
                            <>
                                LOGIN <LogIn size={20} strokeWidth={2.5} />
                            </>
                        )}
                    </button>
                </form>

                <div style={{ margin: '2.5rem 0', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.06)' }}></div>
                    <span style={{ color: '#334155', fontSize: '0.8rem', fontWeight: '700', letterSpacing: '2px' }}>OR LOGIN WITH</span>
                    <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.06)' }}></div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', filter: 'brightness(1.1) contrast(1.1)' }}>
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => setError('Google Authentication Failed')}
                        theme="filled_black"
                        shape="circle"
                        text="signin"
                        width="100%"
                    />
                </div>

                <div style={{ marginTop: '3rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '2rem' }}>
                    <p style={{ color: '#475569', fontSize: '0.95rem' }}>
                        Don't have an account? {' '}
                        <Link to="/register" style={{ color: '#fff', fontWeight: '700', textDecoration: 'none', borderBottom: '1px solid var(--primary)', paddingBottom: '2px' }}>Sign Up <ChevronRight size={14} style={{ verticalAlign: 'middle', display: 'inline-block' }} /></Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

const inputContainerStyle = { position: 'relative', width: '100%' };
const iconStyle = { position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#334155' };
const inputStyle = {
    width: '100%', padding: '16px 16px 16px 52px', background: 'rgba(0,0,0,0.4)',
    border: '1px solid rgba(255,255,255,0.05)', color: '#fff', borderRadius: '14px',
    outline: 'none', fontSize: '1rem', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxSizing: 'border-box'
};

export default LoginPage;
