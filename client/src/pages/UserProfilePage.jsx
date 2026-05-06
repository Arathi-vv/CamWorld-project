import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const cardStyle = {
    padding: '1.25rem',
    borderRadius: '12px'
};

const actionButtonStyle = {
    width: '100%',
    padding: '0.75rem 0.9rem',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.08)',
    background: 'rgba(255,255,255,0.03)',
    color: '#f8fafc',
    cursor: 'pointer',
    textAlign: 'left',
    fontSize: '0.9rem',
    fontWeight: '600'
};

const UserProfilePage = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [recentOrders, setRecentOrders] = useState([]);
    const [recentServices, setRecentServices] = useState([]);
    const [coupons, setCoupons] = useState([]);
    const [addressCount, setAddressCount] = useState(0);
    const [wishlistCount, setWishlistCount] = useState(0);
    const [expandedServiceId, setExpandedServiceId] = useState(null);

    useEffect(() => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) {
            navigate('/login');
        } else {
            setUser(userInfo);

            fetch('/api/orders/myorders', {
                headers: { Authorization: `Bearer ${userInfo.token}` }
            })
                .then((res) => res.json())
                .then((data) => {
                    if (Array.isArray(data)) {
                        const sorted = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                        setRecentOrders(sorted.slice(0, 4));
                    }
                })
                .catch((err) => console.error(err));

            fetch('/api/services/myrequests', {
                headers: { Authorization: `Bearer ${userInfo.token}` }
            })
                .then((res) => res.json())
                .then((data) => {
                    if (Array.isArray(data)) {
                        const sorted = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                        setRecentServices(sorted.slice(0, 5));
                    }
                })
                .catch((err) => console.error(err));

            fetch('/api/coupons', {
                headers: { Authorization: `Bearer ${userInfo.token}` }
            })
                .then((res) => res.json())
                .then((data) => {
                    if (Array.isArray(data)) setCoupons(data);
                })
                .catch((err) => console.error(err));

            fetch('/api/users/addresses', {
                headers: { Authorization: `Bearer ${userInfo.token}` }
            })
                .then((res) => res.json())
                .then((data) => {
                    if (Array.isArray(data)) setAddressCount(data.length);
                })
                .catch((err) => console.error(err));

            fetch('/api/users/wishlist', {
                headers: { Authorization: `Bearer ${userInfo.token}` }
            })
                .then((res) => res.json())
                .then((data) => {
                    if (Array.isArray(data)) setWishlistCount(data.length);
                })
                .catch((err) => console.error(err));
        }
    }, [navigate]);

    const toggleServiceExpand = (id) => {
        setExpandedServiceId(expandedServiceId === id ? null : id);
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

    const formatMoney = (value) => {
        const numeric = Number(value) || 0;
        return `Rs. ${numeric.toLocaleString('en-IN')}`;
    };

    const getOrderStatusStyle = (order) => {
        if (order.status === 'cancelled') {
            return { background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444' };
        }
        if (order.isDelivered) {
            return { background: 'rgba(16, 185, 129, 0.2)', color: '#10b981' };
        }
        return { background: 'rgba(251, 191, 36, 0.2)', color: '#fbbf24' };
    };

    const getServiceStatusStyle = (status) => {
        if (status === 'Completed') {
            return { background: 'rgba(16, 185, 129, 0.2)', color: '#10b981' };
        }
        if (status === 'Cancelled') {
            return { background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444' };
        }
        return { background: 'rgba(251, 191, 36, 0.2)', color: '#fbbf24' };
    };

    if (!user) return null;

    const couponPreview = coupons.slice(0, 3);

    return (
        <div style={{ color: '#fff', maxWidth: '1280px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="glass-panel" style={{ ...cardStyle, padding: '1.4rem 1.6rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '1.8rem', lineHeight: 1.2 }}>
                        Welcome back, <span className="gradient-text" style={{ textTransform: 'capitalize' }}>{user.name}</span>
                    </h1>
                    <p style={{ margin: '0.4rem 0 0', color: 'var(--text-dim)', fontSize: '0.92rem' }}>{user.email}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#10b981', fontSize: '0.85rem', fontWeight: '600' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                    Account Verified
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem' }}>
                <div className="glass-panel" style={cardStyle}>
                    <div style={{ color: 'var(--text-dim)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Saved Addresses</div>
                    <div style={{ marginTop: '0.45rem', fontSize: '1.6rem', fontWeight: '800' }}>{addressCount}</div>
                </div>
                <div className="glass-panel" style={cardStyle}>
                    <div style={{ color: 'var(--text-dim)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Wishlist Items</div>
                    <div style={{ marginTop: '0.45rem', fontSize: '1.6rem', fontWeight: '800' }}>{wishlistCount}</div>
                </div>
                <div className="glass-panel" style={cardStyle}>
                    <div style={{ color: 'var(--text-dim)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Recent Orders</div>
                    <div style={{ marginTop: '0.45rem', fontSize: '1.6rem', fontWeight: '800' }}>{recentOrders.length}</div>
                </div>
                <div className="glass-panel" style={cardStyle}>
                    <div style={{ color: 'var(--text-dim)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Open Services</div>
                    <div style={{ marginTop: '0.45rem', fontSize: '1.6rem', fontWeight: '800' }}>{recentServices.filter((item) => item.status !== 'Completed' && item.status !== 'Cancelled').length}</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1rem', alignItems: 'start' }}>
                <div style={{ display: 'grid', gap: '1rem' }}>
                    <div className="glass-panel" style={cardStyle}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem', gap: '0.75rem' }}>
                            <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--primary)' }}>Recent Orders</h3>
                            <button
                                onClick={() => navigate('/my-orders')}
                                style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.82rem', fontWeight: '600' }}
                            >
                                View all
                            </button>
                        </div>

                        {recentOrders.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                                {recentOrders.map((order) => {
                                    const statusStyle = getOrderStatusStyle(order);
                                    return (
                                        <div
                                            key={order._id}
                                            onClick={() => navigate(`/order/${order._id}`)}
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                gap: '0.8rem',
                                                padding: '0.85rem',
                                                borderRadius: '10px',
                                                border: '1px solid rgba(255,255,255,0.06)',
                                                background: 'rgba(255,255,255,0.03)',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <div style={{ minWidth: 0 }}>
                                                <div style={{ fontSize: '0.9rem', fontWeight: '600' }}>
                                                    Order #{(order._id || '').slice(-6).toUpperCase()}
                                                </div>
                                                <div style={{ fontSize: '0.76rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>
                                                    {new Date(order.createdAt).toLocaleDateString()}
                                                </div>
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontSize: '0.9rem', fontWeight: '700' }}>{formatMoney(order.totalPrice)}</div>
                                                <span style={{ ...statusStyle, marginTop: '0.35rem', display: 'inline-block', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>
                                                    {String(order.status || '').toUpperCase()}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-dim)', fontSize: '0.88rem' }}>
                                No orders yet.
                            </div>
                        )}
                    </div>

                    <div className="glass-panel" style={cardStyle}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem', gap: '0.75rem' }}>
                            <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--primary)' }}>Service Requests</h3>
                            <button
                                onClick={() => navigate('/my-services')}
                                style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.82rem', fontWeight: '600' }}
                            >
                                View history
                            </button>
                        </div>

                        {recentServices.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                                {recentServices.map((service) => {
                                    const serviceAddress =
                                        typeof service.address === 'string'
                                            ? service.address
                                            : [
                                                service.address?.street,
                                                service.address?.city,
                                                service.address?.state,
                                                service.address?.zipCode
                                            ]
                                                .filter(Boolean)
                                                .join(', ');

                                    const serviceStatusStyle = getServiceStatusStyle(service.status);
                                    const isExpanded = expandedServiceId === service._id;

                                    return (
                                        <div key={service._id} style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
                                            <div
                                                onClick={() => toggleServiceExpand(service._id)}
                                                style={{
                                                    padding: '0.85rem',
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    gap: '0.75rem',
                                                    background: isExpanded ? 'rgba(0, 243, 255, 0.05)' : 'rgba(255,255,255,0.02)',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <div style={{ minWidth: 0 }}>
                                                    <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{service.type || 'Service Request'}</div>
                                                    <div style={{ fontSize: '0.76rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>
                                                        {new Date(service.createdAt).toLocaleDateString()}
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <span style={{ ...serviceStatusStyle, fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>
                                                        {service.status}
                                                    </span>
                                                    <span style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>{isExpanded ? '^' : 'v'}</span>
                                                </div>
                                            </div>

                                            {isExpanded && (
                                                <div style={{ padding: '0.9rem', background: 'rgba(0,0,0,0.2)', borderTop: '1px solid rgba(255,255,255,0.05)', fontSize: '0.84rem' }}>
                                                    <div style={{ marginBottom: '0.75rem' }}>
                                                        <div style={{ color: 'var(--text-dim)', fontSize: '0.74rem', marginBottom: '2px' }}>Description</div>
                                                        <div style={{ color: '#e2e8f0' }}>{service.description || 'No additional description provided.'}</div>
                                                    </div>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.65rem' }}>
                                                        <div>
                                                            <div style={{ color: 'var(--text-dim)', fontSize: '0.74rem', marginBottom: '2px' }}>Preferred Date</div>
                                                            <div>{new Date(service.preferredDate).toLocaleDateString()}</div>
                                                            <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginTop: '2px' }}>
                                                                Time: {formatPreferredTime(service.preferredTime)}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div style={{ color: 'var(--text-dim)', fontSize: '0.74rem', marginBottom: '2px' }}>Contact</div>
                                                            <div>{service.phone || 'N/A'}</div>
                                                        </div>
                                                    </div>
                                                    {serviceAddress && (
                                                        <div style={{ marginTop: '0.75rem' }}>
                                                            <div style={{ color: 'var(--text-dim)', fontSize: '0.74rem', marginBottom: '2px' }}>Address</div>
                                                            <div style={{ color: '#cbd5e1' }}>{serviceAddress}</div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '1rem' }}>
                                <p style={{ color: 'var(--text-dim)', fontSize: '0.88rem', margin: '0 0 0.75rem' }}>No service requests yet.</p>
                                <button
                                    onClick={() => navigate('/services')}
                                    style={{ padding: '0.55rem 0.9rem', background: 'var(--primary)', color: '#000', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '0.82rem' }}
                                >
                                    Book a service
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ display: 'grid', gap: '1rem' }}>
                    <div className="glass-panel" style={cardStyle}>
                        <h3 style={{ margin: '0 0 0.9rem', fontSize: '1.05rem', color: 'var(--primary)' }}>Available Coupons</h3>
                        {couponPreview.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                                {couponPreview.map((coupon) => (
                                    <div
                                        key={coupon._id}
                                        style={{
                                            padding: '0.85rem',
                                            borderRadius: '10px',
                                            background: 'rgba(0, 243, 255, 0.03)',
                                            border: '1px dashed var(--primary)'
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                                            <span style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--primary)', letterSpacing: '0.04em' }}>{coupon.code}</span>
                                            <span style={{ fontSize: '0.72rem', padding: '2px 6px', background: 'rgba(0, 243, 255, 0.12)', borderRadius: '4px' }}>
                                                {coupon.discountType === 'percentage' ? `${coupon.discountAmount}% OFF` : `${formatMoney(coupon.discountAmount)} OFF`}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Min. purchase: {formatMoney(coupon.minPurchase)}</div>
                                        <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '3px' }}>
                                            Expires: {new Date(coupon.expiresAt).toLocaleDateString()}
                                        </div>
                                        <button
                                            onClick={() => {
                                                navigator.clipboard.writeText(coupon.code);
                                                alert('Coupon code copied to clipboard.');
                                            }}
                                            style={{
                                                marginTop: '0.6rem',
                                                width: '100%',
                                                padding: '0.45rem',
                                                background: 'rgba(255,255,255,0.06)',
                                                border: 'none',
                                                borderRadius: '8px',
                                                color: '#fff',
                                                fontSize: '0.78rem',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Copy code
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '0.75rem', color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                                No active coupons available.
                            </div>
                        )}
                    </div>

                    <div className="glass-panel" style={cardStyle}>
                        <h3 style={{ margin: '0 0 0.8rem', fontSize: '1.05rem', color: 'var(--primary)' }}>Quick Actions</h3>
                        <div style={{ display: 'grid', gap: '0.6rem' }}>
                            <button onClick={() => navigate('/services')} style={actionButtonStyle}>Request a Service</button>
                            <button onClick={() => navigate('/products')} style={actionButtonStyle}>Browse Products</button>
                            <button onClick={() => navigate('/cart')} style={actionButtonStyle}>Open Cart</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserProfilePage;
