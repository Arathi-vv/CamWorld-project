import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, RefreshCw, Search, Send } from 'lucide-react';
import * as api from '../../api';

const PAGE_SIZE = 12;

const AdminNotificationPage = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [resendingId, setResendingId] = useState('');
    const [page, setPage] = useState(1);
    const [lastSyncedAt, setLastSyncedAt] = useState(null);

    const fetchNotifications = async () => {
        setLoading(true);
        setError('');
        try {
            const params = {};
            if (statusFilter !== 'all') params.status = statusFilter;
            if (typeFilter !== 'all') params.type = typeFilter;
            if (searchTerm.trim()) params.search = searchTerm.trim();

            const { data } = await api.fetchAdminNotifications(params);
            const list = Array.isArray(data?.notifications) ? data.notifications : [];
            setNotifications(list);
            setLastSyncedAt(new Date());
            setPage(1);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to load notification history');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchNotifications();
        }, 250);
        return () => clearTimeout(timer);
    }, [statusFilter, typeFilter, searchTerm]);

    const stats = useMemo(() => ({
        total: notifications.length,
        sent: notifications.filter((n) => n.status === 'sent').length,
        pending: notifications.filter((n) => n.status === 'pending').length,
        failed: notifications.filter((n) => n.status === 'failed').length
    }), [notifications]);

    const totalPages = Math.max(1, Math.ceil(notifications.length / PAGE_SIZE));
    const paginatedNotifications = useMemo(() => {
        const start = (page - 1) * PAGE_SIZE;
        return notifications.slice(start, start + PAGE_SIZE);
    }, [notifications, page]);

    const handleResend = async (id) => {
        setResendingId(id);
        setError('');
        try {
            await api.resendAdminNotification(id);
            await fetchNotifications();
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to resend notification');
        } finally {
            setResendingId('');
        }
    };

    const clearFilters = () => {
        setSearchTerm('');
        setStatusFilter('all');
        setTypeFilter('all');
    };

    const statusFilterStyle = getStatusFilterStyle(statusFilter);
    const typeFilterStyle = getTypeFilterStyle(typeFilter);

    return (
        <div style={{ color: '#fff' }}>
            <div style={{ marginBottom: '1.3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.9rem' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '1.8rem' }}>Notification Center</h1>
                    <p style={{ margin: '0.4rem 0 0 0', color: '#9ca3af' }}>
                        Monitor delivery status and quickly resend failed alerts.
                    </p>
                </div>
                <div style={{ color: '#9ca3af', fontSize: '0.8rem', background: 'rgba(255,255,255,0.03)', border: '1px solid #2d3035', borderRadius: '8px', padding: '8px 10px' }}>
                    Last synced: {lastSyncedAt ? lastSyncedAt.toLocaleTimeString() : 'N/A'}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.8rem', marginBottom: '1rem' }}>
                <SummaryCard label="Total" value={stats.total} color="#00f3ff" />
                <SummaryCard label="Sent" value={stats.sent} color="#10b981" />
                <SummaryCard label="Pending" value={stats.pending} color="#f59e0b" />
                <SummaryCard label="Failed" value={stats.failed} color="#ef4444" />
            </div>

            <div style={{ background: '#111315', border: '1px solid #2d3035', borderRadius: '12px', padding: '1rem', marginBottom: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 1fr) repeat(3, minmax(130px, 180px))', gap: '0.7rem' }}>
                    <div style={inputWrapStyle}>
                        <Search size={16} color="#9ca3af" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search title, message, email..."
                            style={inputStyle}
                        />
                    </div>
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ ...selectStyle, ...statusFilterStyle }}>
                        <option value="all">All Status</option>
                        <option value="sent">Sent</option>
                        <option value="pending">Pending</option>
                        <option value="failed">Failed</option>
                    </select>
                    <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ ...selectStyle, ...typeFilterStyle }}>
                        <option value="all">All Types</option>
                        <option value="order">Order</option>
                        <option value="payment">Payment</option>
                        <option value="refund">Refund</option>
                        <option value="service">Service</option>
                        <option value="offer">Offer</option>
                        <option value="account">Account</option>
                        <option value="coupon">Coupon</option>
                        <option value="system">System</option>
                        <option value="user">User</option>
                    </select>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={fetchNotifications} style={refreshBtnStyle}>
                            <RefreshCw size={14} /> Refresh
                        </button>
                        <button onClick={clearFilters} style={resetBtnStyle}>Reset</button>
                    </div>
                </div>
            </div>

            {error && (
                <div style={{ marginBottom: '1rem', padding: '0.9rem 1rem', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.08)', color: '#fca5a5', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}

            <div className="table-responsive" style={{ background: '#111315', border: '1px solid #2d3035', borderRadius: '12px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1050px' }}>
                    <thead>
                        <tr style={{ background: '#1a1d21', textAlign: 'left', borderBottom: '1px solid #2d3035' }}>
                            <th style={thStyle}>ID</th>
                            <th style={thStyle}>User</th>
                            <th style={thStyle}>Content</th>
                            <th style={thStyle}>Type</th>
                            <th style={thStyle}>Status</th>
                            <th style={thStyle}>Created</th>
                            <th style={thStyle}>Sent</th>
                            <th style={thStyle}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="8" style={{ padding: '2.4rem', textAlign: 'center', color: '#9ca3af' }}>
                                    Loading notifications...
                                </td>
                            </tr>
                        ) : paginatedNotifications.length === 0 ? (
                            <tr>
                                <td colSpan="8" style={{ padding: '2.4rem', textAlign: 'center', color: '#9ca3af' }}>
                                    No notification records found.
                                </td>
                            </tr>
                        ) : (
                            paginatedNotifications.map((item) => (
                                <tr key={item._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: getStatusRowBg(item.status) }}>
                                    <td style={tdStyle}>
                                        <div style={{ fontSize: '0.82rem', color: '#9ca3af', fontWeight: '600' }}>
                                            {item.notificationId || String(item._id).slice(-8)}
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ fontWeight: '600' }}>{item.user?.name || 'N/A'}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{item.user?.email || item.email || 'N/A'}</div>
                                    </td>
                                    <td style={{ ...tdStyle, maxWidth: '380px' }}>
                                        <div style={{ fontWeight: '600', marginBottom: '4px' }}>{item.title || 'N/A'}</div>
                                        <div style={{ color: '#cbd5e1', fontSize: '0.82rem', lineHeight: 1.4 }}>
                                            {item.message || 'N/A'}
                                        </div>
                                        {item.failureReason && (
                                            <div style={{ marginTop: '6px', color: '#fca5a5', fontSize: '0.75rem' }}>
                                                Failure: {item.failureReason}
                                            </div>
                                        )}
                                    </td>
                                    <td style={tdStyle}>
                                        <span style={typeBadgeStyle(item.type)}>{String(item.type || 'system').toUpperCase()}</span>
                                    </td>
                                    <td style={tdStyle}>
                                        <span style={statusBadgeStyle(item.status)}>{String(item.status || 'pending').toUpperCase()}</span>
                                    </td>
                                    <td style={tdStyle}>
                                        {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'N/A'}
                                    </td>
                                    <td style={tdStyle}>
                                        {item.sentAt ? new Date(item.sentAt).toLocaleString() : 'N/A'}
                                    </td>
                                    <td style={tdStyle}>
                                        <button
                                            onClick={() => handleResend(item._id)}
                                            disabled={resendingId === item._id}
                                            style={{
                                                background: 'transparent',
                                                border: '1px solid #3b82f6',
                                                color: '#93c5fd',
                                                borderRadius: '8px',
                                                padding: '6px 10px',
                                                fontWeight: '600',
                                                cursor: resendingId === item._id ? 'not-allowed' : 'pointer',
                                                opacity: resendingId === item._id ? 0.7 : 1,
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px'
                                            }}
                                        >
                                            <Send size={14} />
                                            {resendingId === item._id ? 'Resending...' : 'Resend'}
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {!loading && notifications.length > 0 && (
                <div style={{ marginTop: '0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.8rem' }}>
                    <div style={{ color: '#9ca3af', fontSize: '0.82rem' }}>
                        Showing {(page - 1) * PAGE_SIZE + 1} - {Math.min(page * PAGE_SIZE, notifications.length)} of {notifications.length}
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                            disabled={page === 1}
                            style={paginationBtnStyle(page === 1)}
                        >
                            Previous
                        </button>
                        <div style={{ minWidth: '90px', textAlign: 'center', color: '#d1d5db', fontSize: '0.82rem', paddingTop: '7px' }}>
                            Page {page} / {totalPages}
                        </div>
                        <button
                            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                            disabled={page === totalPages}
                            style={paginationBtnStyle(page === totalPages)}
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const SummaryCard = ({ label, value, color }) => (
    <div style={{ background: '#111315', border: '1px solid #2d3035', borderRadius: '12px', padding: '1rem 1.2rem' }}>
        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#9ca3af', fontWeight: '700', letterSpacing: '0.05em' }}>
            {label}
        </div>
        <div style={{ marginTop: '0.35rem', fontSize: '1.35rem', fontWeight: '800', color }}>
            {value}
        </div>
    </div>
);

const inputWrapStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'rgba(0,0,0,0.25)',
    border: '1px solid #2d3035',
    borderRadius: '10px',
    padding: '0 10px'
};

const inputStyle = {
    width: '100%',
    background: 'transparent',
    border: 'none',
    color: '#fff',
    padding: '10px 0',
    outline: 'none',
    fontSize: '0.9rem'
};

const selectStyle = {
    background: 'rgba(0,0,0,0.25)',
    border: '1px solid #2d3035',
    color: '#fff',
    borderRadius: '10px',
    padding: '10px 12px',
    fontSize: '0.85rem',
    outline: 'none'
};

const refreshBtnStyle = {
    background: 'transparent',
    border: '1px solid #2d3035',
    color: '#9ca3af',
    borderRadius: '10px',
    padding: '10px 12px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px'
};

const resetBtnStyle = {
    background: '#1f2937',
    border: '1px solid #374151',
    color: '#d1d5db',
    borderRadius: '10px',
    padding: '10px 12px',
    cursor: 'pointer',
    fontWeight: '600'
};

const thStyle = {
    padding: '0.9rem 0.8rem',
    color: '#9ca3af',
    fontWeight: '700',
    fontSize: '0.72rem',
    textTransform: 'uppercase',
    letterSpacing: '0.04em'
};

const tdStyle = {
    padding: '0.9rem 0.8rem',
    fontSize: '0.84rem',
    color: '#e5e7eb',
    verticalAlign: 'top'
};

const typeBadgeStyle = (type) => {
    const value = String(type || 'system').toLowerCase();

    if (value === 'order') {
        return { border: '1px solid rgba(59, 130, 246, 0.45)', background: 'rgba(59, 130, 246, 0.12)', color: '#93c5fd', padding: '4px 8px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700' };
    }
    if (value === 'payment') {
        return { border: '1px solid rgba(16, 185, 129, 0.45)', background: 'rgba(16, 185, 129, 0.12)', color: '#6ee7b7', padding: '4px 8px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700' };
    }
    if (value === 'refund') {
        return { border: '1px solid rgba(239, 68, 68, 0.45)', background: 'rgba(239, 68, 68, 0.12)', color: '#fca5a5', padding: '4px 8px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700' };
    }
    if (value === 'service') {
        return { border: '1px solid rgba(245, 158, 11, 0.45)', background: 'rgba(245, 158, 11, 0.12)', color: '#fcd34d', padding: '4px 8px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700' };
    }
    if (value === 'coupon' || value === 'offer') {
        return { border: '1px solid rgba(139, 92, 246, 0.45)', background: 'rgba(139, 92, 246, 0.12)', color: '#c4b5fd', padding: '4px 8px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700' };
    }
    return { border: '1px solid rgba(148, 163, 184, 0.45)', background: 'rgba(148, 163, 184, 0.12)', color: '#cbd5e1', padding: '4px 8px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700' };
};

const statusBadgeStyle = (status) => {
    if (status === 'sent') {
        return {
            border: '1px solid rgba(16, 185, 129, 0.35)',
            background: 'rgba(16, 185, 129, 0.12)',
            color: '#34d399',
            padding: '4px 8px',
            borderRadius: '999px',
            fontSize: '0.7rem',
            fontWeight: '700'
        };
    }
    if (status === 'failed') {
        return {
            border: '1px solid rgba(239, 68, 68, 0.35)',
            background: 'rgba(239, 68, 68, 0.12)',
            color: '#f87171',
            padding: '4px 8px',
            borderRadius: '999px',
            fontSize: '0.7rem',
            fontWeight: '700'
        };
    }
    return {
        border: '1px solid rgba(245, 158, 11, 0.35)',
        background: 'rgba(245, 158, 11, 0.12)',
        color: '#fbbf24',
        padding: '4px 8px',
        borderRadius: '999px',
        fontSize: '0.7rem',
        fontWeight: '700'
    };
};

const getStatusRowBg = (status) => {
    if (status === 'sent') return 'rgba(16, 185, 129, 0.02)';
    if (status === 'failed') return 'rgba(239, 68, 68, 0.03)';
    if (status === 'pending') return 'rgba(245, 158, 11, 0.03)';
    return 'transparent';
};

const getStatusFilterStyle = (status) => {
    if (status === 'sent') return { borderColor: 'rgba(16, 185, 129, 0.55)', color: '#6ee7b7', background: 'rgba(16, 185, 129, 0.08)' };
    if (status === 'failed') return { borderColor: 'rgba(239, 68, 68, 0.55)', color: '#fca5a5', background: 'rgba(239, 68, 68, 0.08)' };
    if (status === 'pending') return { borderColor: 'rgba(245, 158, 11, 0.55)', color: '#fcd34d', background: 'rgba(245, 158, 11, 0.08)' };
    return {};
};

const getTypeFilterStyle = (type) => {
    if (type === 'order') return { borderColor: 'rgba(59, 130, 246, 0.55)', color: '#93c5fd', background: 'rgba(59, 130, 246, 0.08)' };
    if (type === 'payment') return { borderColor: 'rgba(16, 185, 129, 0.55)', color: '#6ee7b7', background: 'rgba(16, 185, 129, 0.08)' };
    if (type === 'refund') return { borderColor: 'rgba(239, 68, 68, 0.55)', color: '#fca5a5', background: 'rgba(239, 68, 68, 0.08)' };
    if (type === 'service') return { borderColor: 'rgba(245, 158, 11, 0.55)', color: '#fcd34d', background: 'rgba(245, 158, 11, 0.08)' };
    if (type === 'coupon' || type === 'offer') return { borderColor: 'rgba(139, 92, 246, 0.55)', color: '#c4b5fd', background: 'rgba(139, 92, 246, 0.08)' };
    return {};
};

const paginationBtnStyle = (disabled) => ({
    background: disabled ? 'rgba(255,255,255,0.04)' : '#1f2937',
    color: disabled ? '#6b7280' : '#e5e7eb',
    border: '1px solid #374151',
    borderRadius: '8px',
    padding: '7px 12px',
    fontSize: '0.82rem',
    cursor: disabled ? 'not-allowed' : 'pointer'
});

export default AdminNotificationPage;
