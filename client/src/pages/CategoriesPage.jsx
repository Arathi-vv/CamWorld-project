import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Grid, ArrowRight, Eye } from 'lucide-react';
import * as api from '../api';

const CategoriesPage = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                // Fetch categories from the admin endpoint or derive from products
                // For a public page, let's fetch all products and extract categories 
                // OR use a public category endpoint if it exists.
                // Let's check if there's a public categories endpoint.
                
                // Currently, adminRoutes has /admin/categories (protected).
                // I should add a public /api/categories endpoint.
                
                const { data } = await api.fetchProducts();
                const products = Array.isArray(data) ? data : (data.products || []);
                const uniqueCats = [...new Set(products.map(p => p.category))].filter(Boolean);
                
                const catData = uniqueCats.map(name => ({
                    name,
                    count: products.filter(p => p.category === name).length,
                    description: `High-quality ${name} solutions for your security needs.`,
                    image: products.find(p => p.category === name)?.images?.[0]
                }));
                
                setCategories(catData);
            } catch (error) {
                console.error('Fetch Categories error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    return (
        <div style={{ paddingTop: '120px', minHeight: '100vh', background: '#05070a', color: '#fff', paddingBottom: '6rem' }}>
            <div className="container" style={{ maxWidth: '1200px' }}>
                <header style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: '950', letterSpacing: '-2px', textTransform: 'uppercase', color: '#fff' }}>
                        EXPLORE <span style={{ color: '#00e1ff' }}>CATEGORIES</span>
                    </h1>
                    <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem', marginTop: '1rem', maxWidth: '600px', margin: '1rem auto' }}>
                        Browse our extensive range of security solutions by category.
                    </p>
                </header>

                {loading ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <div key={i} style={{ height: '300px', background: 'rgba(255,255,255,0.02)', borderRadius: '24px', animation: 'pulse 2s infinite' }}></div>)}
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2.5rem' }}>
                        {categories.map((cat, i) => (
                            <Link 
                                to={`/products?category=${cat.name}`} 
                                key={i} 
                                style={{ textDecoration: 'none', color: 'inherit' }}
                            >
                                <div className="glass-panel" style={{
                                    borderRadius: '32px',
                                    overflow: 'hidden',
                                    background: 'rgba(15, 23, 42, 0.4)',
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                                    height: '100%',
                                    position: 'relative',
                                    group: 'true'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-10px) scale(1.02)';
                                    e.currentTarget.style.borderColor = 'rgba(0, 225, 255, 0.3)';
                                    e.currentTarget.style.boxShadow = '0 30px 60px rgba(0,0,0,0.4), 0 0 20px rgba(0, 225, 255, 0.1)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'none';
                                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                                >
                                    <div style={{ height: '200px', position: 'relative', overflow: 'hidden' }}>
                                        <img 
                                            src={cat.image || '/placeholder-category.png'} 
                                            alt={cat.name} 
                                            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: '0.6s' }}
                                        />
                                        <div style={{
                                            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                                            background: 'linear-gradient(to bottom, transparent, rgba(5, 7, 10, 0.9))'
                                        }}></div>
                                        <div style={{
                                            position: 'absolute', top: '20px', right: '20px',
                                            background: 'rgba(0, 225, 255, 0.15)',
                                            backdropFilter: 'blur(10px)',
                                            color: '#00e1ff',
                                            padding: '6px 14px',
                                            borderRadius: '50px',
                                            fontSize: '0.75rem',
                                            fontWeight: '800',
                                            border: '1px solid rgba(0, 225, 255, 0.2)'
                                        }}>
                                            {cat.count} PRODUCTS
                                        </div>
                                    </div>
                                    <div style={{ padding: '2rem' }}>
                                        <h3 style={{ fontSize: '1.6rem', fontWeight: '800', marginBottom: '1rem', color: '#fff' }}>{cat.name}</h3>
                                        <p style={{ color: 'var(--text-dim)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2rem' }}>{cat.description}</p>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#00e1ff', fontWeight: '800', fontSize: '0.85rem', letterSpacing: '1px' }}>
                                            VIEW COLLECTION <ArrowRight size={16} />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
            <style>{`
                @keyframes pulse {
                    0%, 100% { opacity: 0.5; }
                    50% { opacity: 0.8; }
                }
                .glass-panel:hover img {
                    transform: scale(1.1);
                }
            `}</style>
        </div>
    );
};

export default CategoriesPage;
