import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import * as api from '../api';

const MyRefundsPage = () => {
    const [refunds, setRefunds] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRefunds = async () => {
            try {
                const { data } = await api.fetchMyRefunds();
                setRefunds(data);
            } catch (error) {
                console.error('Error fetching refunds:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchRefunds();
    }, []);

    const getStatusStyle = (status) => {
        switch (status) {
            case 'pending':
                return { color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.1)', border: '#fbbf24' };
            case 'approved':
                return { color: '#22c55e', bg: 'rgba(34, 197, 94, 0.12)', border: '#22c55e' };
            case 'pickup':
                return { color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', border: '#10b981' };
            case 'completed':
                return { color: '#00f3ff', bg: 'rgba(0, 243, 255, 0.1)', border: '#00f3ff' };
            case 'rejected':
                return { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)', border: '#ef4444' };
            default:
                return { color: '#9ca3af', bg: 'rgba(156, 163, 175, 0.1)', border: '#9ca3af' };
        }
    };

    if (loading) {
        return <div className="container" style={{ paddingTop: '100px' }}>Loading...</div>;
    }

    return (
        <div className="container" style={{ paddingTop: '100px', paddingBottom: '4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>My <span className="gradient-text">Returns & Refunds</span></h1>
                <Link to="/my-orders" className="btn-secondary" style={{ textDecoration: 'none' }}>Back to Orders</Link>
            </div>

            {refunds.length === 0 ? (
                <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', borderRadius: '12px' }}>
                    <h3 style={{ marginTop: 0 }}>No Return & Refund Requests Found</h3>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>You have not requested any returns or refunds yet.</p>
                    <Link to="/my-orders" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-block' }}>
                        View My Orders
                    </Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '1.25rem' }}>
                    {refunds.map((refund) => {
                        const style = getStatusStyle(refund.status);

                        return (
                            <div
                                key={refund._id}
                                className="glass-panel"
                                style={{ padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '4px' }}>
                                            Order ID: #{refund.order?._id || 'N/A'}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '4px' }}>
                                            Return ID: {refund.returnId || `RET-${refund._id.slice(-6)}`}
                                        </div>
                                        <h3 style={{ margin: 0, fontSize: '1.2rem' }}>
                                            {refund.type === 'replacement' ? 'Replacement' : 'Return & Refund'} Request
                                        </h3>
                                    </div>

                                    <span
                                        style={{
                                            padding: '6px 16px',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            fontWeight: '700',
                                            background: style.bg,
                                            color: style.color,
                                            border: `1px solid ${style.border}`
                                        }}
                                    >
                                        {refund.status.toUpperCase()}
                                    </span>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.25rem', padding: '1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '10px' }}>
                                    <div>
                                        <label style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: '700', display: 'block', marginBottom: '8px' }}>
                                            Request Details
                                        </label>
                                        <p style={{ margin: '0 0 6px 0', fontSize: '0.95rem' }}>
                                            <strong>Amount:</strong>{' '}
                                            <span style={{ color: 'var(--primary)', fontWeight: '700' }}>
                                                INR {refund.refundAmount.toLocaleString('en-IN')}
                                            </span>
                                        </p>
                                        <p style={{ margin: '0 0 6px 0', fontSize: '0.9rem' }}>
                                            <strong>Reason:</strong> {refund.reason}
                                        </p>
                                        <p style={{ margin: 0, fontSize: '0.82rem', color: '#9ca3af' }}>
                                            Requested on {new Date(refund.requestDate || refund.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>

                                    {refund.status === 'rejected' ? (
                                        <div style={{ color: '#ef4444' }}>
                                            <label style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: '700', display: 'block', marginBottom: '8px' }}>
                                                Rejection Details
                                            </label>
                                            <p style={{ margin: 0, fontSize: '0.9rem' }}>{refund.rejectionReason || 'No reason provided.'}</p>
                                        </div>
                                    ) : (
                                        <div>
                                            <label style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: '700', display: 'block', marginBottom: '8px' }}>
                                                Status Details
                                            </label>
                                            <p style={{ margin: '0 0 6px 0', fontSize: '0.9rem' }}>
                                                <strong>Return & Refund Status:</strong> {(refund.refundStatus || 'pending').toUpperCase()}
                                            </p>
                                            <p style={{ margin: '0 0 6px 0', fontSize: '0.9rem' }}>
                                                <strong>Pickup Status:</strong> {refund.pickupStatus || 'Not scheduled'}
                                            </p>
                                            <p style={{ margin: 0, fontSize: '0.82rem', color: '#9ca3af' }}>
                                                Last updated {new Date(refund.updatedAt || refund.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                                    <Link to={`/order/${refund.order?._id}`} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.8rem', textDecoration: 'none' }}>
                                        View Order
                                    </Link>
                                    {refund.status === 'completed' && (
                                        <button className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
                                            Download Receipt
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <div className="glass-panel" style={{ marginTop: '2rem', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
                    <Clock size={20} color="var(--primary)" /> Return & Refund FAQ
                </h3>
                <div style={{ display: 'grid', gap: '1rem' }}>
                    <div>
                        <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>How long does a return/refund take?</h4>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-dim)' }}>
                            Once approved, returns and refunds are typically processed within 3-7 working days. Final settlement time depends on your payment provider.
                        </p>
                    </div>
                    <div>
                        <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>Where will I receive my return/refund amount?</h4>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-dim)' }}>
                            Refunds are usually credited to the original payment method. If that is not possible, support will contact you.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyRefundsPage;

