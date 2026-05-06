import React, { useState, useEffect } from 'react';
import { IndianRupee, ShoppingCart, CheckCircle, Clock, FileText, Download } from 'lucide-react';

const AdminPaymentPage = () => {
    const [payments, setPayments] = useState([]);
    const [stats, setStats] = useState({ revenue: 0, orders: 0, paidOrders: 0, pendingOrders: 0 });
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState({ from: '', to: '' });
    const [genLoading, setGenLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchInitialData();
    }, []);

    const getAuthHeaders = () => {
        const user = JSON.parse(localStorage.getItem('userInfo') || '{}');
        if (!user?.token) throw new Error('Admin login required');
        return { Authorization: `Bearer ${user.token}` };
    };

    const parseErrorResponse = async (res, fallback) => {
        try {
            const data = await res.json();
            return data?.message || fallback;
        } catch {
            return fallback;
        }
    };

    const fetchInitialData = async () => {
        setLoading(true);
        setError('');

        try {
            const [payRes, statsRes] = await Promise.all([
                fetch('/api/admin/payments', { headers: getAuthHeaders() }),
                fetch('/api/admin/reports', { headers: getAuthHeaders() })
            ]);

            if (!payRes.ok) {
                throw new Error(await parseErrorResponse(payRes, 'Failed to load payments'));
            }
            if (!statsRes.ok) {
                throw new Error(await parseErrorResponse(statsRes, 'Failed to load report summary'));
            }

            const paymentData = await payRes.json();
            const reportData = await statsRes.json();

            setPayments(Array.isArray(paymentData) ? paymentData : []);
            setStats(reportData?.stats || { revenue: 0, orders: 0, paidOrders: 0, pendingOrders: 0 });
        } catch (err) {
            console.error(err);
            setError(err.message || 'Failed to load payment data');
        } finally {
            setLoading(false);
        }
    };

    const handleGenerate = async () => {
        if (!dateRange.from || !dateRange.to) {
            alert('Please select both From and To dates');
            return;
        }
        if (dateRange.from > dateRange.to) {
            alert('From Date cannot be later than To Date');
            return;
        }

        setGenLoading(true);
        setError('');

        try {
            const query = `from=${encodeURIComponent(dateRange.from)}&to=${encodeURIComponent(dateRange.to)}`;
            const res = await fetch(`/api/admin/payments?${query}`, { headers: getAuthHeaders() });
            if (!res.ok) {
                throw new Error(await parseErrorResponse(res, 'Failed to generate statement'));
            }
            const filtered = await res.json();
            setPayments(Array.isArray(filtered) ? filtered : []);
        } catch (err) {
            console.error(err);
            setError(err.message || 'Failed to generate date-wise statement');
        } finally {
            setGenLoading(false);
        }
    };

    const downloadCSV = () => {
        if (payments.length === 0) return;

        const headers = ['Payment ID', 'Order ID', 'Customer Name', 'Customer ID', 'Amount Paid', 'Method', 'Status', 'Refund Status', 'Refund Amount', 'Date'];
        const rows = payments.map((payment) => [
            payment.paymentResult?.id || 'N/A',
            payment._id || 'N/A',
            payment.user?.name || 'Guest',
            payment.user?._id || 'N/A',
            Number(payment.amount || 0),
            payment.method || 'N/A',
            payment.status === 'succeeded' ? 'Success' : (payment.status === 'failed' ? 'Failed' : 'Pending'),
            payment.refund?.status || 'Not Requested',
            Number(payment.refund?.refundAmount || 0),
            payment.createdAt ? new Date(payment.createdAt).toLocaleString() : 'N/A'
        ]);

        const csvContent =
            'data:text/csv;charset=utf-8,' +
            headers.join(',') +
            '\n' +
            rows.map((row) => row.join(',')).join('\n');

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `sales_report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filteredPayments = payments.filter((payment) => {
        const search = searchTerm.toLowerCase();
        const matchesSearch =
            String(payment.paymentResult?.id || '').toLowerCase().includes(search) ||
            String(payment._id || '').toLowerCase().includes(search) ||
            String(payment.user?.name || '').toLowerCase().includes(search);

        const paymentStatus = payment.status === 'succeeded' ? 'Success' : (payment.status === 'failed' ? 'Failed' : 'Pending');
        const matchesStatus = statusFilter === 'All' || paymentStatus === statusFilter;

        return matchesSearch && matchesStatus;
    });

    if (loading) return <div style={{ color: '#fff', padding: '2rem' }}>Loading payment insights...</div>;

    const summaryCards = [
        { label: 'Total Revenue', value: Number(stats.revenue || 0), icon: <IndianRupee size={20} />, color: '#10b981', prefix: 'Rs. ' },
        { label: 'Total Orders', value: Number(stats.orders || 0), icon: <ShoppingCart size={20} />, color: '#3b82f6' },
        { label: 'Successful Payments', value: Number(stats.paidOrders || 0), icon: <CheckCircle size={20} />, color: '#10b981' },
        { label: 'Pending Payments', value: Number(stats.pendingOrders || 0), icon: <Clock size={20} />, color: '#fbbf24' }
    ];

    return (
        <div style={{ color: 'var(--text-main)', minHeight: '100%' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: '700', margin: 0 }}>Payments</h1>
                <p style={{ color: '#9ca3af', marginTop: '0.5rem' }}>Full visibility into revenue and transaction lifecycle.</p>
            </div>

            {error && (
                <div style={{ marginBottom: '1.2rem', padding: '0.9rem 1rem', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.08)', color: '#fca5a5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                    <span>{error}</span>
                    <button
                        onClick={fetchInitialData}
                        style={{ background: 'transparent', border: '1px solid rgba(252, 165, 165, 0.5)', color: '#fca5a5', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer' }}
                    >
                        Retry
                    </button>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                {summaryCards.map((card, index) => (
                    <div key={index} style={cardStyle}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <h3 style={cardLabelStyle}>{card.label}</h3>
                                <p style={cardValueStyle}>{card.prefix || ''}{card.value.toLocaleString('en-IN')}</p>
                            </div>
                            <div style={{ ...iconBoxStyle, color: card.color }}>{card.icon}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--glass-border)', marginBottom: '2rem', background: '#111315' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                    <FileText size={18} color="var(--primary)" />
                    <h2 style={{ fontSize: '1.1rem', fontWeight: '700', margin: 0 }}>Date-wise Sales Statement</h2>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: '1rem' }}>
                    <div style={{ flex: 1, minWidth: '150px' }}>
                        <label style={inputLabelStyle}>From Date</label>
                        <input
                            type="date"
                            style={inputStyle}
                            value={dateRange.from}
                            onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
                        />
                    </div>
                    <div style={{ flex: 1, minWidth: '150px' }}>
                        <label style={inputLabelStyle}>To Date</label>
                        <input
                            type="date"
                            style={inputStyle}
                            value={dateRange.to}
                            onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
                        />
                    </div>
                    <button onClick={handleGenerate} disabled={genLoading} style={btnStyle}>
                        {genLoading ? 'Processing...' : 'Generate Statement'}
                    </button>
                    <button
                        onClick={downloadCSV}
                        style={{ ...btnStyle, background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                        <Download size={16} /> Download CSV
                    </button>
                </div>
            </div>

            <div className="glass-panel" style={{ borderRadius: '16px', border: '1px solid var(--glass-border)', background: '#111315', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: '700', margin: 0 }}>Payment Transactions</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                        <select
                            style={{ ...inputStyle, width: '150px' }}
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Success">Success</option>
                            <option value="Pending">Pending</option>
                            <option value="Failed">Failed</option>
                        </select>
                        <input
                            type="text"
                            placeholder="Search Customer / IDs..."
                            style={{ ...inputStyle, width: '250px' }}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>{filteredPayments.length} Result(s)</span>
                    </div>
                </div>
                <div className="table-responsive" style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '1000px' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.03)' }}>
                                <th style={thStyle}>Payment ID</th>
                                <th style={thStyle}>Order ID</th>
                                <th style={thStyle}>Customer</th>
                                <th style={thStyle}>Amount</th>
                                <th style={thStyle}>Method</th>
                                <th style={thStyle}>Status</th>
                                <th style={thStyle}>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPayments.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-dim)' }}>No transactions found for the selected filters.</td>
                                </tr>
                            ) : (
                                filteredPayments.map((payment) => (
                                    <tr key={payment._id || `${payment.paymentResult?.id || 'payment'}-${payment.createdAt || ''}`} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }} className="table-row-hover">
                                        <td style={tdStyle}>
                                            <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 'bold' }}>
                                                {payment.paymentResult?.id || 'N/A'}
                                            </span>
                                        </td>
                                        <td style={tdStyle}>
                                            <span style={{ fontWeight: '600', fontSize: '0.85rem' }}>#{String(payment._id || 'N/A').slice(-8).toUpperCase()}</span>
                                        </td>
                                        <td style={tdStyle}>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <span style={{ fontWeight: '600', color: '#fff' }}>{payment.user?.name || 'Guest'}</span>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{payment.user?.email || 'No Email'}</span>
                                            </div>
                                        </td>
                                        <td style={tdStyle}>
                                            <div style={{ fontSize: '1rem', fontWeight: '800', color: '#fff' }}>
                                                Rs. {Number(payment.amount || 0).toLocaleString('en-IN')}
                                            </div>
                                            {Number(payment.orderId?.discountPrice || 0) > 0 && (
                                                <span style={{ fontSize: '0.7rem', color: '#10b981' }}>-Rs. {Number(payment.orderId.discountPrice).toLocaleString('en-IN')} Discount</span>
                                            )}
                                        </td>
                                        <td style={tdStyle}>
                                            <span style={{ textTransform: 'uppercase', fontSize: '0.8rem', fontWeight: 'bold' }}>{payment.method || 'N/A'}</span>
                                        </td>
                                        <td style={tdStyle}>
                                            <span style={payment.status === 'succeeded' ? statusBadgeStyle : (payment.status === 'failed' ? cancelledBadgeStyle : pendingBadgeStyle)}>
                                                {payment.status === 'succeeded' ? 'Success' : (payment.status === 'failed' ? 'Failed' : 'Pending')}
                                            </span>
                                        </td>
                                        <td style={{ ...tdStyle, fontSize: '0.85rem' }}>
                                            <div>{payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : 'N/A'}</div>
                                            <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>{payment.createdAt ? new Date(payment.createdAt).toLocaleTimeString() : ''}</div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const cardStyle = {
    background: '#111315',
    padding: '1.5rem',
    borderRadius: '16px',
    border: '1px solid #2d3035',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
};

const cardLabelStyle = {
    margin: 0,
    fontSize: '0.8rem',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    fontWeight: '600'
};

const cardValueStyle = {
    margin: '0.5rem 0 0 0',
    fontSize: '1.5rem',
    fontWeight: '800',
    color: '#fff'
};

const iconBoxStyle = {
    padding: '10px',
    borderRadius: '12px',
    background: 'rgba(255,255,255,0.03)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
};

const inputLabelStyle = {
    display: 'block',
    fontSize: '0.75rem',
    color: '#9ca3af',
    fontWeight: '600',
    marginBottom: '0.5rem'
};

const inputStyle = {
    width: '100%',
    padding: '10px 15px',
    background: 'rgba(0,0,0,0.3)',
    border: '1px solid #2d3035',
    borderRadius: '10px',
    fontSize: '0.9rem',
    color: '#fff',
    outline: 'none',
    boxSizing: 'border-box'
};

const btnStyle = {
    background: 'var(--primary)',
    color: '#000',
    border: 'none',
    padding: '12px 20px',
    borderRadius: '10px',
    fontWeight: '700',
    fontSize: '0.9rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    height: '42px'
};

const thStyle = {
    padding: '1.2rem 1.5rem',
    fontSize: '0.75rem',
    color: '#9ca3af',
    textTransform: 'uppercase',
    fontWeight: '700'
};

const tdStyle = {
    padding: '1.2rem 1.5rem',
    fontSize: '0.9rem',
    color: '#e0e0e0'
};

const statusBadgeStyle = {
    background: 'rgba(16, 185, 129, 0.1)',
    color: '#10b981',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    padding: '4px 10px',
    borderRadius: '50px',
    fontSize: '0.7rem',
    fontWeight: '700',
    textTransform: 'uppercase'
};

const pendingBadgeStyle = {
    background: 'rgba(251, 191, 36, 0.1)',
    color: '#fbbf24',
    border: '1px solid rgba(251, 191, 36, 0.2)',
    padding: '4px 10px',
    borderRadius: '50px',
    fontSize: '0.7rem',
    fontWeight: '700',
    textTransform: 'uppercase'
};

const cancelledBadgeStyle = {
    background: 'rgba(239, 68, 68, 0.1)',
    color: '#ef4444',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    padding: '4px 10px',
    borderRadius: '50px',
    fontSize: '0.7rem',
    fontWeight: '700',
    textTransform: 'uppercase'
};

export default AdminPaymentPage;
