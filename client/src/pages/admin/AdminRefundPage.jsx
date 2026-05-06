import React, { useState, useEffect } from 'react';
import { RefreshCcw, CheckCircle, XCircle, Info, Settings, PieChart } from 'lucide-react';
import * as api from '../../api';

const AdminRefundPage = () => {
    const [refunds, setRefunds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('requests'); // requests, settings, reports
    const [filterStatus, setFilterStatus] = useState('all');
    const [config, setConfig] = useState({
        refundWindowDays: 7,
        policy: '',
        processingTime: ''
    });
    const [savingConfig, setSavingConfig] = useState(false);

    const filteredRefunds = filterStatus === 'all' 
        ? refunds 
        : refunds.filter(r => r.status === filterStatus);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [refundRes, configRes] = await Promise.all([
                api.fetchRefunds(),
                api.fetchRefundConfig()
            ]);
            setRefunds(refundRes.data);
            setConfig(configRes.data);
        } catch (error) {
            console.error('Error fetching refund data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleUpdateStatus = async (id, status, extraData = {}) => {
        try {
            await api.updateRefund(id, { status, ...extraData });
            alert(`Refund request ${status} successfully`);
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to update refund status');
        }
    };

    const handleSaveConfig = async (e) => {
        e.preventDefault();
        setSavingConfig(true);
        try {
            await api.updateRefundConfig(config);
            alert('Refund settings updated successfully');
        } catch (error) {
            alert('Failed to update settings');
        } finally {
            setSavingConfig(false);
        }
    };

    const stats = {
        total: refunds.length,
        pending: refunds.filter(r => r.status === 'pending').length,
        approved: refunds.filter(r => r.status === 'approved').length,
        pickup: refunds.filter(r => r.status === 'pickup').length,
        rejected: refunds.filter(r => r.status === 'rejected').length,
        completed: refunds.filter(r => r.status === 'completed').length,
        totalAmount: refunds.filter(r => r.status === 'completed').reduce((acc, r) => acc + r.refundAmount, 0)
    };

    return (
        <div style={{ color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ margin: 0, fontSize: '1.8rem' }}>Return <span className="gradient-text">Management</span></h1>
                <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '5px', borderRadius: '10px' }}>
                    <button 
                        onClick={() => setActiveTab('requests')}
                        style={{ 
                            padding: '8px 16px', 
                            borderRadius: '8px', 
                            border: 'none', 
                            background: activeTab === 'requests' ? 'var(--primary)' : 'transparent',
                            color: activeTab === 'requests' ? '#000' : '#fff',
                            cursor: 'pointer',
                            fontWeight: '600'
                        }}
                    >
                        Requests
                    </button>
                    <button 
                        onClick={() => setActiveTab('settings')}
                        style={{ 
                            padding: '8px 16px', 
                            borderRadius: '8px', 
                            border: 'none', 
                            background: activeTab === 'settings' ? 'var(--primary)' : 'transparent',
                            color: activeTab === 'settings' ? '#000' : '#fff',
                            cursor: 'pointer',
                            fontWeight: '600'
                        }}
                    >
                        Settings
                    </button>
                    <button 
                        onClick={() => setActiveTab('reports')}
                        style={{ 
                            padding: '8px 16px', 
                            borderRadius: '8px', 
                            border: 'none', 
                            background: activeTab === 'reports' ? 'var(--primary)' : 'transparent',
                            color: activeTab === 'reports' ? '#000' : '#fff',
                            cursor: 'pointer',
                            fontWeight: '600'
                        }}
                    >
                        Analytics
                    </button>
                </div>
            </div>

            {activeTab === 'requests' && (
                <div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                            <p style={{ margin: 0, color: 'var(--text-dim)', fontSize: '0.9rem' }}>Pending Requests</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', color: '#fbbf24' }}>{stats.pending}</h2>
                        </div>
                        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                            <p style={{ margin: 0, color: 'var(--text-dim)', fontSize: '0.9rem' }}>Approved / Pickup</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', color: '#10b981' }}>{stats.approved + stats.pickup}</h2>
                        </div>
                        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                            <p style={{ margin: 0, color: 'var(--text-dim)', fontSize: '0.9rem' }}>Total Refunded</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', color: 'var(--primary)' }}>₹{stats.totalAmount.toLocaleString('en-IN')}</h2>
                        </div>
                    </div>

                    <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>Filter by Status:</span>
                        <select 
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            style={{ background: '#111', color: '#fff', border: '1px solid #333', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer' }}
                        >
                            <option value="all">All Requests</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="pickup">Product Pickup</option>
                            <option value="rejected">Rejected</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>

                    <div className="glass-panel" style={{ borderRadius: '12px', overflow: 'hidden' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: 'rgba(255,255,255,0.03)', textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                    <th style={{ padding: '1.2rem' }}>Return ID</th>
                                    <th style={{ padding: '1.2rem' }}>Order ID</th>
                                    <th style={{ padding: '1.2rem' }}>Customer</th>
                                    <th style={{ padding: '1.2rem' }}>Amount</th>
                                    <th style={{ padding: '1.2rem' }}>Reason</th>
                                    <th style={{ padding: '1.2rem' }}>Type</th>
                                    <th style={{ padding: '1.2rem' }}>Status</th>
                                    <th style={{ padding: '1.2rem' }}>Refund Status</th>
                                    <th style={{ padding: '1.2rem' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRefunds.map(refund => (
                                    <tr key={refund._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '1.2rem', fontSize: '0.8rem' }}>{refund.returnId || `RET-${refund._id.slice(-6)}`}</td>
                                        <td style={{ padding: '1.2rem', fontSize: '0.85rem' }}>#{refund.order?._id || 'N/A'}</td>
                                        <td style={{ padding: '1.2rem' }}>
                                            <div style={{ fontWeight: '600' }}>{refund.user?.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{refund.user?.email}</div>
                                        </td>
                                        <td style={{ padding: '1.2rem', fontWeight: 'bold' }}>₹{refund.refundAmount.toLocaleString('en-IN')}</td>
                                        <td style={{ padding: '1.2rem', fontSize: '0.85rem' }}>
                                            <div style={{ marginBottom: '8px' }}>{refund.reason}</div>
                                            {refund.images && refund.images.length > 0 && (
                                                <div style={{ display: 'flex', gap: '5px' }}>
                                                    {refund.images.map((img, i) => (
                                                        <img 
                                                            key={i} 
                                                            src={img} 
                                                            alt="proof" 
                                                            style={{ width: '40px', height: '40px', borderRadius: '4px', cursor: 'pointer', objectFit: 'cover' }}
                                                            onClick={() => window.open(img, '_blank')}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ padding: '1.2rem' }}>
                                             <span style={{ 
                                                padding: '4px 10px', 
                                                borderRadius: '20px', 
                                                fontSize: '0.75rem',
                                                fontWeight: 'bold',
                                                background: refund.type === 'replacement' ? 'rgba(56, 189, 248, 0.1)' : 'rgba(0, 243, 255, 0.1)',
                                                color: refund.type === 'replacement' ? '#38bdf8' : '#00f3ff',
                                                border: `1px solid ${refund.type === 'replacement' ? '#38bdf8' : '#00f3ff'}`
                                            }}>
                                                {refund.type?.toUpperCase() || 'REFUND'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1.2rem' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                                <span style={{ 
                                                    padding: '4px 10px', 
                                                    borderRadius: '20px', 
                                                    fontSize: '0.75rem',
                                                    fontWeight: 'bold',
                                                    background: refund.status === 'pending' ? 'rgba(251, 191, 36, 0.1)' : 
                                                                refund.status === 'approved' ? 'rgba(16, 185, 129, 0.1)' :
                                                                refund.status === 'pickup' ? 'rgba(14, 165, 233, 0.12)' :
                                                                refund.status === 'rejected' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(0, 243, 255, 0.1)',
                                                    color: refund.status === 'pending' ? '#fbbf24' : 
                                                           refund.status === 'approved' ? '#10b981' :
                                                           refund.status === 'pickup' ? '#0ea5e9' :
                                                           refund.status === 'rejected' ? '#ef4444' : '#00f3ff',
                                                    border: `1px solid ${refund.status === 'pending' ? '#fbbf24' : 
                                                                        refund.status === 'approved' ? '#10b981' :
                                                                        refund.status === 'pickup' ? '#0ea5e9' :
                                                                        refund.status === 'rejected' ? '#ef4444' : '#00f3ff'}`,
                                                    textAlign: 'center'
                                                }}>
                                                    {refund.status.toUpperCase()}
                                                </span>
                                                {refund.isSuspicious && (
                                                    <span style={{ 
                                                        fontSize: '0.65rem', 
                                                        background: 'rgba(239, 68, 68, 0.15)', 
                                                        color: '#ef4444', 
                                                        padding: '2px 8px', 
                                                        borderRadius: '4px',
                                                        fontWeight: 'bold',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '3px',
                                                        justifyContent: 'center'
                                                    }} title={refund.fraudAlerts?.join(', ')}>
                                                        ⚠️ SUSPICIOUS
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td style={{ padding: '1.2rem' }}>
                                            <span style={{
                                                padding: '4px 10px',
                                                borderRadius: '20px',
                                                fontSize: '0.75rem',
                                                fontWeight: 'bold',
                                                background: refund.refundStatus === 'completed'
                                                    ? 'rgba(0, 243, 255, 0.1)'
                                                    : refund.refundStatus === 'processing'
                                                        ? 'rgba(16, 185, 129, 0.1)'
                                                        : 'rgba(251, 191, 36, 0.1)',
                                                color: refund.refundStatus === 'completed'
                                                    ? '#00f3ff'
                                                    : refund.refundStatus === 'processing'
                                                        ? '#10b981'
                                                        : '#fbbf24',
                                                border: `1px solid ${refund.refundStatus === 'completed'
                                                    ? '#00f3ff'
                                                    : refund.refundStatus === 'processing'
                                                        ? '#10b981'
                                                        : '#fbbf24'}`
                                            }}>
                                                {(refund.refundStatus || 'pending').toUpperCase()}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1.2rem' }}>
                                            {refund.status === 'pending' && (
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button 
                                                        onClick={() => {
                                                            const adminNotes = prompt('Add admin comments (optional):') || '';
                                                            handleUpdateStatus(refund._id, 'approved', { adminNotes });
                                                        }}
                                                        className="action-icon-btn edit" title="Approve"
                                                    >
                                                        <CheckCircle size={18} />
                                                    </button>
                                                    <button 
                                                        onClick={() => {
                                                            const reason = prompt('Enter rejection reason:');
                                                            if (reason) {
                                                                const adminNotes = prompt('Add admin comments (optional):') || '';
                                                                handleUpdateStatus(refund._id, 'rejected', { rejectionReason: reason, adminNotes });
                                                            }
                                                        }}
                                                        className="action-icon-btn delete" title="Reject"
                                                    >
                                                        <XCircle size={18} />
                                                    </button>
                                                </div>
                                            )}
                                            {(refund.status === 'approved' || refund.status === 'pickup') && (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>

                                                    <button 
                                                        onClick={() => {
                                                            const adminNotes = prompt('Add refund comments (optional):') || '';
                                                            handleUpdateStatus(refund._id, 'completed', { adminNotes });
                                                        }}
                                                        style={{ 
                                                            background: 'var(--primary)', 
                                                            color: '#000', 
                                                            border: 'none', 
                                                            padding: '6px 12px', 
                                                            borderRadius: '6px', 
                                                            fontSize: '0.8rem', 
                                                            fontWeight: 'bold', 
                                                            cursor: 'pointer' 
                                                        }}
                                                    >
                                                        Mark as {refund.type === 'replacement' ? 'Replaced' : 'Refunded'}
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {filteredRefunds.length === 0 && (
                                    <tr>
                                        <td colSpan="9" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-dim)' }}>
                                            No {filterStatus !== 'all' ? filterStatus : ''} refund requests found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'settings' && (
                <div style={{ maxWidth: '800px' }}>
                    <div className="glass-panel" style={{ padding: '2rem', borderRadius: '12px' }}>
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Settings size={20} color="var(--primary)" /> Refund Settings
                        </h3>
                        <form onSubmit={handleSaveConfig} style={{ display: 'grid', gap: '1.5rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-dim)' }}>Refund Time Limit (Days)</label>
                                <input 
                                    type="number" 
                                    value={config.refundWindowDays}
                                    onChange={(e) => setConfig({...config, refundWindowDays: e.target.value})}
                                    style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                                    placeholder="e.g. 7"
                                />
                                <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '5px' }}>Customers can request refunds within these days after delivery.</p>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-dim)' }}>Refund Processing Time</label>
                                <input 
                                    type="text" 
                                    value={config.processingTime}
                                    onChange={(e) => setConfig({...config, processingTime: e.target.value})}
                                    style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                                    placeholder="e.g. 3-5 working days"
                                />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-dim)' }}>Max Refunds / Month</label>
                                    <input 
                                        type="number" 
                                        value={config.maxRefundsPerMonth}
                                        onChange={(e) => setConfig({...config, maxRefundsPerMonth: e.target.value})}
                                        style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-dim)' }}>Lifetime Flag Threshold</label>
                                    <input 
                                        type="number" 
                                        value={config.autoFlagThreshold}
                                        onChange={(e) => setConfig({...config, autoFlagThreshold: e.target.value})}
                                        style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                                    />
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-dim)' }}>Refund Policy (Conditions)</label>
                                <textarea 
                                    value={config.policy}
                                    onChange={(e) => setConfig({...config, policy: e.target.value})}
                                    style={{ width: '100%', height: '150px', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', resize: 'vertical' }}
                                    placeholder="Outline your refund conditions here..."
                                />
                            </div>
                            <button 
                                type="submit" 
                                disabled={savingConfig}
                                style={{ 
                                    background: 'var(--primary)', 
                                    color: '#000', 
                                    border: 'none', 
                                    padding: '12px', 
                                    borderRadius: '8px', 
                                    fontWeight: 'bold', 
                                    cursor: 'pointer',
                                    marginTop: '1rem'
                                }}
                            >
                                {savingConfig ? 'Saving...' : 'Save Settings'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {activeTab === 'reports' && (
                <div>
                     <div className="glass-panel" style={{ padding: '2rem', borderRadius: '12px', marginBottom: '2rem' }}>
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <PieChart size={20} color="var(--primary)" /> Performance Analytics
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
                           <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                    {stats.total > 0 ? ((stats.approved + stats.completed) / stats.total * 100).toFixed(1) : 0}%
                                </div>
                                <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Approval Rate</p>
                           </div>
                           <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#ef4444' }}>
                                    {stats.total > 0 ? (stats.rejected / stats.total * 100).toFixed(1) : 0}%
                                </div>
                                <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Rejection Rate</p>
                           </div>
                           <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#fff' }}>
                                    {stats.completed}
                                </div>
                                <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Finalized Refunds</p>
                           </div>
                        </div>
                    </div>
                    
                    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
                        <h4 style={{ marginBottom: '1rem' }}>Activity History</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {refunds.filter(r => r.status !== 'pending').slice(0, 10).map(act => (
                                <div key={act._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', fontSize: '0.85rem' }}>
                                    <span>Refund for <strong>#{act.order?._id}</strong> was <strong>{act.status}</strong></span>
                                    <span style={{ color: 'var(--text-dim)' }}>{new Date(act.updatedAt).toLocaleDateString()}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminRefundPage;
