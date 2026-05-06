import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';
import { Calendar, Clock3, Phone, MapPin, ClipboardList, Package, Send, ArrowLeft } from 'lucide-react';

const SERVICE_TYPES = [
    'New Installation',
    'Maintenance (AMC)',
    'Repair / Troubleshooting',
    'Site Survey',
    'Upgrade Request',
    'Other'
];

const RequestServicePage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { showToast } = useNotifications();
    const [loading, setLoading] = useState(false);
    const [orders, setOrders] = useState([]);

    const [formData, setFormData] = useState({
        type: 'New Installation',
        description: '',
        preferredDate: '',
        preferredTime: '',
        phone: '',
        address: '',
        orderId: ''
    });

    const serviceTypes = SERVICE_TYPES;

    useEffect(() => {
        const fetchOrders = async () => {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            if (!userInfo) {
                const redirectPath = `request-service${location.search}`;
                navigate(`/login?redirect=${encodeURIComponent(redirectPath)}`);
                return;
            }
            try {
                const res = await fetch('/api/orders/myorders', {
                    headers: { Authorization: `Bearer ${userInfo.token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setOrders(data);
                }
            } catch (err) {
                console.error('Failed to fetch orders');
            }
        };
        fetchOrders();
    }, [navigate, location.search]);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const selectedType = params.get('type');

        if (selectedType && SERVICE_TYPES.includes(selectedType)) {
            setFormData((prev) => ({ ...prev, type: selectedType }));
        }
    }, [location.search]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) {
            const redirectPath = `request-service${location.search}`;
            navigate(`/login?redirect=${encodeURIComponent(redirectPath)}`);
            return;
        }

        try {
            const res = await fetch('/api/services', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`
                },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                showToast('Request Submitted', 'Our team will contact you shortly regarding your request.');
                navigate('/my-services');
            } else {
                const data = await res.json();
                showToast('Error', data.message || 'Failed to submit request');
            }
        } catch (err) {
            showToast('Error', 'An error occurred during submission');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ paddingBottom: '6rem' }}>
            <div className="container" style={{ maxWidth: '800px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <button 
                        onClick={() => navigate('/services')}
                        style={{ background: 'rgba(255,255,255,0.05)', border: 'none', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <h1 style={{ margin: 0 }}>BOOK A <span className="gradient-text">SERVICE</span></h1>
                </div>

                <div className="glass-panel fade-in-up" style={{ padding: '3rem', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                            
                            {/* Service Type */}
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.8rem', color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>
                                    <ClipboardList size={16} /> Service Type
                                </label>
                                <select 
                                    name="type" 
                                    value={formData.type} 
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '14px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', outline: 'none' }}
                                    required
                                >
                                    {serviceTypes.map(t => <option key={t} value={t} style={{ background: '#0a0f1a' }}>{t}</option>)}
                                </select>
                            </div>

                            {/* Preferred Date */}
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.8rem', color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>
                                    <Calendar size={16} /> Preferred Date
                                </label>
                                <input 
                                    type="date" 
                                    name="preferredDate" 
                                    value={formData.preferredDate} 
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '14px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', outline: 'none' }}
                                    required
                                    min={new Date().toISOString().split('T')[0]}
                                />
                            </div>

                            {/* Preferred Time */}
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.8rem', color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>
                                    <Clock3 size={16} /> Preferred Time
                                </label>
                                <input
                                    type="time"
                                    name="preferredTime"
                                    value={formData.preferredTime}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '14px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', outline: 'none' }}
                                    required
                                />
                            </div>

                            {/* Contact Number */}
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.8rem', color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>
                                    <Phone size={16} /> Contact Number
                                </label>
                                <input 
                                    type="tel" 
                                    name="phone" 
                                    placeholder="Enter mobile number"
                                    value={formData.phone} 
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '14px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', outline: 'none' }}
                                    required
                                />
                            </div>

                            {/* Related Order (Optional) */}
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.8rem', color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>
                                    <Package size={16} /> Related Order (Optional)
                                </label>
                                <select 
                                    name="orderId" 
                                    value={formData.orderId} 
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '14px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', outline: 'none' }}
                                >
                                    <option value="" style={{ background: '#0a0f1a' }}>Select an existing order</option>
                                    {orders.map(o => <option key={o._id} value={o._id} style={{ background: '#0a0f1a' }}>Order #{o._id.substring(18)} (₹{o.totalPrice})</option>)}
                                </select>
                            </div>
                        </div>

                        {/* Service Address */}
                        <div className="form-group" style={{ marginBottom: '2rem', marginTop: '1rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.8rem', color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>
                                <MapPin size={16} /> Service Address
                            </label>
                            <textarea 
                                name="address" 
                                rows="3" 
                                placeholder="Enter full address where service is needed"
                                value={formData.address} 
                                onChange={handleChange}
                                style={{ width: '100%', padding: '14px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', outline: 'none', resize: 'none' }}
                                required
                            ></textarea>
                        </div>

                        {/* Description */}
                        <div className="form-group" style={{ marginBottom: '3rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.8rem', color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>
                                <ClipboardList size={16} /> Problem Description / Details
                            </label>
                            <textarea 
                                name="description" 
                                rows="4" 
                                placeholder={formData.type === 'New Installation' ? 'Describe your installation requirements (No. of cameras, etc.)' : 'Describe the issue or service required in detail'}
                                value={formData.description} 
                                onChange={handleChange}
                                style={{ width: '100%', padding: '14px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', outline: 'none', resize: 'none' }}
                                required={formData.type !== 'New Installation'}
                            ></textarea>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            style={{ 
                                width: '100%', 
                                padding: '18px', 
                                background: 'var(--primary)', 
                                color: '#000', 
                                border: 'none', 
                                borderRadius: '14px', 
                                fontWeight: '900', 
                                fontSize: '1rem', 
                                cursor: 'pointer', 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center', 
                                gap: '10px',
                                boxShadow: '0 10px 30px rgba(0, 225, 255, 0.2)',
                                opacity: loading ? 0.7 : 1,
                                transition: '0.3s'
                            }}
                        >
                            {loading ? 'SUBMITTING...' : <><Send size={18} /> SUBMIT REQUEST</>}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default RequestServicePage;
