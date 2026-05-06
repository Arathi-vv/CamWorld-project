import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit2, Trash2 } from 'lucide-react';
import * as api from '../../api';

const AdminCategoryPage = () => {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCategories = async () => {
        try {
            const { data } = await api.fetchCategories();
            const categoryList = Array.isArray(data) ? data : (data.categories || []);
            setCategories(categoryList);
        } catch (error) {
            console.error('Fetch Categories error:', error);
            const message = error.response?.data?.message || 'Failed to connect to the server';
            alert(message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this category?')) {
            try {
                await api.deleteCategory(id);
                setCategories(prev => prev.filter(c => c._id !== id));
                alert('Category deleted successfully');
            } catch (err) {
                console.error(err);
                const message = err.response?.data?.message || 'Network error while deleting category';
                alert(message);
            }
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ margin: 0 }}>Category Management</h1>
                <button
                    onClick={() => navigate('/admin/categories/new')}
                    style={{
                        background: 'var(--primary)',
                        color: 'black',
                        border: 'none',
                        padding: '0.75rem 1.5rem',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                        cursor: 'pointer'
                    }}
                >
                    + Add Category
                </button>
            </div>

            {/* List */}
            <div className="glass-panel table-responsive" style={{ borderRadius: '8px', border: '1px solid #2d3035' }}>
                <table id="category-table" style={{ width: '100%', borderCollapse: 'collapse', color: '#e0e0e0', fontSize: '0.875rem' }}>
                    <thead>
                        <tr style={{ background: '#1a1d21', textAlign: 'left', borderBottom: '1px solid #2d3035' }}>
                            <th style={{ padding: '1rem', fontWeight: '600', color: '#9ca3af' }}>NAME</th>
                            <th style={{ padding: '1rem', fontWeight: '600', color: '#9ca3af' }}>ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.map(cat => (
                            <tr key={cat._id} style={{ borderBottom: '1px solid #2d3035' }}>
                                <td style={{ padding: '1rem', fontWeight: '500' }}>{cat.name}</td>
                                <td style={{ padding: '1rem' }}>
                                    <button
                                        onClick={() => navigate(`/admin/categories/${cat._id}/edit`)}
                                        className="action-icon-btn edit"
                                        title="Edit Category"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(cat._id)}
                                        className="action-icon-btn delete"
                                        title="Delete Category"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {categories.length === 0 && !loading && (
                            <tr>
                                <td colSpan="2" style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
                                    No categories found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminCategoryPage;
