import React, { useEffect, useState } from 'react';
import * as api from '../api';

const feedbackTypes = ['Complaint', 'Suggestion', 'Query', 'Appreciation'];

const MyFeedbackPage = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        feedbackType: 'Query',
        message: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' });
    const [myFeedback, setMyFeedback] = useState([]);
    const [loadingFeedback, setLoadingFeedback] = useState(false);
    
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');

    const fetchFeedback = async () => {
        try {
            setLoadingFeedback(true);
            const { data } = await api.fetchMyFeedback();
            setMyFeedback(data);
        } catch (error) {
            console.error('Failed to fetch feedback', error);
        } finally {
            setLoadingFeedback(false);
        }
    };

    useEffect(() => {
        if (userInfo) {
            setFormData((prev) => ({
                ...prev,
                name: userInfo.name || '',
                email: userInfo.email || ''
            }));
            if (userInfo.token) {
                fetchFeedback();
            }
        }
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setStatus({ type: '', message: '' });
        setIsSubmitting(true);

        try {
            await api.submitFeedback(formData);
            setStatus({
                type: 'success',
                message: 'Feedback submitted successfully.'
            });
            setFormData((prev) => ({ ...prev, feedbackType: 'Query', message: '' }));
            if (userInfo && userInfo.token) {
                fetchFeedback();
            }
        } catch (error) {
            setStatus({
                type: 'error',
                message: error.response?.data?.message || 'Failed to submit feedback.'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={{ paddingTop: '10px', paddingBottom: '4rem', minHeight: '100vh' }}>
            <div className="container">
                <div style={{ marginBottom: '1.5rem' }}>
                    <h1 style={{ margin: 0, fontSize: '2.4rem' }}>
                        MY <span className="gradient-text">FEEDBACK</span>
                    </h1>
                    <p style={{ color: 'var(--text-dim)', marginTop: '0.6rem' }}>
                        Share your complaint, suggestion, query, or appreciation.
                    </p>
                </div>

                <div className="glass-panel" style={{ borderRadius: '15px', padding: '1.5rem' }}>
                    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="feedback-grid">
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Your Name"
                                required
                                className="feedback-input"
                                style={inputStyle}
                            />
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Your Email"
                                required
                                className="feedback-input"
                                style={inputStyle}
                            />
                        </div>

                        <select
                            name="feedbackType"
                            value={formData.feedbackType}
                            onChange={handleChange}
                            className="feedback-input feedback-select"
                            style={inputStyle}
                        >
                            {feedbackTypes.map((type) => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>

                        <textarea
                            name="message"
                            value={formData.message}
                            onChange={handleChange}
                            placeholder="Write your feedback..."
                            rows={6}
                            required
                            className="feedback-input feedback-textarea"
                            style={{ ...inputStyle, resize: 'vertical' }}
                        />

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn-primary"
                            style={{
                                border: 'none',
                                borderRadius: '8px',
                                padding: '12px 16px',
                                fontWeight: 'bold',
                                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                opacity: isSubmitting ? 0.85 : 1,
                                width: 'fit-content'
                            }}
                        >
                            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                        </button>
                    </form>

                    {status.message && (
                        <div
                            style={{
                                marginTop: '1rem',
                                padding: '0.8rem 1rem',
                                borderRadius: '8px',
                                border: '1px solid',
                                borderColor: status.type === 'success' ? 'rgba(16,185,129,0.5)' : 'rgba(239,68,68,0.5)',
                                color: status.type === 'success' ? '#10b981' : '#ef4444',
                                background: status.type === 'success' ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)'
                            }}
                        >
                            {status.message}
                        </div>
                    )}
                </div>

                {userInfo?.token && (
                    <div style={{ marginTop: '3rem' }}>
                        <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', color: '#fff' }}>Past Feedback</h2>
                        {loadingFeedback ? (
                            <p style={{ color: 'var(--text-dim)' }}>Loading past feedback...</p>
                        ) : myFeedback.length === 0 ? (
                            <p style={{ color: 'var(--text-dim)', background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                                You haven't submitted any feedback yet.
                            </p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                {myFeedback.map(fb => (
                                    <div key={fb._id} className="glass-panel" style={{ borderRadius: '12px', padding: '1.5rem', background: 'rgba(255,255,255,0.02)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: '10px' }}>
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                <span style={{ 
                                                    padding: '4px 10px', 
                                                    borderRadius: '20px', 
                                                    fontSize: '0.75rem',
                                                    background: 'rgba(34, 211, 238, 0.1)',
                                                    color: '#22d3ee',
                                                    border: '1px solid rgba(34, 211, 238, 0.3)'
                                                }}>
                                                    {fb.feedbackType || 'Query'}
                                                </span>
                                                <span style={{ 
                                                    padding: '4px 10px', 
                                                    borderRadius: '20px', 
                                                    fontSize: '0.75rem',
                                                    background: fb.status === 'Resolved' ? 'rgba(16,185,129,0.1)' : fb.status === 'In Progress' ? 'rgba(56, 189, 248, 0.1)' : 'rgba(245,158,11,0.1)',
                                                    color: fb.status === 'Resolved' ? '#10b981' : fb.status === 'In Progress' ? '#38bdf8' : '#f59e0b',
                                                    border: `1px solid ${fb.status === 'Resolved' ? 'rgba(16,185,129,0.3)' : fb.status === 'In Progress' ? 'rgba(56, 189, 248, 0.3)' : 'rgba(245,158,11,0.3)'}`
                                                }}>
                                                    {fb.status || 'New'}
                                                </span>
                                            </div>
                                            <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>
                                                {new Date(fb.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <p style={{ color: '#e5e7eb', marginBottom: fb.adminReply ? '1.5rem' : '0', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                                            {fb.message}
                                        </p>
                                        
                                        {fb.adminReply && (
                                            <div style={{ 
                                                padding: '1.2rem', 
                                                background: 'rgba(16, 185, 129, 0.05)', 
                                                borderLeft: '4px solid #10b981',
                                                borderRadius: '4px 8px 8px 4px'
                                            }}>
                                                <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#10b981', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <span style={{ display: 'inline-block', width: '20px', height: '20px', borderRadius: '50%', background: '#10b981', color: '#000', textAlign: 'center', lineHeight: '20px' }}>✓</span> 
                                                    Admin Reply
                                                </div>
                                                <p style={{ color: '#e5e7eb', margin: 0, whiteSpace: 'pre-wrap', fontSize: '0.95rem', lineHeight: '1.6' }}>
                                                    {fb.adminReply}
                                                </p>
                                                {fb.repliedAt && (
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '8px' }}>
                                                        {new Date(fb.repliedAt).toLocaleDateString()}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <style>{`
                @media (max-width: 760px) {
                    .feedback-grid {
                        grid-template-columns: 1fr !important;
                    }
                }

                .feedback-input {
                    background: #0b1220 !important;
                    color: #e5e7eb !important;
                    border: 1px solid rgba(148, 163, 184, 0.35) !important;
                    font-size: 0.95rem;
                }

                .feedback-input::placeholder {
                    color: #94a3b8 !important;
                }

                .feedback-select {
                    color-scheme: dark;
                }

                .feedback-select option {
                    background: #0b1220;
                    color: #e5e7eb;
                }

                .feedback-input:focus {
                    border-color: #22d3ee !important;
                    box-shadow: 0 0 0 2px rgba(34, 211, 238, 0.2);
                }

                .feedback-input:-webkit-autofill,
                .feedback-input:-webkit-autofill:hover,
                .feedback-input:-webkit-autofill:focus {
                    -webkit-text-fill-color: #e5e7eb !important;
                    -webkit-box-shadow: 0 0 0 1000px #0b1220 inset !important;
                    transition: background-color 5000s ease-in-out 0s;
                }
            `}</style>
        </div>
    );
};

const inputStyle = {
    width: '100%',
    background: '#0b1220',
    border: '1px solid rgba(148, 163, 184, 0.35)',
    borderRadius: '8px',
    color: '#e5e7eb',
    padding: '0.8rem 0.9rem',
    outline: 'none'
};

export default MyFeedbackPage;
