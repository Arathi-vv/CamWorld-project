import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../api';

const MyOrdersPage = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [config, setConfig] = useState(null);
    const [refundRequests, setRefundRequests] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            if (!userInfo) {
                navigate('/login');
                return;
            }

            try {
                // Using the api utility for consistency
                const [ordersRes, configRes, myRefundsRes] = await Promise.all([
                    api.fetchMyOrders(),
                    api.fetchRefundConfig(),
                    api.fetchMyRefunds()
                ]);

                setOrders(ordersRes.data);
                setConfig(configRes.data);
                setRefundRequests(myRefundsRes.data);
                setLoading(false);
            } catch (err) {
                console.error('Fetch error:', err);
                setLoading(false);
            }
        };
        fetchData();
    }, [navigate]);

    const getRefundStatus = (orderId) => {
        return refundRequests.find(r => r.order?._id === orderId || r.order === orderId);
    };

    if (loading) return <div className="container" style={{ paddingTop: '100px' }}>Loading Orders...</div>;

    return (
        <div style={{ paddingTop: '10px', paddingBottom: '4rem', minHeight: '100vh' }}>
            <div className="container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h1 style={{ margin: 0, fontSize: '2.5rem' }}>MY <span className="gradient-text">ORDERS</span></h1>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                         <button onClick={() => navigate('/my-refunds')} className="btn-secondary" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>View Return & Refund History</button>
                    </div>
                </div>

                {orders.length === 0 ? (
                    <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem', borderRadius: '15px' }}>
                        <h2 style={{ color: 'var(--text-dim)' }}>No orders found</h2>
                        <p style={{ color: '#666', marginBottom: '2rem' }}>Start shopping to see your orders here.</p>
                        <button onClick={() => navigate('/products')} className="btn-primary">Browse Products</button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))' }}>
                        {orders.map(order => {
                            const refund = getRefundStatus(order._id);
                            const deliveryDate = order.deliveredAt ? new Date(order.deliveredAt) : null;
                            const now = new Date();
                            const diffDays = deliveryDate ? Math.ceil(Math.abs(now - deliveryDate) / (1000 * 60 * 60 * 24)) : null;
                            const refundWindow = config?.refundWindowDays || 7;
                            const isEligible = order.status === 'delivered' && deliveryDate && diffDays <= refundWindow && !refund;
                            const remainingDays = deliveryDate ? refundWindow - diffDays : null;
                            const isReturnFlowOrder = Boolean(
                                order.status === 'return-pending' ||
                                order.status === 'returned' ||
                                (refund && refund.status !== 'rejected')
                            );
                            const canOpenReturn = Boolean(isEligible || refund);
                            const canRateProduct = Boolean((order.isDelivered || order.status === 'delivered') && !isReturnFlowOrder);

                            return (
                                <div key={order._id} className="glass-panel" style={{ 
                                    padding: '1.5rem', 
                                    borderRadius: '15px', 
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '1rem',
                                    transition: 'transform 0.2s, border-color 0.2s',
                                    cursor: 'default'
                                }}
                                onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(0, 243, 255, 0.2)'}
                                onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 'bold' }}>Order #{order._id.substring(order._id.length - 8)}</span>
                                            <div style={{ fontSize: '0.8rem', color: '#888' }}>{new Date(order.createdAt).toLocaleDateString()}</div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontWeight: '800', fontSize: '1.2rem', color: 'var(--primary)' }}>₹{order.totalPrice.toLocaleString('en-IN')}</div>
                                            <span style={{
                                                fontSize: '0.7rem',
                                                padding: '2px 8px',
                                                borderRadius: '4px',
                                                background: order.isPaid ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                color: order.isPaid ? '#10b981' : '#ef4444'
                                            }}>{order.isPaid ? 'PAID' : 'UNPAID'}</span>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '10px 0', borderTop: '1px solid rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                        <div style={{ width: '60px', height: '60px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                                            {order.orderItems[0]?.image ? (
                                                <img src={order.orderItems[0].image} alt={order.orderItems[0].name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <div style={{ fontSize: '1.5rem' }}>📦</div>
                                            )}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: '600', fontSize: '0.9rem', marginBottom: '2px' }}>{order.orderItems[0]?.name}</div>
                                            {order.orderItems.length > 1 && (
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>+ {order.orderItems.length - 1} more items</div>
                                            )}
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <div style={{
                                                width: '8px', height: '8px', borderRadius: '50%',
                                                background: order.status === 'cancelled' ? '#ef4444' : (order.isDelivered ? '#10b981' : '#fbbf24')
                                            }}></div>
                                            <span style={{
                                                fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase',
                                                color: order.status === 'cancelled' ? '#ef4444' : (order.isDelivered ? '#10b981' : '#fbbf24')
                                            }}>{order.status}</span>
                                        </div>

                                        {/* Refund Eligibility Label */}
                                        {order.status === 'delivered' && (
                                            <div style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>
                                                {refund ? (
                                                    <span style={{ color: '#00f3ff' }}>Return & Refund Processing</span>
                                                ) : isEligible ? (
                                                    <span style={{ color: '#10b981' }}>✅ Return Available ({remainingDays} days left)</span>
                                                ) : (
                                                    <span style={{ color: '#ef4444' }}>❌ Return Not Available</span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: canRateProduct ? '1fr 1fr 1fr' : '1fr 1fr', gap: '0.5rem', marginTop: '0.5rem' }}>
                                        <button 
                                            onClick={() => navigate(`/order/${order._id}`)}
                                            className="btn-secondary"
                                            style={{ padding: '10px', fontSize: '0.8rem', fontWeight: 'bold' }}
                                        >
                                            View Details
                                        </button>
                                        <button 
                                            onClick={() => navigate(`/order/${order._id}`)}
                                            disabled={!canOpenReturn}
                                            style={{ 
                                                padding: '10px', 
                                                fontSize: '0.8rem', 
                                                fontWeight: 'bold',
                                                borderRadius: '8px',
                                                cursor: canOpenReturn ? 'pointer' : 'not-allowed',
                                                background: canOpenReturn ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255,255,255,0.05)',
                                                color: canOpenReturn ? '#ef4444' : '#444',
                                                border: `1px solid ${canOpenReturn ? '#ef4444' : 'rgba(255,255,255,0.05)'}`
                                            }}
                                        >
                                            {refund ? 'Return & Refund Status' : 'Return Product'}
                                        </button>
                                        {canRateProduct && (
                                            <button
                                                onClick={() => navigate(`/order/${order._id}#review`)}
                                                style={{
                                                    padding: '10px',
                                                    fontSize: '0.8rem',
                                                    fontWeight: 'bold',
                                                    borderRadius: '8px',
                                                    cursor: 'pointer',
                                                    background: 'rgba(16, 185, 129, 0.12)',
                                                    color: '#10b981',
                                                    border: '1px solid rgba(16, 185, 129, 0.4)'
                                                }}
                                            >
                                                Rate Product
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyOrdersPage;


