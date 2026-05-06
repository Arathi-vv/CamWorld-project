import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, AlertTriangle, RefreshCw, ChevronUp, ChevronDown, Check, X } from 'lucide-react';
import * as api from '../../api';

const AdminInventoryPage = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('all'); // all, low, out
    const [updatingId, setUpdatingId] = useState(null);
    const [newStock, setNewStock] = useState({});

    const LOW_STOCK_THRESHOLD = 10;

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const { data } = await api.fetchProducts();
            const productList = Array.isArray(data) ? data : (data.products || []);
            setProducts(productList);
        } catch (err) {
            console.error('Error fetching inventory:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStock = async (id) => {
        const stockValue = parseInt(newStock[id]);
        if (isNaN(stockValue)) return;

        setUpdatingId(id);
        try {
            await api.updateAdminProduct(id, { stock: stockValue });
            setProducts(products.map(p => p._id === id ? { ...p, stock: stockValue } : p));
            setUpdatingId(null);
            // Clear input
            const updatedInputs = { ...newStock };
            delete updatedInputs[id];
            setNewStock(updatedInputs);
        } catch (err) {
            console.error('Update failed:', err);
            alert('Failed to update stock');
            setUpdatingId(null);
        }
    };

    const handleStockInputChange = (id, val) => {
        setNewStock({ ...newStock, [id]: val });
    };

    const filteredProducts = products.filter(p => {
        const nameMatch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
        const stock = p.stock || 0;
        
        if (filter === 'low') return nameMatch && stock > 0 && stock <= LOW_STOCK_THRESHOLD;
        if (filter === 'out') return nameMatch && stock === 0;
        return nameMatch;
    });

    const lowStockCount = products.filter(p => (p.stock || 0) <= LOW_STOCK_THRESHOLD && (p.stock || 0) > 0).length;
    const outOfStockCount = products.filter(p => (p.stock || 0) === 0).length;

    return (
        <div style={{ paddingBottom: '3rem' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '700', margin: 0 }}>Inventory Management</h1>
                <p style={{ color: '#9ca3af', marginTop: '0.4rem' }}>Monitor and control product stock levels effectively.</p>
            </div>

            {/* Stats Summary */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div style={statCardStyle('#10b981')}>
                    <div style={statLabelStyle}>Items in Stock</div>
                    <div style={statValueStyle}>{products.length - outOfStockCount}</div>
                </div>
                <div style={statCardStyle('#fbbf24')}>
                    <div style={statLabelStyle}>Low Stock Alert</div>
                    <div style={statValueStyle}>{lowStockCount}</div>
                </div>
                <div style={statCardStyle('#ef4444')}>
                    <div style={statLabelStyle}>Out of Stock</div>
                    <div style={statValueStyle}>{outOfStockCount}</div>
                </div>
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={searchContainerStyle}>
                    <Search size={18} style={{ color: '#6b7280' }} />
                    <input 
                        type="text" 
                        placeholder="Search products..." 
                        style={searchInputStyle}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', background: '#111315', padding: '4px', borderRadius: '12px', border: '1px solid #2d3035' }}>
                    <button onClick={() => setFilter('all')} style={filterBtnStyle(filter === 'all')}>All Items</button>
                    <button onClick={() => setFilter('low')} style={filterBtnStyle(filter === 'low')}>Low Stock</button>
                    <button onClick={() => setFilter('out')} style={filterBtnStyle(filter === 'out')}>Out of Stock</button>
                </div>

                <button onClick={fetchProducts} style={refreshBtnStyle}>
                    <RefreshCw size={16} className={loading ? 'spin' : ''} /> Refresh List
                </button>
            </div>

            {/* Inventory Table */}
            <div className="glass-panel" style={{ borderRadius: '20px', border: '1px solid #2d3035', overflow: 'hidden', background: '#111315' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: 'rgba(0,0,0,0.2)', borderBottom: '1px solid #2d3035' }}>
                            <th style={thStyle}>Product Details</th>
                            <th style={thStyle}>Brand / Category</th>
                            <th style={thStyle}>Current Stock</th>
                            <th style={thStyle}>Stock Alert</th>
                            <th style={{ ...thStyle, textAlign: 'right' }}>Update Stock</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && products.length === 0 ? (
                            <tr><td colSpan="5" style={{ padding: '4rem', textAlign: 'center', color: '#9ca3af' }}>Loading products...</td></tr>
                        ) : filteredProducts.length === 0 ? (
                            <tr><td colSpan="5" style={{ padding: '4rem', textAlign: 'center', color: '#9ca3af' }}>No items match your criteria.</td></tr>
                        ) : (
                            filteredProducts.map(p => {
                                const stock = p.stock || 0;
                                const isLow = stock > 0 && stock <= LOW_STOCK_THRESHOLD;
                                const isOut = stock === 0;

                                return (
                                    <tr key={p._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                        <td style={tdStyle}>
                                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                                <img src={p.images?.[0] || '/placeholder.png'} alt="" style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
                                                <div style={{ fontWeight: '600', color: '#fff' }}>{p.name}</div>
                                            </div>
                                        </td>
                                        <td style={tdStyle}>
                                            <div style={{ fontSize: '0.85rem', color: '#e0e0e0' }}>{p.brand}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{p.category}</div>
                                        </td>
                                        <td style={tdStyle}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{ fontSize: '1.1rem', fontWeight: '800', color: isOut ? '#ef4444' : isLow ? '#fbbf24' : '#10b981' }}>
                                                    {stock}
                                                </span>
                                                <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>units</span>
                                            </div>
                                        </td>
                                        <td style={tdStyle}>
                                            {isOut ? (
                                                <span style={alertBadgeStyle('#ef4444')}><X size={12} /> Out of Stock</span>
                                            ) : isLow ? (
                                                <span style={alertBadgeStyle('#fbbf24')}><AlertTriangle size={12} /> Low Stock</span>
                                            ) : (
                                                <span style={alertBadgeStyle('#10b981')}><Check size={12} /> Adequate</span>
                                            )}
                                        </td>
                                        <td style={{ ...tdStyle, textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ position: 'relative', width: '90px' }}>
                                                    <input 
                                                        type="number" 
                                                        placeholder={stock}
                                                        value={newStock[p._id] ?? ''}
                                                        onChange={(e) => handleStockInputChange(p._id, e.target.value)}
                                                        style={stockInputStyle}
                                                    />
                                                </div>
                                                <button 
                                                    onClick={() => handleUpdateStock(p._id)}
                                                    disabled={updatingId === p._id || newStock[p._id] === undefined}
                                                    style={updateBtnStyle(newStock[p._id] !== undefined)}
                                                >
                                                    {updatingId === p._id ? '...' : 'Update'}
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
    );
};

// Styles
const statCardStyle = (color) => ({
    background: '#111315',
    padding: '1.5rem',
    borderRadius: '16px',
    border: '1px solid #2d3035',
    borderLeft: `4px solid ${color}`
});

const statLabelStyle = { fontSize: '0.8rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' };
const statValueStyle = { fontSize: '1.8rem', fontWeight: '800', color: '#fff', marginTop: '0.5rem' };

const searchContainerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: '#111315',
    padding: '0 1rem',
    borderRadius: '12px',
    border: '1px solid #2d3035',
    flex: 1,
    maxWidth: '400px'
};

const searchInputStyle = {
    background: 'transparent',
    border: 'none',
    padding: '12px 0',
    color: '#fff',
    width: '100%',
    outline: 'none'
};

const filterBtnStyle = (active) => ({
    padding: '8px 16px',
    borderRadius: '8px',
    border: 'none',
    background: active ? 'var(--primary)' : 'transparent',
    color: active ? '#000' : '#9ca3af',
    fontWeight: '700',
    fontSize: '0.8rem',
    cursor: 'pointer',
    transition: 'all 0.2s'
});

const refreshBtnStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'transparent',
    border: '1px solid #2d3035',
    color: '#9ca3af',
    padding: '10px 16px',
    borderRadius: '12px',
    fontSize: '0.85rem',
    fontWeight: '600',
    cursor: 'pointer'
};

const thStyle = { padding: '1.25rem 1.5rem', fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: '700' };
const tdStyle = { padding: '1.25rem 1.5rem', verticalAlign: 'middle' };

const alertBadgeStyle = (color) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '4px 10px',
    borderRadius: '50px',
    background: `${color}15`,
    color: color,
    fontSize: '0.7rem',
    fontWeight: '800',
    textTransform: 'uppercase'
});

const stockInputStyle = {
    width: '100%',
    background: 'rgba(0,0,0,0.3)',
    border: '1px solid #2d3035',
    borderRadius: '8px',
    padding: '8px 12px',
    color: '#fff',
    fontSize: '0.9rem',
    outline: 'none',
    textAlign: 'center'
};

const updateBtnStyle = (active) => ({
    padding: '8px 16px',
    borderRadius: '8px',
    background: active ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
    color: active ? '#000' : '#6b7280',
    border: 'none',
    fontWeight: '700',
    fontSize: '0.8rem',
    cursor: active ? 'pointer' : 'default',
    transition: 'all 0.2s'
});

export default AdminInventoryPage;
