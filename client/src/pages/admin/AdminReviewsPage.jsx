import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, XCircle, Trash2 } from 'lucide-react';
import * as api from '../../api';

const statusColors = {
    approved: { color: '#10b981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.4)' },
    pending: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.4)' },
    rejected: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.4)' }
};

const AdminReviewsPage = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionLoading, setActionLoading] = useState({});

    const fetchAllReviews = async () => {
        try {
            setLoading(true);
            setError('');
            const { data } = await api.fetchAdminReviews();
            setReviews(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch reviews');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllReviews();
    }, []);

    const stats = useMemo(() => {
        const totals = { total: reviews.length, approved: 0, pending: 0, rejected: 0 };
        reviews.forEach((review) => {
            const status = review.status || 'approved';
            if (status === 'approved') totals.approved += 1;
            if (status === 'pending') totals.pending += 1;
            if (status === 'rejected') totals.rejected += 1;
        });
        return totals;
    }, [reviews]);

    const withActionState = async (key, action) => {
        setActionLoading((prev) => ({ ...prev, [key]: true }));
        try {
            await action();
        } finally {
            setActionLoading((prev) => ({ ...prev, [key]: false }));
        }
    };

    const handleStatusUpdate = (review, status) =>
        withActionState(`${review._id}-${status}`, async () => {
            const adminComment =
                status === 'rejected'
                    ? window.prompt('Optional rejection note for customer:', review.adminComment || '') || ''
                    : '';

            const productId = typeof review.productId === 'object' ? review.productId._id : review.productId;
            const { data } = await api.updateAdminReviewStatus(productId, review._id, {
                status,
                adminComment
            });

            setReviews((prev) =>
                prev.map((entry) =>
                    entry._id === review._id
                        ? {
                              ...entry,
                              status: data.status,
                              adminComment: data.adminComment || ''
                          }
                        : entry
                )
            );
        });

    const handleDelete = (review) =>
        withActionState(`${review._id}-delete`, async () => {
            const confirmDelete = window.confirm('Delete this review permanently?');
            if (!confirmDelete) return;

            const productId = typeof review.productId === 'object' ? review.productId._id : review.productId;
            await api.deleteAdminReview(productId, review._id);
            setReviews((prev) => prev.filter((entry) => entry._id !== review._id));
        });

    if (loading) return <div style={{ color: '#9ca3af' }}>Loading reviews...</div>;
    if (error) return <div style={{ color: '#ef4444' }}>{error}</div>;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.8rem' }}>
                <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Review Management</h1>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <StatBadge label="Total" value={stats.total} />
                    <StatBadge label="Approved" value={stats.approved} color="#10b981" />
                    <StatBadge label="Pending" value={stats.pending} color="#f59e0b" />
                    <StatBadge label="Rejected" value={stats.rejected} color="#ef4444" />
                </div>
            </div>

            <div className="table-responsive" style={{ background: '#111315', borderRadius: '12px', border: '1px solid #2d3035' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: '#1a1d21', borderBottom: '1px solid #2d3035' }}>
                            <tr>
                                <th style={thStyle}>Product</th>
                                <th style={thStyle}>Customer</th>
                                <th style={thStyle}>Rating</th>
                                <th style={thStyle}>Review</th>
                                <th style={thStyle}>Status</th>
                                <th style={thStyle}>Date</th>
                                <th style={{ ...thStyle, textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reviews.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af' }}>
                                        No reviews found
                                    </td>
                                </tr>
                            ) : (
                                reviews.map((review) => {
                                    const normalizedStatus = review.status || 'approved';
                                    const statusStyle = statusColors[normalizedStatus];
                                    const deleting = actionLoading[`${review._id}-delete`];
                                    const rating = Number(review.rating);
                                    const hasRating = Number.isFinite(rating) && rating >= 1 && rating <= 5;
                                    const starCount = hasRating ? Math.round(rating) : 0;

                                    return (
                                        <tr key={review._id} style={{ borderBottom: '1px solid #2d3035' }}>
                                            <td style={tdStyle}>
                                                <div style={{ fontWeight: '600' }}>{review.productId?.name || review.productName || 'Unknown Product'}</div>
                                                <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                                                    ID: {String(review.productId?._id || review.productId).slice(-8)}
                                                </div>
                                            </td>
                                            <td style={tdStyle}>
                                                <div style={{ fontWeight: '500' }}>{review.user?.name || review.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                                                    User: {String(review.user?._id || review.user).slice(0, 8)}...
                                                </div>
                                            </td>
                                            <td style={tdStyle}>
                                                {hasRating ? (
                                                    <div style={{ color: '#fbbf24' }}>
                                                        {'★'.repeat(starCount)}
                                                        {'☆'.repeat(5 - starCount)}
                                                    </div>
                                                ) : (
                                                    <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>No rating</span>
                                                )}
                                            </td>
                                            <td style={{ ...tdStyle, maxWidth: '280px' }}>
                                                <p
                                                    style={{
                                                        margin: 0,
                                                        color: '#e5e7eb',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        display: '-webkit-box',
                                                        WebkitLineClamp: 2,
                                                        WebkitBoxOrient: 'vertical'
                                                    }}
                                                >
                                                    {review.comment}
                                                </p>
                                                {review.adminComment && normalizedStatus === 'rejected' && (
                                                    <p style={{ margin: '6px 0 0', color: '#fca5a5', fontSize: '0.75rem' }}>
                                                        Note: {review.adminComment}
                                                    </p>
                                                )}
                                            </td>
                                            <td style={tdStyle}>
                                                <span
                                                    style={{
                                                        display: 'inline-block',
                                                        padding: '4px 10px',
                                                        borderRadius: '16px',
                                                        fontSize: '0.72rem',
                                                        textTransform: 'uppercase',
                                                        fontWeight: '700',
                                                        color: statusStyle.color,
                                                        border: `1px solid ${statusStyle.border}`,
                                                        background: statusStyle.bg
                                                    }}
                                                >
                                                    {normalizedStatus}
                                                </span>
                                            </td>
                                            <td style={tdStyle}>{new Date(review.createdAt).toLocaleDateString()}</td>
                                            <td style={{ ...tdStyle, textAlign: 'center' }}>
                                                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                                                    <button
                                                        onClick={() => handleStatusUpdate(review, 'approved')}
                                                        disabled={actionLoading[`${review._id}-approved`]}
                                                        title="Approve"
                                                        style={actionBtnStyle('#10b981')}
                                                    >
                                                        <CheckCircle2 size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusUpdate(review, 'rejected')}
                                                        disabled={actionLoading[`${review._id}-rejected`]}
                                                        title="Reject"
                                                        style={actionBtnStyle('#f59e0b')}
                                                    >
                                                        <XCircle size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(review)}
                                                        disabled={deleting}
                                                        title="Delete"
                                                        style={actionBtnStyle('#ef4444')}
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const thStyle = {
    padding: '1rem',
    textAlign: 'left',
    color: '#9ca3af',
    fontWeight: '600',
    fontSize: '0.8rem',
    textTransform: 'uppercase'
};

const tdStyle = {
    padding: '1rem',
    fontSize: '0.88rem'
};

const actionBtnStyle = (color) => ({
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    border: `1px solid ${color}`,
    color,
    background: 'transparent',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
});

const StatBadge = ({ label, value, color = '#00f3ff' }) => (
    <div
        style={{
            padding: '6px 12px',
            border: `1px solid ${color}`,
            borderRadius: '8px',
            background: 'rgba(255,255,255,0.03)',
            fontSize: '0.8rem',
            color
        }}
    >
        {label}: <strong>{value}</strong>
    </div>
);

export default AdminReviewsPage;
