import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ShieldCheck, RefreshCcw, ArrowLeft, Mail, Fingerprint } from 'lucide-react';
import * as api from '../api';

const VerifyOTPPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState('');
    const [otpArray, setOtpArray] = useState(new Array(6).fill(""));
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [resendTimer, setResendTimer] = useState(0);

    useEffect(() => {
        let interval;
        if (resendTimer > 0) {
            interval = setInterval(() => setResendTimer(t => t - 1), 1000);
        }
        return () => clearInterval(interval);
    }, [resendTimer]);

    useEffect(() => {
        if (location.state && location.state.email) {
            setEmail(location.state.email);
        } else {
            const storedEmail = sessionStorage.getItem('unverifiedEmail');
            if (storedEmail) {
                setEmail(storedEmail);
            } else {
                navigate('/login');
            }
        }
    }, [location, navigate]);

    const handleVerifyAuto = async (otpValue) => {
        setError('');
        setMessage('');
        setIsLoading(true);

        try {
            await api.verifyEmailOTP({ email, otp: otpValue });
            setMessage('ACCESS GRANTED. VERIFICATION SUCCESSFUL!');
            sessionStorage.removeItem('unverifiedEmail');
            setTimeout(() => {
                navigate('/login');
            }, 1000);
        } catch (err) {
            setError(err.response?.data?.message || 'ENCRYPTION MISMATCH. INVALID CODE.');
            setOtpArray(new Array(6).fill("")); // Clear on error for re-attempt
            document.getElementById('otp-input-0')?.focus();
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setIsLoading(true);
        const otpString = otpArray.join('');

        if (otpString.length !== 6) {
            setError('OTP must be exactly 6 digits.');
            setIsLoading(false);
            return;
        }

        try {
            await api.verifyEmailOTP({ email, otp: otpString });
            setMessage('Account verified successfully!');
            sessionStorage.removeItem('unverifiedEmail');
            setTimeout(() => {
                navigate('/login');
            }, 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Verification failed. Invalid OTP.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResend = async () => {
        if (resendTimer > 0) return;
        setError('');
        setMessage('');
        setIsLoading(true);

        try {
            const { data } = await api.resendOTP(email);
            setMessage(data.message || 'New encryption key sent!');
            setResendTimer(30);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to resend. Please wait.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (element, index) => {
        const val = element.value.replace(/\D/g, '');
        if (val === '') return;
        
        const newOtp = [...otpArray];
        newOtp[index] = val[val.length - 1]; // Take the last character if multiple are pasted
        setOtpArray(newOtp);

        const nextIndex = index + 1;
        if (nextIndex < 6) {
            document.getElementById(`otp-input-${nextIndex}`).focus();
        } else {
            const finalOtp = newOtp.join('');
            if (finalOtp.length === 6) {
                handleVerifyAuto(finalOtp);
            }
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === "Backspace") {
            e.preventDefault();
            const newOtp = [...otpArray];
            if (newOtp[index] !== "") {
                newOtp[index] = "";
                setOtpArray(newOtp);
            } else if (index > 0) {
                newOtp[index - 1] = "";
                setOtpArray(newOtp);
                document.getElementById(`otp-input-${index - 1}`)?.focus();
            }
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
        if (pastedData) {
            const newOtp = [...otpArray];
            for (let i = 0; i < pastedData.length; i++) {
                newOtp[i] = pastedData[i];
            }
            setOtpArray(newOtp);
            
            if (pastedData.length === 6) {
                document.getElementById('otp-input-5')?.focus();
                handleVerifyAuto(pastedData);
            } else {
                document.getElementById(`otp-input-${pastedData.length - 1}`)?.focus();
            }
        }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            paddingTop: '40px',
            position: 'relative',
            overflow: 'hidden',
        }}>
            <div className="glass-panel" style={{
                padding: '4rem 3rem',
                borderRadius: '24px',
                width: '100%',
                maxWidth: '480px',
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(2, 4, 10, 0.75)',
                backdropFilter: 'blur(30px)',
                zIndex: 1,
                boxShadow: '0 40px 100px rgba(0, 0, 0, 0.8)',
                textAlign: 'center'
            }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: '950', color: '#fff', marginBottom: '1rem', letterSpacing: '-0.5px' }}>
                    SECURITY <span style={{ color: '#00e1ff' }}>VERIFICATION</span>
                </h2>
                
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem', marginBottom: '3rem', fontWeight: '600' }}>
                    Enter the 6-digit code sent to your email
                </p>

                {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', padding: '12px', borderRadius: '12px', marginBottom: '2rem', fontSize: '0.8rem', fontWeight: '800', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</div>}
                {message && <div style={{ background: 'rgba(52, 211, 153, 0.1)', color: '#34d399', padding: '12px', borderRadius: '12px', marginBottom: '2rem', fontSize: '0.8rem', fontWeight: '800', border: '1px solid rgba(52, 211, 153, 0.2)' }}>{message}</div>}

                <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
                        {otpArray.map((data, index) => (
                            <input
                                key={index}
                                id={`otp-input-${index}`}
                                type="text"
                                value={data}
                                onChange={e => handleChange(e.target, index)}
                                onKeyDown={e => handleKeyDown(e, index)}
                                onPaste={handlePaste}
                                maxLength="1"
                                inputMode="numeric"
                                autoComplete={index === 0 ? "one-time-code" : "off"}
                                style={{
                                    width: '100%',
                                    aspectRatio: '1/1.1',
                                    background: 'rgba(255, 255, 255, 0.03)',
                                    border: '1.5px solid rgba(255, 255, 255, 0.1)',
                                    color: '#00e1ff',
                                    borderRadius: '12px',
                                    outline: 'none',
                                    textAlign: 'center',
                                    fontSize: '2rem',
                                    fontWeight: '900',
                                    transition: '0.3s',
                                    fontFamily: 'monospace',
                                    boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.5)'
                                }}
                                onFocus={e => e.target.style.borderColor = '#00e1ff'}
                                onBlur={e => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                            />
                        ))}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <button type="submit" disabled={isLoading || otpArray.join('').length !== 6} style={{
                            width: '100%', height: '62px',
                            background: '#00e1ff',
                            color: '#000', fontSize: '1rem', fontWeight: '950', border: 'none',
                            borderRadius: '14px', cursor: isLoading ? 'not-allowed' : 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            textTransform: 'uppercase', letterSpacing: '1px',
                            boxShadow: '0 10px 30px rgba(0, 225, 255, 0.3)',
                            transition: '0.3s'
                        }}>
                            {isLoading ? 'SECURE VERIFYING...' : 'VERIFY NOW'}
                        </button>

                        <button 
                            type="button" 
                            onClick={handleResend} 
                            disabled={isLoading || resendTimer > 0}
                            style={{
                                width: '100%', height: '60px',
                                background: 'transparent',
                                border: '1px solid rgba(255,255,255,0.05)',
                                color: resendTimer > 0 ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.6)', 
                                fontSize: '0.8rem', fontWeight: '800',
                                borderRadius: '14px', cursor: (isLoading || resendTimer > 0) ? 'not-allowed' : 'pointer',
                                textTransform: 'uppercase', transition: '0.3s'
                            }}
                            onMouseEnter={e => { if(resendTimer === 0) e.target.style.background = 'rgba(255,255,255,0.03)'}}
                            onMouseLeave={e => e.target.style.background = 'transparent'}
                        >
                            {isLoading ? 'ENCRYPTING...' : resendTimer > 0 ? `RESEND CODE IN ${resendTimer}s` : 'RESEND CODE'}
                        </button>
                    </div>
                </form>

                <div style={{ marginTop: '3.5rem' }}>
                    <Link to="/login" style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.85rem', fontWeight: '700', textDecoration: 'none', transition: '0.3s' }}
                          onMouseEnter={e => e.target.style.color = '#fff'}>
                        ← BACK TO LOGIN
                    </Link>
                </div>
            </div>
            <style>{`
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                .animate-spin { animation: spin 1s linear infinite; }
            `}</style>
        </div>
    );
};

export default VerifyOTPPage;
