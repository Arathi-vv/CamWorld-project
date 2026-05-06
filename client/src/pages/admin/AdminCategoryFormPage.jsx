import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const AdminCategoryFormPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditing = !!id;

    const [category, setCategory] = useState({ name: '', description: '' });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [initialLoading, setInitialLoading] = useState(isEditing);

    const getAuthHeaders = () => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        if (!userInfo?.token) {
            throw new Error('Admin login required');
        }
        return { Authorization: `Bearer ${userInfo.token}` };
    };

    useEffect(() => {
        if (isEditing) {
            const fetchCategory = async () => {
                try {
                    const res = await fetch(`/api/admin/categories`, {
                        headers: getAuthHeaders()
                    });
                    if (!res.ok) {
                        throw new Error('Failed to fetch categories');
                    }
                    const data = await res.json();
                    if (Array.isArray(data)) {
                        const existingCat = data.find(c => c._id === id);
                        if (existingCat) {
                            setCategory({ name: existingCat.name, description: existingCat.description || '' });
                        } else {
                            setMessage('Category not found.');
                        }
                    }
                } catch (error) {
                    console.error('Error fetching category:', error);
                    setMessage('Failed to load category.');
                } finally {
                    setInitialLoading(false);
                }
            };
            fetchCategory();
        }
    }, [id, isEditing]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        if (category.name.trim().length < 3) {
            setMessage('Category name must be at least 3 characters long.');
            return;
        }

        setLoading(true);

        try {
            const generatedSlug = category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

            const url = isEditing
                ? `/api/admin/categories/${id}`
                : '/api/admin/categories';
            const method = isEditing ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeaders()
                },
                body: JSON.stringify({ ...category, slug: generatedSlug })
            });

            if (res.ok) {
                setMessage(isEditing ? 'Category updated successfully!' : 'Category created successfully!');
                setTimeout(() => {
                    navigate('/admin/categories');
                }, 1000);
            } else {
                const data = await res.json().catch(() => ({}));
                setMessage(data.message || (isEditing ? 'Failed to update category' : 'Failed to create category'));
            }
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    if (initialLoading) {
        return <div style={{ color: 'white' }}>Loading...</div>;
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ color: 'white' }}>{isEditing ? 'Edit Category' : 'Add New Category'}</h1>
                <button
                    onClick={() => navigate('/admin/categories')}
                    style={{
                        padding: '0.5rem 1rem',
                        background: 'transparent',
                        color: '#9ca3af',
                        border: '1px solid #374151',
                        borderRadius: '6px',
                        cursor: 'pointer'
                    }}
                >
                    Back to Categories
                </button>
            </div>

            <div className="glass-panel" style={{ padding: '2rem', borderRadius: '8px', border: '1px solid #2d3035', maxWidth: '600px' }}>
                {message && <div style={{ padding: '1rem', background: message.includes('success') ? '#042f2e' : '#450a0a', color: message.includes('success') ? '#34d399' : '#f87171', borderRadius: '6px', marginBottom: '1rem' }}>{message}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.5rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: '#9ca3af' }}>Category Name *</label>
                        <input
                            type="text"
                            required
                            value={category.name}
                            onChange={(e) => setCategory({ ...category, name: e.target.value })}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid #374151', background: '#111315', color: 'white' }}
                            placeholder="e.g. Action Cameras"
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: '#9ca3af' }}>Description (Optional)</label>
                        <textarea
                            value={category.description}
                            onChange={(e) => setCategory({ ...category, description: e.target.value })}
                            rows={4}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid #374151', background: '#111315', color: 'white', resize: 'vertical' }}
                            placeholder="Enter short description..."
                        />
                    </div>

                    <button type="submit" disabled={loading} style={{
                        background: 'var(--primary)',
                        color: 'black',
                        border: 'none',
                        padding: '1rem',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        marginTop: '1rem'
                    }}>
                        {loading ? 'Saving...' : (isEditing ? 'Update Category' : 'Create Category')}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminCategoryFormPage;
