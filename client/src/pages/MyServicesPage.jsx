import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const MyServicesPage = () => {
    const navigate = useNavigate();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);

    useEffect(() => {
        const fetchRequests = async () => {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            if (!userInfo) {
                navigate('/login');
                return;
            }

            try {
                const res = await fetch('/api/services/myrequests', {
                    headers: { Authorization: `Bearer ${userInfo.token}` }
                });

                if (!res.ok) {
                    throw new Error('Failed to fetch services');
                }

                const data = await res.json();
                setRequests(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error('Fetch error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchRequests();
    }, [navigate]);

    const handleCancelRequest = async (id) => {
        if (!window.confirm('Are you sure you want to cancel this request?')) return;
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const res = await fetch(`/api/services/${id}/cancel`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });
            if (res.ok) {
                setRequests(requests.map(req => req._id === id ? { ...req, status: 'Cancelled' } : req));
            }
        } catch (err) {
            console.error('Failed to cancel request:', err);
        }
    };

    if (loading) return <div className="container" style={{ paddingTop: '150px', textAlign: 'center', color: 'var(--primary)' }}>LOADING YOUR SERVICES...</div>;

    const toggleExpand = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };

    const formatPreferredTime = (timeValue) => {
        if (!timeValue || typeof timeValue !== 'string') return 'N/A';
        const [hoursRaw, minutesRaw] = timeValue.split(':');
        const hours = Number(hoursRaw);
        const minutes = Number(minutesRaw);

        if (Number.isNaN(hours) || Number.isNaN(minutes)) {
            return timeValue;
        }

        return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString([], {
            hour: 'numeric',
            minute: '2-digit'
        });
    };

    return (
        <div style={{ paddingBottom: '6rem' }}>
            <div className="container" style={{ maxWidth: '1000px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '4rem', padding: '40px 0' }}>
                    <div className="reveal">
                        <h4 style={{ color: 'var(--primary)', letterSpacing: '4px', fontSize: '0.8rem', marginBottom: '0.8rem', fontWeight: '800' }}>HISTORY</h4>
                        <h1 style={{ margin: 0, fontSize: '2.5rem', fontWeight: '900' }}>MY <span className="gradient-text">SERVICES</span></h1>
                    </div>
                    <button
                        onClick={() => navigate('/services')}
                        className="btn-premium reveal"
                        style={{ padding: '12px 30px', fontSize: '0.9rem' }}
                    >
                        NEW REQUEST
                    </button>
                </div>

                {requests.length === 0 ? (
                    <div className="glass-panel reveal" style={{ textAlign: 'center', padding: '6rem 3rem', borderRadius: '32px' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1.5rem', opacity: 0.5 }}>📂</div>
                        <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem', fontWeight: '800' }}>No service requests found</h2>
                        <p style={{ color: 'var(--text-dim)', marginBottom: '3rem', maxWidth: '400px', margin: '0 auto 3rem auto' }}>
                            You haven't requested any technical services or installations yet.
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem' }}>
                            <button
                                onClick={() => navigate('/services')}
                                style={{
                                    padding: '12px 30px',
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    color: '#fff',
                                    borderRadius: '50px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer'
                                }}
                            >
                                VIEW SERVICES
                            </button>
                            <button
                                onClick={() => navigate('/services')}
                                className="btn-premium"
                            >
                                BOOK NOW
                            </button>
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {requests.map((req, i) => (
                            <div 
                                key={req._id} 
                                className="glass-panel reveal stagger-1" 
                                style={{ 
                                    borderRadius: '24px', 
                                    overflow: 'hidden',
                                    border: expandedId === req._id ? '1px solid rgba(0, 243, 255, 0.3)' : '1px solid rgba(255, 255, 255, 0.05)',
                                    animationDelay: `${i * 0.1}s`
                                }}
                            >
                                {/* Header / Summary Row */}
                                <div
                                    onClick={() => toggleExpand(req._id)}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '2rem',
                                        cursor: 'pointer',
                                        background: expandedId === req._id ? 'rgba(0, 243, 255, 0.03)' : 'transparent',
                                        transition: 'all 0.3s'
                                    }}
                                >
                                    <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                                        <div style={{ 
                                            width: '50px', height: '50px', 
                                            borderRadius: '12px', 
                                            background: 'rgba(255,255,255,0.03)', 
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: '1.2rem'
                                        }}>
                                            🛠️
                                        </div>
                                        <div>
                                            <h3 style={{ margin: '0 0 0.4rem 0', fontWeight: '800', fontSize: '1.2rem' }}>{req.type}</h3>
                                            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                                                    ID: #{req._id.substring(18).toUpperCase()}
                                                </span>
                                                <span style={{
                                                    fontSize: '0.7rem',
                                                    padding: '3px 12px',
                                                    borderRadius: '50px',
                                                    fontWeight: '800',
                                                    letterSpacing: '1px',
                                                    textTransform: 'uppercase',
                                                    background: req.status === 'Completed' ? 'rgba(16, 185, 129, 0.1)' : req.status === 'Cancelled' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(251, 191, 36, 0.1)',
                                                    color: req.status === 'Completed' ? '#10b981' : req.status === 'Cancelled' ? '#ef4444' : '#fbbf24',
                                                    border: `1px solid ${req.status === 'Completed' ? 'rgba(16, 185, 129, 0.2)' : req.status === 'Cancelled' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(251, 191, 36, 0.2)'}`
                                                }}>
                                                    {req.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ 
                                        color: 'var(--text-dim)',
                                        transform: expandedId === req._id ? 'rotate(180deg)' : 'rotate(0deg)',
                                        transition: '0.3s'
                                    }}>
                                        ▼
                                    </div>
                                </div>

                                {/* Expanded Details View */}
                                {expandedId === req._id && (
                                    <div style={{
                                        padding: '2.5rem',
                                        borderTop: '1px solid rgba(255,255,255,0.05)',
                                        background: 'rgba(0,0,0,0.15)'
                                    }}>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2.5rem', marginBottom: '2.5rem' }}>
                                            <div>
                                                <h4 style={{ color: 'var(--primary)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '0.8rem', fontWeight: '800' }}>Details</h4>
                                                <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: '1.6', color: '#ccc' }}>{req.description}</p>
                                            </div>
                                            <div>
                                                <h4 style={{ color: 'var(--primary)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '0.8rem', fontWeight: '800' }}>Schedule</h4>
                                                <p style={{ margin: 0, fontWeight: '700' }}>{new Date(req.preferredDate).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                                                <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.9rem', color: 'var(--text-dim)' }}>
                                                    Slot: {formatPreferredTime(req.preferredTime)}
                                                </p>
                                            </div>
                                            <div>
                                                <h4 style={{ color: 'var(--primary)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '0.8rem', fontWeight: '800' }}>Location</h4>
                                                <p style={{ margin: 0, fontWeight: '700' }}>{req.phone}</p>
                                                <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.9rem', color: 'var(--text-dim)', lineHeight: '1.5' }}>
                                                    {typeof req.address === 'object' ? req.address.street : req.address}
                                                </p>
                                            </div>
                                        </div>

                                        <div style={{ 
                                            display: 'flex', 
                                            justifyContent: 'space-between', 
                                            alignItems: 'center', 
                                            paddingTop: '2rem',
                                            borderTop: '1px solid rgba(255,255,255,0.05)'
                                        }}>
                                            <div style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>
                                                Requested on {new Date(req.createdAt).toLocaleString()}
                                            </div>
                                            {req.status !== 'Completed' && req.status !== 'Cancelled' && (
                                                <button
                                                    onClick={() => handleCancelRequest(req._id)}
                                                    style={{
                                                        background: 'transparent',
                                                        border: '1px solid rgba(239, 68, 68, 0.3)',
                                                        color: '#ef4444',
                                                        padding: '10px 24px',
                                                        borderRadius: '50px',
                                                        cursor: 'pointer',
                                                        fontWeight: '800',
                                                        fontSize: '0.8rem',
                                                        transition: 'all 0.3s',
                                                        letterSpacing: '1px'
                                                    }}
                                                    onMouseOver={e => { e.target.style.background = 'rgba(239, 68, 68, 0.1)'; e.target.style.borderColor = '#ef4444'; }}
                                                    onMouseOut={e => { e.target.style.background = 'transparent'; e.target.style.borderColor = 'rgba(239, 68, 68, 0.3)'; }}
                                                >
                                                    CANCEL REQUEST
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyServicesPage;
