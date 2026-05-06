import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Tag, Calendar, Users, Check, X, AlertCircle } from 'lucide-react';
import * as api from '../../api';

const AdminCouponPage = () => {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        code: '',
        discountType: 'percentage',
        discountAmount: '',
        minPurchase: '',
        expiresAt: '',
        usageLimit: '',
        isActive: true
    });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        loadCoupons();
    }, []);

    const loadCoupons = async () => {
        try {
            const { data } = await api.fetchCoupons();
            setCoupons(data);
        } catch (err) {
            setError('Failed to load coupons');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        
        try {
            if (editingId) {
                await api.updateCoupon(editingId, formData);
                setMessage('Coupon updated successfully');
            } else {
                await api.createCoupon(formData);
                setMessage('Coupon created successfully');
            }
            setShowForm(false);
            setEditingId(null);
            setFormData({
                code: '',
                discountType: 'percentage',
                discountAmount: '',
                minPurchase: '',
                expiresAt: '',
                usageLimit: '',
                isActive: true
            });
            loadCoupons();
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        }
    };

    const handleEdit = (coupon) => {
        setFormData({
            code: coupon.code,
            discountType: coupon.discountType,
            discountAmount: coupon.discountAmount,
            minPurchase: coupon.minPurchase,
            expiresAt: new Date(coupon.expiresAt).toISOString().split('T')[0],
            usageLimit: coupon.usageLimit,
            isActive: coupon.isActive
        });
        setEditingId(coupon._id);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this coupon?')) {
            try {
                await api.deleteCoupon(id);
                loadCoupons();
            } catch (err) {
                setError('Failed to delete coupon');
            }
        }
    };

    const handleToggleStatus = async (coupon) => {
        try {
            const newStatus = !coupon.isActive;
            // Optimistically update UI
            setCoupons(prev => prev.map(c => c._id === coupon._id ? { ...c, isActive: newStatus } : c));
            
            await api.updateCoupon(coupon._id, { isActive: newStatus });
            // No need to reload everything if we already updated it locally, but good for sync
            loadCoupons();
        } catch (err) {
            setError('Failed to update status');
            loadCoupons(); // Revert on failure
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: '800', margin: 0 }}>Coupon Management</h2>
                <button 
                    onClick={() => {
                        setShowForm(!showForm);
                        setEditingId(null);
                        setFormData({
                            code: '',
                            discountType: 'percentage',
                            discountAmount: '',
                            minPurchase: '',
                            expiresAt: '',
                            usageLimit: '',
                            isActive: true
                        });
                    }}
                    style={addBtnStyle}
                >
                    {showForm ? <X size={20} /> : <Plus size={20} />}
                    {showForm ? 'Cancel' : 'Create Coupon'}
                </button>
            </div>

            {message && <div style={successBoxStyle}>{message}</div>}
            {error && <div style={errorBoxStyle}><AlertCircle size={18} /> {error}</div>}

            {showForm && (
                <div style={formCardStyle}>
                    <h3 style={{ marginBottom: '20px' }}>{editingId ? 'Edit Coupon' : 'New Coupon'}</h3>
                    <form onSubmit={handleSubmit} style={formStyle}>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Coupon Code</label>
                            <input 
                                type="text" 
                                name="code" 
                                value={formData.code} 
                                onChange={handleInputChange} 
                                placeholder="e.g. SUMMER20" 
                                required 
                                style={inputStyle} 
                            />
                        </div>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Discount Type</label>
                            <select name="discountType" value={formData.discountType} onChange={handleInputChange} style={inputStyle}>
                                <option value="percentage">Percentage (%)</option>
                                <option value="fixed">Fixed Amount (₹)</option>
                            </select>
                        </div>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Discount Amount</label>
                            <input 
                                type="number" 
                                name="discountAmount" 
                                value={formData.discountAmount} 
                                onChange={handleInputChange} 
                                placeholder={formData.discountType === 'percentage' ? 'e.g. 10' : 'e.g. 500'} 
                                required 
                                style={inputStyle} 
                            />
                        </div>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Min. Purchase Amount (₹)</label>
                            <input 
                                type="number" 
                                name="minPurchase" 
                                value={formData.minPurchase} 
                                onChange={handleInputChange} 
                                placeholder="e.g. 1000" 
                                style={inputStyle} 
                            />
                        </div>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Expiration Date</label>
                            <input 
                                type="date" 
                                name="expiresAt" 
                                value={formData.expiresAt} 
                                onChange={handleInputChange} 
                                required 
                                style={inputStyle} 
                            />
                        </div>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Usage Limit</label>
                            <input 
                                type="number" 
                                name="usageLimit" 
                                value={formData.usageLimit} 
                                onChange={handleInputChange} 
                                placeholder="e.g. 100" 
                                required 
                                style={inputStyle} 
                            />
                        </div>
                        <div style={{ ...formGroupStyle, flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
                            <input 
                                type="checkbox" 
                                name="isActive" 
                                checked={formData.isActive} 
                                onChange={handleInputChange} 
                                id="isActive"
                            />
                            <label htmlFor="isActive" style={{ ...labelStyle, marginBottom: 0 }}>Active</label>
                        </div>
                        <button type="submit" style={submitBtnStyle}>
                            {editingId ? 'Update Coupon' : 'Create Coupon'}
                        </button>
                    </form>
                </div>
            )}

            <div style={tableContainerStyle}>
                <table style={tableStyle}>
                    <thead>
                        <tr>
                            <th style={thStyle}>Code</th>
                            <th style={thStyle}>Discount</th>
                            <th style={thStyle}>Min. Spend</th>
                            <th style={thStyle}>Expires</th>
                            <th style={thStyle}>Usage</th>
                            <th style={thStyle}>Status</th>
                            <th style={thStyle}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>Loading...</td></tr>
                        ) : coupons.length === 0 ? (
                            <tr><td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>No coupons found.</td></tr>
                        ) : (
                            coupons.map(coupon => (
                                <tr key={coupon._id} style={{ borderBottom: '1px solid #2d3035' }}>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <Tag size={16} color="var(--primary)" />
                                            <span style={{ fontWeight: '700' }}>{coupon.code}</span>
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        {coupon.discountType === 'percentage' 
                                            ? `${coupon.discountAmount}% OFF` 
                                            : `₹${coupon.discountAmount} OFF`}
                                    </td>
                                    <td style={tdStyle}>₹{coupon.minPurchase}</td>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <Calendar size={14} />
                                            {new Date(coupon.expiresAt).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <Users size={14} />
                                            {coupon.usageCount} / {coupon.usageLimit}
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <span style={coupon.isActive && new Date(coupon.expiresAt) > new Date() ? activeBadgeStyle : inactiveBadgeStyle}>
                                                {coupon.isActive && new Date(coupon.expiresAt) > new Date() ? 'Active' : (new Date(coupon.expiresAt) <= new Date() ? 'Expired' : 'Inactive')}
                                            </span>
                                            <button 
                                                onClick={() => handleToggleStatus(coupon)}
                                                style={{
                                                    background: 'transparent',
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    padding: '4px',
                                                    borderRadius: '4px',
                                                    transition: '0.2s',
                                                    opacity: (new Date(coupon.expiresAt) <= new Date()) ? 0.5 : 1
                                                }}
                                                title={new Date(coupon.expiresAt) <= new Date() ? 'Cannot activate expired coupon' : (coupon.isActive ? 'Deactivate' : 'Activate')}
                                                disabled={new Date(coupon.expiresAt) <= new Date()}
                                            >
                                                <div style={{
                                                    width: '34px',
                                                    height: '18px',
                                                    background: coupon.isActive ? '#10b981' : '#4b5563',
                                                    borderRadius: '10px',
                                                    position: 'relative',
                                                    transition: '0.3s'
                                                }}>
                                                    <div style={{
                                                        width: '14px',
                                                        height: '14px',
                                                        background: '#fff',
                                                        borderRadius: '50%',
                                                        position: 'absolute',
                                                        top: '2px',
                                                        left: coupon.isActive ? '18px' : '2px',
                                                        transition: '0.3s'
                                                    }} />
                                                </div>
                                            </button>
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <button onClick={() => handleEdit(coupon)} style={editBtnStyle}><Edit2 size={16} /></button>
                                            <button onClick={() => handleDelete(coupon._id)} style={deleteBtnStyle}><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// Styles
const addBtnStyle = {
    background: 'var(--primary)',
    color: '#000',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '10px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer'
};

const formCardStyle = {
    background: '#1a1d21',
    padding: '25px',
    borderRadius: '16px',
    marginBottom: '30px',
    border: '1px solid #2d3035'
};

const formStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px'
};

const formGroupStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
};

const labelStyle = {
    fontSize: '0.85rem',
    color: '#9ca3af',
    fontWeight: '600'
};

const inputStyle = {
    background: '#0d0f11',
    border: '1px solid #2d3035',
    color: '#fff',
    padding: '12px',
    borderRadius: '10px',
    outline: 'none'
};

const submitBtnStyle = {
    background: 'var(--primary)',
    color: '#000',
    border: 'none',
    padding: '12px',
    borderRadius: '10px',
    fontWeight: '700',
    cursor: 'pointer',
    marginTop: 'auto'
};

const tableContainerStyle = {
    background: '#111315',
    borderRadius: '16px',
    border: '1px solid #2d3035',
    overflow: 'hidden'
};

const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse'
};

const thStyle = {
    padding: '15px 20px',
    textAlign: 'left',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    color: '#6b7280',
    borderBottom: '1px solid #2d3035'
};

const tdStyle = {
    padding: '15px 20px',
    fontSize: '0.9rem',
    color: '#e0e0e0'
};

const editBtnStyle = {
    background: 'rgba(59, 130, 246, 0.1)',
    color: '#3b82f6',
    border: 'none',
    width: '35px',
    height: '35px',
    borderRadius: '8px',
    cursor: 'pointer'
};

const deleteBtnStyle = {
    background: 'rgba(239, 68, 68, 0.1)',
    color: '#ef4444',
    border: 'none',
    width: '35px',
    height: '35px',
    borderRadius: '8px',
    cursor: 'pointer'
};

const activeBadgeStyle = {
    background: 'rgba(16, 185, 129, 0.1)',
    color: '#10b981',
    padding: '4px 10px',
    borderRadius: '50px',
    fontSize: '0.75rem',
    fontWeight: '700'
};

const inactiveBadgeStyle = {
    background: 'rgba(107, 114, 128, 0.1)',
    color: '#6b7280',
    padding: '4px 10px',
    borderRadius: '50px',
    fontSize: '0.75rem',
    fontWeight: '700'
};

const successBoxStyle = {
    background: 'rgba(16, 185, 129, 0.1)',
    color: '#10b981',
    padding: '15px',
    borderRadius: '10px',
    marginBottom: '20px',
    border: '1px solid rgba(16, 185, 129, 0.2)'
};

const errorBoxStyle = {
    background: 'rgba(239, 68, 68, 0.1)',
    color: '#ef4444',
    padding: '15px',
    borderRadius: '10px',
    marginBottom: '20px',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
};

export default AdminCouponPage;
