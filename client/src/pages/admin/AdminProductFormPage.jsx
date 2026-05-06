import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as api from '../../api';

const AdminProductFormPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;

    const [formData, setFormData] = useState({
        name: '',
        price: '',
        description: '',
        images: [],
        brand: '',
        category: '',
        countInStock: 0,
        manualUrl: '',
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo || userInfo.role !== 'admin') {
            navigate('/admin-login');
            return;
        }

        fetchCategories();
        if (isEdit) {
            fetchProduct();
        }
    }, [id, isEdit, navigate]);

    const fetchCategories = async () => {
        try {
            const { data } = await api.fetchCategories();
            const categoryList = Array.isArray(data) ? data : (data.categories || []);
            setCategories(categoryList);
            if (!isEdit && categoryList.length > 0) {
                setFormData(prev => ({ ...prev, category: categoryList[0].name }));
            }
        } catch (error) {
            console.error('Failed to fetch categories:', error);
        }
    };

    const fetchProduct = async () => {
        try {
            const { data } = await api.fetchProductById(id);
            setFormData({
                name: data.name || '',
                price: data.price || '',
                description: data.description || '',
                images: data.images || [],
                brand: data.brand || '',
                category: data.category || '',
                countInStock: Number(data.stock || 0),
                manualUrl: data.manualUrl || ''
            });
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const [uploading, setUploading] = useState(false);

    const uploadFileHandler = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formDataObj = new FormData();
        formDataObj.append('image', file);
        setUploading(true);
        setError('');

        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const res = await fetch('/api/upload', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`
                },
                body: formDataObj
            });
            
            if (res.ok) {
                const path = await res.text();
                setFormData({ ...formData, images: [...formData.images, path] });
            } else {
                const errorData = await res.json();
                setError(errorData.message || 'Upload failed');
            }
        } catch (error) {
            console.error(error);
            setError('Error uploading image');
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.name.trim().length < 3) {
            setError('Product name must be at least 3 characters.');
            return;
        }
        if (Number(formData.price) <= 0) {
            setError('Price must be greater than 0.');
            return;
        }
        if (Number(formData.countInStock) < 0) {
            setError('Stock cannot be negative.');
            return;
        }
        if (!formData.images || formData.images.length === 0) {
            setError('At least one product image is required.');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                name: formData.name,
                price: Number(formData.price),
                description: formData.description,
                brand: formData.brand,
                category: formData.category,
                stock: Number(formData.countInStock),
                images: formData.images,
                manualUrl: formData.manualUrl
            };

            if (isEdit) {
                await api.updateAdminProduct(id, payload);
            } else {
                await api.createAdminProduct(payload);
            }
            navigate('/admin/products');
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem', gap: '1rem' }}>
                <button onClick={() => navigate('/admin/products')} style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '1.2rem' }}>
                    &larr;
                </button>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '600' }}>{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
            </div>

            <div className="glass-panel" style={{ padding: '2rem', borderRadius: '12px', border: '1px solid #2d3035', maxWidth: '800px' }}>
                {error && <div style={{ color: '#ef4444', marginBottom: '1rem', background: 'rgba(239, 68, 68, 0.1)', padding: '10px', borderRadius: '4px' }}>{error}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: '#9ca3af' }}>Product Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            style={inputStyle}
                        />
                    </div>

                    <div className="grid-2-cols">
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#9ca3af' }}>Price (₹)</label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                required
                                style={inputStyle}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#9ca3af' }}>Stock Count</label>
                            <input
                                type="number"
                                name="countInStock"
                                value={formData.countInStock}
                                onChange={handleChange}
                                required
                                style={inputStyle}
                            />
                        </div>
                    </div>

                    <div className="grid-2-cols">
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#9ca3af' }}>Brand</label>
                            <input
                                type="text"
                                name="brand"
                                value={formData.brand}
                                onChange={handleChange}
                                required
                                style={inputStyle}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#9ca3af' }}>Category</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                style={inputStyle}
                            >
                                {categories.length > 0 ? (
                                    categories.map((cat) => (
                                        <option key={cat._id} value={cat.name}>{cat.name}</option>
                                    ))
                                ) : (
                                    <option value="Uncategorized">Loading Categories...</option>
                                )}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '1rem', color: '#9ca3af' }}>Product Images</label>
                        
                        {/* Image Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                            {formData.images && formData.images.map((img, idx) => (
                                <div key={idx} style={{ position: 'relative', width: '120px', height: '120px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--primary)' }}>
                                    <img src={img} alt={`Preview ${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    <button 
                                        type="button"
                                        onClick={() => {
                                            const newImages = formData.images.filter((_, i) => i !== idx);
                                            setFormData({ ...formData, images: newImages });
                                        }}
                                        style={{
                                            position: 'absolute', top: '5px', right: '5px',
                                            background: '#ef4444', color: 'white', border: 'none',
                                            borderRadius: '50%', width: '20px', height: '20px',
                                            fontSize: '12px', cursor: 'pointer', display: 'flex',
                                            alignItems: 'center', justifyContent: 'center'
                                        }}
                                    >✕</button>
                                </div>
                            ))}
                            
                            {/* Upload Placeholder */}
                            <div 
                                onClick={() => document.getElementById('image-file').click()}
                                style={{
                                    width: '120px', height: '120px', borderRadius: '8px',
                                    border: '2px dashed #2d3035', display: 'flex',
                                    flexDirection: 'column', alignItems: 'center',
                                    justifyContent: 'center', cursor: 'pointer',
                                    background: 'rgba(255,255,255,0.02)', transition: 'all 0.3s'
                                }}
                            >
                                <span style={{ fontSize: '1.5rem' }}>➕</span>
                                <span style={{ fontSize: '0.7rem', color: '#9ca3af', marginTop: '4px' }}>ADD IMAGE</span>
                            </div>
                        </div>

                        <input
                            type="file"
                            id="image-file"
                            onChange={uploadFileHandler}
                            style={{ display: 'none' }}
                            accept="image/*"
                            multiple
                        />

                        {uploading && <p style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 'bold' }}>UPLOADING IMAGE...</p>}
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: '#9ca3af' }}>Description (Optional)</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="5"
                            style={{ ...inputStyle, resize: 'vertical' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: '#9ca3af' }}>Manual / Datasheet URL</label>
                        <input
                            type="text"
                            name="manualUrl"
                            value={formData.manualUrl}
                            onChange={handleChange}
                            placeholder="e.g. https://hikvision.com/datasheet.pdf"
                            style={inputStyle}
                        />
                    </div>

                    <button type="submit" disabled={loading} style={{
                        marginTop: '1rem',
                        padding: '14px',
                        background: 'var(--primary)',
                        color: '#000',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: 'bold',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.7 : 1
                    }}>
                        {loading ? 'Saving...' : (isEdit ? 'Update Product' : 'Create Product')}
                    </button>
                </form>
            </div>
            
            <style jsx="true">{`
                .grid-2-cols {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1.5rem;
                }
                @media (max-width: 600px) {
                    .grid-2-cols {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
        </div>
    );
};

const inputStyle = {
    width: '100%',
    padding: '12px',
    background: '#111315',
    border: '1px solid #2d3035',
    color: '#fff',
    borderRadius: '8px',
    outline: 'none'
};

export default AdminProductFormPage;
