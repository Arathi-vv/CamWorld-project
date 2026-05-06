import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';
import {
    Shield,
    Settings,
    Wrench,
    Search,
    Smartphone,
    Lock,
    Check,
    Calendar,
    Clock3,
    Phone,
    MapPin,
    ClipboardList,
    Package,
    Send,
    ArrowRight,
    Star,
    Award,
    Activity,
    Cpu
} from 'lucide-react';
import servicesBg from '../assets/services-bg.png';

const SERVICE_TYPES = [
    'New Installation',
    'Maintenance (AMC)',
    'Repair / Troubleshooting',
    'Upgrade Request',
    'Other'
];

const ServicePage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { showToast } = useNotifications();
    const formRef = useRef(null);
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const [loading, setLoading] = useState(false);
    const [orders, setOrders] = useState([]);
    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        type: 'New Installation',
        description: '',
        preferredDate: '',
        preferredTime: '',
        phone: '',
        address: '',
        orderId: ''
    });

    const services = [
        {
            title: 'CCTV Installation',
            icon: <Shield size={32} />,
            desc: 'Complete end-to-end installation of IP and Analog cameras with professional cabling and concealment.',
            features: ['Hidden wiring', 'Strategic placement', 'Mobile app setup', 'Remote view config'],
            requestType: 'New Installation',
            color: '#00e1ff'
        },
        {
            title: 'Maintenance & AMC',
            icon: <Settings size={32} />,
            desc: 'Annual Maintenance Contracts to ensure your security system never fails when you need it most.',
            features: ['Quarterly health checks', 'Camera cleaning', 'HDD backup verify', 'Priority support'],
            requestType: 'Maintenance (AMC)',
            color: '#10b981'
        },
        {
            title: 'Repair & Troubleshooting',
            icon: <Wrench size={32} />,
            desc: 'Fast repair services for DVRs, NVRs, Cameras, and power supplies to minimize downtime.',
            features: ['Faulty cable fix', 'Storage upgrade', 'Firmware updates', 'Hardware repair'],
            requestType: 'Repair / Troubleshooting',
            color: '#f59e0b'
        },
        {
            title: 'Smart Home Integration',
            icon: <Smartphone size={32} />,
            desc: 'Connect your security systems with your smart home devices for a unified automation experience.',
            features: ['Voice control', 'Auto-locking doors', 'Smart lighting', 'Instant alerts'],
            requestType: 'Upgrade Request',
            color: '#ec4899'
        }
    ];

    const scrollToForm = () => {
        if (formRef.current) {
            formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const updateSelectedType = (serviceType) => {
        setFormData((prev) => ({ ...prev, type: serviceType }));
        setShowForm(true);
    };

    const handleServiceClick = (serviceType) => {
        updateSelectedType(serviceType);
        setTimeout(scrollToForm, 100);
    };

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const selectedType = params.get('type');

        if (selectedType && SERVICE_TYPES.includes(selectedType)) {
            updateSelectedType(selectedType);
            setTimeout(scrollToForm, 100);
        }
    }, [location.search]);

    useEffect(() => {
        const fetchOrders = async () => {
            const currentUser = JSON.parse(localStorage.getItem('userInfo'));
            if (!currentUser) return;

            try {
                const res = await fetch('/api/orders/myorders', {
                    headers: { Authorization: `Bearer ${currentUser.token}` }
                });

                if (res.ok) {
                    const data = await res.json();
                    setOrders(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                console.error('Failed to fetch orders');
            }
        };

        fetchOrders();
    }, []);

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const currentUser = JSON.parse(localStorage.getItem('userInfo'));
        if (!currentUser) {
            const redirectPath = `services?type=${encodeURIComponent(formData.type)}`;
            navigate(`/login?redirect=${encodeURIComponent(redirectPath)}`);
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/services', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${currentUser.token}`
                },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                showToast('Request Submitted', 'Our team will contact you shortly regarding your request.');
                setFormData((prev) => ({
                    ...prev,
                    description: '',
                    preferredDate: '',
                    preferredTime: '',
                    phone: '',
                    address: '',
                    orderId: ''
                }));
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
        <div style={{ minHeight: 'auto', paddingBottom: '8rem', background: 'var(--bg-dark)' }}>
            {/* Simple Header */}
            <div className="container" style={{ textAlign: 'center', paddingTop: '6rem', marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '1rem' }}>Technical <span className="gradient-text">Services</span></h1>
                <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
                    Select a service below and fill out the form to request expert technical support.
                </p>
            </div>

            <div className="container" style={{ maxWidth: '1400px' }}>
                {/* Services Grid - Compact */}
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                    gap: '1.5rem',
                    marginBottom: '4rem'
                }}>
                    {services.map((s, i) => (
                        <div
                            key={i}
                            className="glass-panel"
                            onClick={() => handleServiceClick(s.requestType)}
                            style={{
                                padding: '1.5rem', 
                                borderRadius: '20px', 
                                display: 'flex', 
                                flexDirection: 'column',
                                transition: 'all 0.3s ease',
                                cursor: 'pointer',
                                background: formData.type === s.requestType ? 'rgba(0, 243, 255, 0.05)' : 'rgba(15, 23, 42, 0.3)',
                                border: formData.type === s.requestType ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.05)',
                                transform: formData.type === s.requestType ? 'translateY(-5px)' : 'none'
                            }}>
                            <div style={{ 
                                fontSize: '1.5rem', 
                                marginBottom: '1rem', 
                                background: `${s.color}15`, 
                                color: s.color,
                                width: '50px', 
                                height: '50px', 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center', 
                                borderRadius: '14px',
                            }}>
                                {s.icon}
                            </div>
                            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', fontWeight: '800' }}>{s.title}</h3>
                            <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem', lineHeight: '1.5', fontSize: '0.9rem', flex: 1 }}>{s.desc}</p>
                            
                            <div style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '8px', 
                                color: s.color, 
                                fontWeight: '700', 
                                fontSize: '0.85rem',
                            }}>
                                SELECT <ArrowRight size={16} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Overhauled Booking Form */}
                {showForm && (
                    <div
                        ref={formRef}
                        className="active"
                        style={{
                            padding: '2.5rem',
                            borderRadius: '24px',
                            border: '1px solid rgba(255, 255, 255, 0.06)',
                            background: 'rgba(15, 23, 42, 0.6)',
                            backdropFilter: 'blur(20px)',
                            width: '100%',
                            margin: '0 auto 6rem'
                        }}
                    >
                        <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem', fontWeight: '800' }}>Request <span className="gradient-text">Service</span></h2>
                            <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Configure details for your {formData.type.toLowerCase()} request.</p>
                        </div>

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                                <div className="form-group">
                                    <label style={labelStyle}>Service Category</label>
                                    <select name="type" value={formData.type} onChange={handleChange} style={inputStyle} required>
                                        {SERVICE_TYPES.map((type) => (
                                            <option key={type} value={type} style={{ background: '#0a0f1a' }}>{type}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label style={labelStyle}>Associated Order</label>
                                    <select name="orderId" value={formData.orderId} onChange={handleChange} style={inputStyle}>
                                        <option value="" style={{ background: '#0a0f1a' }}>Independent Service / New Request</option>
                                        {orders.map((order) => (
                                            <option key={order._id} value={order._id} style={{ background: '#0a0f1a' }}>
                                                Order ID: #{order._id.substring(18).toUpperCase()}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem' }}>
                                <div className="form-group">
                                    <label style={labelStyle}>Preferred Date</label>
                                    <input type="date" name="preferredDate" value={formData.preferredDate} onChange={handleChange} style={inputStyle} required min={new Date().toISOString().split('T')[0]} />
                                </div>
                                <div className="form-group">
                                    <label style={labelStyle}>Time Slot</label>
                                    <input type="time" name="preferredTime" value={formData.preferredTime} onChange={handleChange} style={inputStyle} required />
                                </div>
                                <div className="form-group">
                                    <label style={labelStyle}>Contact Phone</label>
                                    <input type="tel" name="phone" placeholder="+91 XXXX XXX XXX" value={formData.phone} onChange={handleChange} style={inputStyle} required />
                                </div>
                            </div>

                            <div className="form-group">
                                <label style={labelStyle}>Deployment Address</label>
                                <textarea name="address" rows="2" placeholder="Full site location including landmarks..." value={formData.address} onChange={handleChange} style={{ ...inputStyle, resize: 'none' }} required />
                            </div>
                            <div className="form-group">
                                <label style={labelStyle}>Technical Description</label>
                                <textarea name="description" rows="3" placeholder={formData.type === 'New Installation' ? 'Describe camera points, environment (indoor/outdoor), and specific requirements...' : 'Describe the technical anomaly or maintenance requirements...'} value={formData.description} onChange={handleChange} style={{ ...inputStyle, resize: 'none' }} required={formData.type !== 'New Installation'} />
                            </div>

                            <div style={{ marginTop: '1rem' }}>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn-premium"
                                    style={{
                                        width: '100%',
                                        padding: '16px',
                                        fontSize: '1rem',
                                        fontWeight: '800',
                                        borderRadius: '12px',
                                        justifyContent: 'center',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px'
                                    }}
                                >
                                    {loading ? (
                                        <><Activity className="animate-spin" size={18} /> PROCESSING...</>
                                    ) : (
                                        <><Send size={18} /> SUBMIT REQUEST</>
                                    )}
                                </button>
                                {!userInfo && (
                                    <div style={{ marginTop: '1rem', padding: '12px', background: 'rgba(251, 191, 36, 0.05)', borderRadius: '10px', textAlign: 'center', color: '#fbbf24', fontSize: '0.85rem' }}>
                                        Authentication required to submit this request.
                                    </div>
                                )}
                            </div>
                        </form>
                    </div>
                )}

                {/* Enhanced Trust Section */}
                <div className="reveal" style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
                    gap: '2.5rem',
                    textAlign: 'center' 
                }}>
                    <div className="glass-panel" style={trustCardStyle}>
                        <div style={trustIconStyle}><Shield size={34} /></div>
                        <h4 style={{ fontWeight: '900', fontSize: '1.4rem', marginBottom: '1rem' }}>Certified Security</h4>
                        <p style={{ fontSize: '1rem', color: 'var(--text-dim)', lineHeight: '1.7' }}>Full background verification and technical certification for every operative.</p>
                    </div>
                    <div className="glass-panel" style={trustCardStyle}>
                        <div style={trustIconStyle}><Clock3 size={34} /></div>
                        <h4 style={{ fontWeight: '900', fontSize: '1.4rem', marginBottom: '1rem' }}>SLA Commitment</h4>
                        <p style={{ fontSize: '1rem', color: 'var(--text-dim)', lineHeight: '1.7' }}>Guaranteed response times and same-day support for critical failures.</p>
                    </div>
                    <div className="glass-panel" style={trustCardStyle}>
                        <div style={trustIconStyle}><Star size={34} /></div>
                        <h4 style={{ fontWeight: '900', fontSize: '1.4rem', marginBottom: '1rem' }}>Post-Deploy Audit</h4>
                        <p style={{ fontSize: '1rem', color: 'var(--text-dim)', lineHeight: '1.7' }}>Every installation includes a free 30-day health check and calibration.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Internal Styling Tokens
const labelStyle = { 
    display: 'block', 
    marginBottom: '0.8rem', 
    color: 'var(--text-dim)', 
    fontSize: '0.8rem', 
    fontWeight: '800', 
    letterSpacing: '1px',
    textTransform: 'uppercase'
};

const inputStyle = { 
    width: '100%', 
    padding: '16px 20px', 
    background: 'rgba(0,0,0,0.4)', 
    border: '1px solid rgba(255,255,255,0.06)', 
    borderRadius: '12px', 
    color: '#fff', 
    outline: 'none', 
    fontSize: '0.95rem',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit',
    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)'
};

const trustCardStyle = { 
    padding: '4rem 3rem', 
    borderRadius: '40px',
    background: 'rgba(15, 23, 42, 0.2)'
};

const trustIconStyle = { 
    color: 'var(--primary)', 
    marginBottom: '2rem',
    background: 'rgba(0, 243, 255, 0.05)',
    width: '90px',
    height: '90px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 2.5rem',
    borderRadius: '50%',
    boxShadow: '0 0 40px rgba(0, 243, 255, 0.1)'
};

export default ServicePage;
