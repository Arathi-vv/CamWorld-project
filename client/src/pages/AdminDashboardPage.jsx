import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { ShoppingCart, Wrench, AlertTriangle, Users, TrendingUp } from 'lucide-react';
import * as api from '../api';

const AdminDashboardPage = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showProductReport, setShowProductReport] = useState(false);

    useEffect(() => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo || userInfo.role !== 'admin') {
            navigate('/admin-login');
            return;
        }

        const fetchStats = async () => {
            try {
                const { data } = await api.fetchDashboardStats();
                setStats(data);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching admin stats", error);
                setLoading(false);
                if (error.response?.status === 401) {
                    localStorage.removeItem('userInfo');
                    navigate('/admin-login');
                }
            }
        };

        fetchStats();
    }, [navigate]);

    if (loading) return <div style={{ color: '#fff', padding: '2rem' }}>Initializing Dashboard...</div>;
    if (!stats) return <div style={{ color: '#ef4444', padding: '2rem' }}>Unable to load dashboard data.</div>;

    const summaryCards = [
        { label: 'Pending Orders', value: stats.pendingOrderCount, color: '#fbbf24', icon: <ShoppingCart size={24} />, link: '/admin/orders' },
        { label: 'Pending Requests', value: stats.requestCount, color: '#f87171', icon: <AlertTriangle size={24} />, link: '/admin/orders' },
        { label: 'New Services', value: stats.newServiceCount, color: '#00f3ff', icon: <Wrench size={24} />, link: '/admin/services' },
        { label: 'Low Stock', value: stats.lowStockCount, color: '#ef4444', icon: <AlertTriangle size={24} />, link: '/admin/inventory' },
        { label: 'Total Users', value: stats.userCount, color: '#10b981', icon: <Users size={24} />, link: '/admin/users' },
    ];

    return (
        <div>
            {/* Header section with Welcome */}
            <div style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: '700', margin: 0 }}>Dashboard Overview</h1>
                <p style={{ color: '#9ca3af', marginTop: '0.5rem' }}>Welcome back! Here's what's happening today.</p>
            </div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                {summaryCards.map((card, i) => (
                    <Link key={i} to={card.link} style={{ ...cardStyle, textDecoration: 'none' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={cardLabelStyle}>{card.label}</h3>
                                <p style={{ ...cardValueStyle, color: i === 2 && card.value > 0 ? '#ef4444' : '#fff' }}>{card.value}</p>
                            </div>
                            <div style={{ fontSize: '1.5rem', opacity: 0.8 }}>{card.icon}</div>
                        </div>
                        <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Action required</span>
                            <span style={{ color: card.color, fontSize: '1rem' }}>→</span>
                        </div>
                    </Link>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* 7-Day Activity Chart */}
                <div style={panelStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Weekly Activity</h3>
                        <Link to="/admin/reports" style={{ color: '#00f3ff', fontSize: '0.8rem', textDecoration: 'none' }}>View Detailed Reports →</Link>
                    </div>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.dailyOrders}>
                                <XAxis 
                                    dataKey="_id" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    stroke="#4b5563" 
                                    fontSize={10} 
                                    tickFormatter={(val) => val.split('-').slice(1).join('/')}
                                />
                                <Tooltip 
                                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                    contentStyle={{ background: '#111315', border: '1px solid #2d3035', borderRadius: '8px' }}
                                />
                                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                    {stats.dailyOrders.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index === stats.dailyOrders.length - 1 ? '#00f3ff' : '#374151'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Orders List */}
                <div style={panelStyle}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Recent Orders</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {stats.recentOrders?.map((order, i) => (
                            <div key={i} style={orderRowStyle}>
                                <div>
                                    <p style={{ margin: 0, fontWeight: '600', fontSize: '0.9rem' }}>{order.user?.name || 'Guest'}</p>
                                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#6b7280' }}>ID: ...{order._id.slice(-6)}</p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ margin: 0, fontWeight: '700', color: '#fff', fontSize: '0.9rem' }}>₹{order.totalPrice?.toLocaleString('en-IN')}</p>
                                    <p style={{ 
                                        margin: 0, 
                                        fontSize: '0.7rem', 
                                        color: order.status === 'delivered' ? '#10b981' : 
                                               order.status === 'cancelled' || order.status === 'returned' ? '#ef4444' :
                                               order.status === 'cancel-pending' || order.status === 'return-pending' ? '#f59e0b' : '#fbbf24',
                                        textTransform: 'uppercase'
                                    }}>{order.status}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Link to="/admin/orders" style={{ display: 'block', textAlign: 'center', marginTop: '1.5rem', color: '#9ca3af', fontSize: '0.85rem' }}>
                        View All Orders
                    </Link>
                </div>
            </div>

            {/* Product-wise Sales Report Section */}
            <div style={{ ...panelStyle, marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showProductReport ? '1.5rem' : '0' }}>
                    <div>
                        <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Product-wise Sales Report</h3>
                        <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: '0.2rem' }}>Analyze performance of individual products.</p>
                    </div>
                    <button 
                        onClick={() => setShowProductReport(!showProductReport)}
                        style={{
                            background: showProductReport ? 'rgba(239, 68, 68, 0.1)' : 'rgba(0, 243, 255, 0.1)',
                            color: showProductReport ? '#ef4444' : '#00f3ff',
                            border: `1px solid ${showProductReport ? '#ef4444' : '#00f3ff'}`,
                            padding: '8px 20px',
                            borderRadius: '8px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            transition: 'all 0.2s'
                        }}
                    >
                        {showProductReport ? 'Hide Report ×' : 'Generate Product Report ↓'}
                    </button>
                </div>

                {showProductReport && (
                    <div style={{ paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                        <div className="table-responsive">
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '1px solid #2d3035' }}>
                                        <th style={{ padding: '1rem', color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase' }}>Product Name</th>
                                        <th style={{ padding: '1rem', color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase', textAlign: 'center' }}>Units Sold</th>
                                        <th style={{ padding: '1rem', color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase', textAlign: 'right' }}>Total Revenue</th>
                                        <th style={{ padding: '1rem', color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase', textAlign: 'right' }}>Performance</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stats.productSales?.map((product, idx) => (
                                        <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                            <td style={{ padding: '1rem', fontSize: '0.9rem', fontWeight: '500' }}>{product.name}</td>
                                            <td style={{ padding: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>{product.totalQty}</td>
                                            <td style={{ padding: '1rem', fontSize: '0.9rem', textAlign: 'right', color: '#10b981', fontWeight: '700' }}>₹{product.revenue.toLocaleString('en-IN')}</td>
                                            <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                <div style={{ height: '6px', width: '80px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', marginLeft: 'auto' }}>
                                                    <div style={{ 
                                                        width: `${Math.min(100, (product.revenue / stats.productSales[0].revenue) * 100)}%`, 
                                                        height: '100%', 
                                                        background: '#00f3ff', 
                                                        borderRadius: '10px' 
                                                    }}></div>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {(!stats.productSales || stats.productSales.length === 0) && (
                                        <tr>
                                            <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>No sales data available for products yet.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Styles
const cardStyle = {
    background: '#111315',
    padding: '1.5rem',
    borderRadius: '16px',
    border: '1px solid #2d3035',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
};

const cardLabelStyle = {
    margin: 0,
    fontSize: '0.85rem',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
};

const cardValueStyle = {
    margin: '0.5rem 0 0 0',
    fontSize: '1.75rem',
    fontWeight: '800'
};

const panelStyle = {
    background: '#111315',
    padding: '1.5rem',
    borderRadius: '16px',
    border: '1px solid #2d3035'
};

const orderRowStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem',
    background: 'rgba(255,255,255,0.02)',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.05)'
};

export default AdminDashboardPage;
