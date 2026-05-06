import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { User, Mail, Phone, Lock, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import * as api from '../api';

const RegisterPage = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (name.trim().length < 2) {
            setError('Please enter a valid full name.');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError('Please enter a valid email address.');
            return;
        }

        const phoneRegex = /^\d{10}$/;
        if (!phoneRegex.test(phone.replace(/\s+/g, ''))) {
            setError('Please enter a valid 10-digit phone number.');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        setIsLoading(true);
        try {
            await api.register({ name, email, password, phone });
            sessionStorage.setItem('unverifiedEmail', email);
            navigate('/verify-email', { state: { email } });
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        setIsLoading(true);
        try {
            const { data } = await api.googleLogin(credentialResponse.credential);
            localStorage.setItem('userInfo', JSON.stringify(data));
            navigate('/');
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
            paddingBottom: '60px',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Ambient Background Glows */}
            <div style={{ position: 'absolute', top: '10%', right: '5%', width: '400px', height: '400px', background: 'var(--primary)', opacity: '0.03', filter: 'blur(120px)', borderRadius: '50%' }}></div>
            <div style={{ position: 'absolute', bottom: '10%', left: '5%', width: '350px', height: '350px', background: 'var(--secondary)', opacity: '0.03', filter: 'blur(100px)', borderRadius: '50%' }}></div>

            <div className="glass-panel" style={{
                padding: '3rem',
                borderRadius: '24px',
                width: '100%',
                maxWidth: '450px',
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(255, 255, 255, 0.02)',
                backdropFilter: 'blur(20px)',
                position: 'relative',
                zIndex: 1,
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <div style={{
                        width: '64px', height: '64px',
                        background: 'linear-gradient(135deg, var(--primary) 0%, #00f3ff 100%)',
                        borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 1.5rem', boxShadow: '0 8px 16px rgba(0, 225, 255, 0.2)'
                    }}>
                        <ShieldCheck size={32} color="#000" strokeWidth={2.5} />
                    </div>
                    <h2 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
                        Create <span className="gradient-text">Account</span>
                    </h2>
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.95rem' }}>Join the CamWorld community</p>
                </div>

                {error && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', borderLeft: '4px solid #ef4444', color: '#f87171', padding: '12px 16px', borderRadius: '4px 8px 8px 4px', marginBottom: '1.5rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>⚠</span> {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={inputContainerStyle}>
                        <User size={18} style={iconStyle} />
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" required style={inputStyle} />
                    </div>

                    <div style={inputContainerStyle}>
                        <Mail size={18} style={iconStyle} />
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" required style={inputStyle} />
                    </div>

                    <div style={inputContainerStyle}>
                        <Phone size={18} style={iconStyle} />
                        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone Number" required style={inputStyle} />
                    </div>

                    <div style={inputContainerStyle}>
                        <Lock size={18} style={iconStyle} />
                        <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create Password" required style={inputStyle} />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#6b7280', cursor: 'pointer', padding: 0 }}>
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    <button type="submit" disabled={isLoading} style={{
                        marginTop: '1rem', width: '100%', height: '52px',
                        background: 'linear-gradient(90deg, var(--primary) 0%, #00f3ff 100%)',
                        color: '#000', fontSize: '1.1rem', fontWeight: '800', border: 'none',
                        borderRadius: '12px', cursor: isLoading ? 'not-allowed' : 'pointer',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                        boxShadow: '0 8px 24px rgba(0, 225, 255, 0.3)', opacity: isLoading ? 0.7 : 1
                    }}>
                        {isLoading ? 'REGISTERING...' : (
                            <>
                                REGISTER <ArrowRight size={18} />
                            </>
                        )}
                    </button>
                </form>

                <div style={{ margin: '2rem 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }}></div>
                    <span style={{ color: '#4b5563', fontSize: '0.8rem', fontWeight: '600', letterSpacing: '1px' }}>OR JOIN WITH</span>
                    <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }}></div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', filter: 'brightness(1.1)' }}>
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => setError('Google Registration Failed')}
                        theme="filled_black"
                        shape="pill"
                        text="signup_with"
                        width="100%"
                    />
                </div>

                <div style={{ marginTop: '2.5rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.95rem' }}>
                        Already a member? {' '}
                        <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}>Sign In</Link>
                    </p>
                </div>
            </div>
            <style>{`
                input::placeholder { color: #6b7280; opacity: 0.8; }
                input:focus { border-color: var(--primary) !important; background: rgba(0, 0, 0, 0.5) !important; }
            `}</style>
        </div>
    );
};

const inputContainerStyle = { position: 'relative', width: '100%' };
const iconStyle = { position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' };
const inputStyle = {
    width: '100%', padding: '14px 14px 14px 48px', background: 'rgba(0,0,0,0.3)',
    border: '1px solid rgba(255,255,255,0.08)', color: '#fff', borderRadius: '12px',
    outline: 'none', fontSize: '1rem', transition: 'all 0.3s ease', boxSizing: 'border-box'
};

export default RegisterPage;
