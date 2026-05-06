import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit2, Trash2, LayoutGrid, List } from 'lucide-react';
import * as api from '../api';

const AdminProductListPage = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [selectedProducts, setSelectedProducts] = useState([]);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo || userInfo.role !== 'admin') {
            navigate('/admin-login');
            return;
        }

        const fetchProducts = async () => {
            setLoading(true);
            setError('');
            try {
                const { data } = await api.fetchProducts();
                const productList = Array.isArray(data) ? data : (data.products || []);
                setProducts(productList);
            } catch (err) {
                console.error('Admin: Error fetching products:', err);
                setError(err.response?.data?.message || 'Failed to load products');
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [navigate]);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await api.deleteAdminProduct(id);
                setProducts((prev) => prev.filter((product) => product._id !== id));
                setSelectedProducts((prev) => prev.filter((item) => item !== id));
            } catch (err) {
                console.error(err);
                alert(`Error: ${err.response?.data?.message || err.message}`);
            }
        }
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedProducts(products.map(p => p._id));
        } else {
            setSelectedProducts([]);
        }
    };

    const handleSelectItem = (id) => {
        if (selectedProducts.includes(id)) {
            setSelectedProducts(selectedProducts.filter(item => item !== id));
        } else {
            setSelectedProducts([...selectedProducts, id]);
        }
    };

    const handleBulkDelete = async () => {
        if (window.confirm(`Are you sure you want to delete ${selectedProducts.length} selected products?`)) {
            try {
                let successCount = 0;
                let failCount = 0;
                const deletedIds = [];

                for (const id of selectedProducts) {
                    try {
                        await api.deleteAdminProduct(id);
                        successCount++;
                        deletedIds.push(id);
                    } catch (err) {
                        console.error(`Error deleting product ${id}:`, err);
                        failCount++;
                    }
                }

                if (successCount > 0 || failCount > 0) {
                    alert(`Deletion Summary:\n- Success: ${successCount}\n- Failed: ${failCount}\n${failCount > 0 ? 'Some items could not be deleted.' : 'All selected items removed.'}`);
                    if (deletedIds.length > 0) {
                        setProducts((prev) => prev.filter((product) => !deletedIds.includes(product._id)));
                        setSelectedProducts((prev) => prev.filter((id) => !deletedIds.includes(id)));
                    }
                }
            } catch (err) {
                console.error(err);
                alert(`Error: ${err.message}`);
            }
        }
    };

    if (loading) {
        return <div style={{ color: '#fff', padding: '2rem' }}>Loading products...</div>;
    }

    return (
        <div style={{ paddingBottom: '2rem' }}>
            {error && (
                <div style={{ marginBottom: '1.2rem', padding: '0.9rem 1rem', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.08)', color: '#fca5a5' }}>
                    {error}
                </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ background: '#111315', padding: '16px 24px', borderRadius: '12px', border: '1px solid #2d3035', color: '#e0e0e0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                        <span style={{ color: '#9ca3af', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '4px' }}>Total Products</span>
                        <span style={{ fontWeight: '800', color: 'var(--primary)', fontSize: '1.5rem', fontFamily: 'var(--font-heading)' }}>{products.length}</span>
                    </div>

                    <div style={{ display: 'flex', background: '#111315', padding: '4px', borderRadius: '12px', border: '1px solid #2d3035' }}>
                        <button 
                            onClick={() => setViewMode('grid')}
                            style={{
                                padding: '10px',
                                borderRadius: '8px',
                                background: viewMode === 'grid' ? 'var(--primary)' : 'transparent',
                                color: viewMode === 'grid' ? '#000' : '#9ca3af',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                transition: 'all 0.3s'
                            }}
                            title="Grid View"
                        >
                            <LayoutGrid size={20} />
                        </button>
                        <button 
                            onClick={() => setViewMode('table')}
                            style={{
                                padding: '10px',
                                borderRadius: '8px',
                                background: viewMode === 'table' ? 'var(--primary)' : 'transparent',
                                color: viewMode === 'table' ? '#000' : '#9ca3af',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                transition: 'all 0.3s'
                            }}
                            title="List View"
                        >
                            <List size={20} />
                        </button>
                    </div>

                    {selectedProducts.length > 0 && (
                        <button
                            onClick={handleBulkDelete}
                            style={{
                                background: '#ef4444',
                                color: 'white',
                                border: 'none',
                                padding: '12px 24px',
                                fontWeight: '700',
                                borderRadius: '12px',
                                cursor: 'pointer',
                                fontSize: '0.85rem'
                            }}>
                            Delete Selected ({selectedProducts.length})
                        </button>
                    )}
                </div>

                <button
                    onClick={() => navigate('/admin/products/new')}
                    style={{
                        background: 'var(--primary)',
                        color: 'black',
                        border: 'none',
                        padding: '12px 28px',
                        fontWeight: '800',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        transition: 'all 0.3s',
                        boxShadow: '0 4px 15px rgba(0, 225, 255, 0.2)'
                    }}
                    onMouseEnter={e => e.target.style.transform = 'translateY(-2px)'}
                    onMouseLeave={e => e.target.style.transform = 'translateY(0)'}
                >
                    + Add New Product
                </button>
            </div>

            {viewMode === 'grid' ? (
                /* Grid View (Cards) */
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '2rem'
                }}>
                    {products.map(product => {
                        const stock = product.countInStock ?? product.stock ?? 0;
                        return (
                            <div key={product._id} className="glass-panel" style={{
                                borderRadius: '24px',
                                overflow: 'hidden',
                                background: 'rgba(255, 255, 255, 0.03)',
                                border: '1px solid #2d3035',
                                transition: 'all 0.3s ease',
                                position: 'relative',
                                display: 'flex',
                                flexDirection: 'column'
                            }}>
                                <div style={{ height: '220px', margin: '12px', borderRadius: '18px', overflow: 'hidden', position: 'relative' }}>
                                    <img
                                        src={product.images && product.images[0] ? product.images[0] : '/placeholder.png'}
                                        alt={product.name}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        onError={(e) => e.target.src = '/placeholder.png'}
                                    />
                                    <div style={{
                                        position: 'absolute', top: '12px', left: '12px',
                                        background: stock > 0 ? 'rgba(16, 185, 129, 0.9)' : 'rgba(239, 68, 68, 0.9)',
                                        color: '#fff', padding: '4px 10px', borderRadius: '8px', fontSize: '0.7rem', fontWeight: '700', backdropFilter: 'blur(4px)'
                                    }}>
                                        {stock > 0 ? `IN STOCK (${stock})` : 'OUT OF STOCK'}
                                    </div>
                                </div>
                                <div style={{ padding: '0.5rem 1.5rem 1.5rem 1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#fff', marginBottom: '0.75rem', lineHeight: '1.4' }}>{product.name}</h3>
                                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', color: '#9ca3af', fontSize: '0.85rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span>🏷️</span>{product.category}</div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span>🏢</span>{product.brand}</div>
                                    </div>
                                    <p style={{ fontSize: '0.9rem', color: '#9ca3af', marginBottom: '1.5rem', lineHeight: '1.5', flex: 1, display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{product.description}</p>
                                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ color: '#10b981', fontSize: '1.5rem', fontWeight: '800' }}>₹{product.price.toLocaleString('en-IN')}</div>
                                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                                            <button onClick={() => navigate(`/admin/products/${product._id}/edit`)} className="action-icon-btn edit" style={{ width: '40px', height: '40px', borderRadius: '12px' }}><Edit2 size={18} /></button>
                                            <button onClick={() => handleDelete(product._id)} className="action-icon-btn delete" style={{ width: '40px', height: '40px', borderRadius: '12px' }}><Trash2 size={18} /></button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                /* Table View (List) */
                <div className="table-responsive" style={{ background: '#111315', borderRadius: '20px', border: '1px solid #2d3035', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', color: '#e0e0e0', fontSize: '0.875rem' }}>
                        <thead>
                            <tr style={{ background: '#1a1d21', textAlign: 'left', borderBottom: '1px solid #2d3035' }}>
                                <th style={{ padding: '1rem', width: '40px' }}><input type="checkbox" onChange={handleSelectAll} checked={products.length > 0 && selectedProducts.length === products.length} /></th>
                                <th style={{ padding: '1.25rem 1.5rem', fontWeight: '700', color: '#9ca3af', fontSize: '0.7rem', textTransform: 'uppercase' }}>Product</th>
                                <th style={{ padding: '1.25rem 1.5rem', fontWeight: '700', color: '#9ca3af', fontSize: '0.7rem', textTransform: 'uppercase' }}>Category/Brand</th>
                                <th style={{ padding: '1.25rem 1.5rem', fontWeight: '700', color: '#9ca3af', fontSize: '0.7rem', textTransform: 'uppercase' }}>Price</th>
                                <th style={{ padding: '1.25rem 1.5rem', fontWeight: '700', color: '#9ca3af', fontSize: '0.7rem', textTransform: 'uppercase' }}>Stock</th>
                                <th style={{ padding: '1.25rem 1.5rem', fontWeight: '700', color: '#9ca3af', fontSize: '0.7rem', textTransform: 'uppercase' }}>Status</th>
                                <th style={{ padding: '1.25rem 1.5rem', fontWeight: '700', color: '#9ca3af', fontSize: '0.7rem', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(product => {
                                const stock = product.countInStock ?? product.stock ?? 0;
                                return (
                                    <tr key={product._id} style={{ borderBottom: '1px solid #2d3035' }}>
                                        <td style={{ padding: '1.2rem 1rem' }}><input type="checkbox" checked={selectedProducts.includes(product._id)} onChange={() => handleSelectItem(product._id)} /></td>
                                        <td style={{ padding: '1.2rem 1.5rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                <img src={product.images && product.images[0] ? product.images[0] : '/placeholder.png'} style={{ width: '45px', height: '45px', borderRadius: '10px', objectFit: 'cover', border: '1px solid #2d3035' }} alt="" />
                                                <span style={{ fontWeight: '600' }}>{product.name}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1.2rem 1.5rem' }}>
                                            <div style={{ fontSize: '0.85rem' }}>{product.category}</div>
                                            <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{product.brand}</div>
                                        </td>
                                        <td style={{ padding: '1.2rem 1.5rem', fontWeight: '800', color: 'var(--primary)' }}>₹{product.price.toLocaleString('en-IN')}</td>
                                        <td style={{ padding: '1.2rem 1.5rem' }}>{stock}</td>
                                        <td style={{ padding: '1.2rem 1.5rem' }}>
                                            <span style={{ 
                                                background: stock > 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', 
                                                color: stock > 0 ? '#10b981' : '#ef4444', 
                                                padding: '4px 10px', borderRadius: '50px', fontSize: '0.65rem', fontWeight: '800', textTransform: 'uppercase' 
                                            }}>
                                                {stock > 0 ? 'In Stock' : 'Out of Stock'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1.2rem 1.5rem', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                <button onClick={() => navigate(`/admin/products/${product._id}/edit`)} className="action-icon-btn edit" style={{ width: '32px', height: '32px' }}><Edit2 size={14} /></button>
                                                <button onClick={() => handleDelete(product._id)} className="action-icon-btn delete" style={{ width: '32px', height: '32px' }}><Trash2 size={14} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AdminProductListPage;
