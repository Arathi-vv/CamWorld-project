import React, { useEffect, useState } from 'react';
import { Mail, Trash2 } from 'lucide-react';
import * as api from '../../api';

const statusOptions = ['New', 'In Progress', 'Resolved'];

const typeColors = {
    Complaint: '#ef4444',
    Suggestion: '#3b82f6',
    Query: '#f59e0b',
    Appreciation: '#10b981'
};

const AdminFeedbackPage = () => {
    const [feedbackList, setFeedbackList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [busyAction, setBusyAction] = useState({});

    const fetchFeedback = async () => {
        try {
            setLoading(true);
            setError('');
            const { data } = await api.fetchAdminFeedback();
            setFeedbackList(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load feedback entries');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFeedback();
    }, []);

    const withBusy = async (key, action) => {
        setBusyAction((prev) => ({ ...prev, [key]: true }));
        try {
            await action();
        } finally {
            setBusyAction((prev) => ({ ...prev, [key]: false }));
        }
    };

    const handleStatusUpdate = (item, nextStatus) =>
        withBusy(`${item._id}-status`, async () => {
            const { data } = await api.updateAdminFeedback(item._id, { status: nextStatus });
            setFeedbackList((prev) => prev.map((entry) => (entry._id === item._id ? data : entry)));
        });

    const handleReply = (item) =>
        withBusy(`${item._id}-reply`, async () => {
            const reply = window.prompt('Enter reply for customer:', item.adminReply || '');
            if (reply === null) return;

            const payload = {
                adminReply: reply.trim(),
                status: item.status === 'Resolved' ? 'Resolved' : 'In Progress'
            };
            const { data } = await api.updateAdminFeedback(item._id, payload);
            setFeedbackList((prev) => prev.map((entry) => (entry._id === item._id ? data : entry)));
        });

    const handleDelete = (item) =>
        withBusy(`${item._id}-delete`, async () => {
            if (!window.confirm('Delete this feedback entry?')) return;
            await api.deleteAdminFeedback(item._id);
            setFeedbackList((prev) => prev.filter((entry) => entry._id !== item._id));
        });

    if (loading) return <div style={{ color: '#9ca3af' }}>Loading feedback...</div>;
    if (error) return <div style={{ color: '#ef4444' }}>{error}</div>;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Feedback Management</h1>
                <span style={{ color: '#9ca3af', fontSize: '0.9rem' }}>
                    Total feedback: <strong style={{ color: '#fff' }}>{feedbackList.length}</strong>
                </span>
            </div>

            <div style={{ display: 'grid', gap: '1rem' }}>
                {feedbackList.length === 0 && (
                    <div style={{ padding: '2rem', textAlign: 'center', background: '#111315', border: '1px solid #2d3035', borderRadius: '12px', color: '#9ca3af' }}>
                        No feedback entries found.
                    </div>
                )}

                {feedbackList.map((item) => (
                    <div key={item._id} style={{ background: '#111315', border: '1px solid #2d3035', borderRadius: '12px', padding: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.7rem' }}>
                            <div>
                                <div style={{ fontWeight: '700' }}>{item.name}</div>
                                <div style={{ color: '#9ca3af', fontSize: '0.8rem' }}>{item.email}</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <span
                                    style={{
                                        fontSize: '0.72rem',
                                        textTransform: 'uppercase',
                                        fontWeight: '700',
                                        color: typeColors[item.feedbackType] || '#9ca3af',
                                        border: `1px solid ${typeColors[item.feedbackType] || '#6b7280'}`,
                                        borderRadius: '14px',
                                        padding: '3px 9px'
                                    }}
                                >
                                    {item.feedbackType}
                                </span>
                                <select
                                    value={item.status}
                                    onChange={(e) => handleStatusUpdate(item, e.target.value)}
                                    disabled={busyAction[`${item._id}-status`]}
                                    style={{
                                        background: 'transparent',
                                        color: '#fff',
                                        border: '1px solid #374151',
                                        borderRadius: '8px',
                                        padding: '6px 10px'
                                    }}
                                >
                                    {statusOptions.map((status) => (
                                        <option key={status} value={status} style={{ background: '#111315' }}>
                                            {status}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <p style={{ margin: 0, color: '#d1d5db', lineHeight: 1.7 }}>{item.message}</p>

                        {item.adminReply && (
                            <div
                                style={{
                                    marginTop: '0.8rem',
                                    padding: '0.7rem',
                                    borderRadius: '8px',
                                    background: 'rgba(59,130,246,0.08)',
                                    border: '1px solid rgba(59,130,246,0.3)'
                                }}
                            >
                                <strong style={{ color: '#93c5fd', fontSize: '0.8rem' }}>Admin reply:</strong>
                                <p style={{ margin: '0.3rem 0 0', color: '#dbeafe' }}>{item.adminReply}</p>
                            </div>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.9rem', gap: '0.8rem', flexWrap: 'wrap' }}>
                            <span style={{ color: '#6b7280', fontSize: '0.76rem' }}>
                                Submitted: {new Date(item.createdAt).toLocaleString()}
                            </span>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                    onClick={() => handleReply(item)}
                                    disabled={busyAction[`${item._id}-reply`]}
                                    style={buttonStyle('#3b82f6')}
                                >
                                    <Mail size={14} /> Reply
                                </button>
                                <button
                                    onClick={() => handleDelete(item)}
                                    disabled={busyAction[`${item._id}-delete`]}
                                    style={buttonStyle('#ef4444')}
                                >
                                    <Trash2 size={14} /> Delete
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const buttonStyle = (color) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: 'transparent',
    border: `1px solid ${color}`,
    color,
    borderRadius: '8px',
    padding: '6px 10px',
    cursor: 'pointer',
    fontSize: '0.8rem',
    fontWeight: '700'
});

export default AdminFeedbackPage;
