import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { Search, ChevronDown, SlidersHorizontal, ShoppingBag, X, Check, Filter } from 'lucide-react';
import * as api from '../api';

const ProductPage = () => {
    const location = useLocation();
    const [products, setProducts] = useState([]);
    const [wishlistIds, setWishlistIds] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Filters State
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const [priceRange, setPriceRange] = useState(150000);
    const [sortBy, setSortBy] = useState('newest');

    // UI State for Drops
    const [openDropdown, setOpenDropdown] = useState(null); // 'category' or 'price' or 'sort'
    const [categories, setCategories] = useState(['All']);
    const dropdownRef = useRef(null);

    // Close on click outside
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const catParam = params.get('category');
        if (catParam) {
            setActiveCategory(catParam);
        }
        
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setOpenDropdown(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    useEffect(() => {
        const fetchAllData = async () => {
            setIsLoading(true);
            try {
                // Fetch products
                const { data } = await api.fetchProducts();
                const productList = Array.isArray(data) ? data : (data.products || []);
                setProducts(productList);

                const uniqueCategories = ['All', ...new Set(productList.map(p => p.category).filter(Boolean))];
                setCategories(uniqueCategories);
                if (productList.length > 0) {
                    const maxP = Math.max(...productList.map(p => p.price));
                    setPriceRange(maxP > 0 ? maxP : 150000);
                }

                // Fetch wishlist if logged in
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                if (userInfo) {
                    const { data: wishlistItems } = await api.fetchWishlist();
                    setWishlistIds(wishlistItems.map(p => String(p._id)));
                }
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchAllData();
    }, []);

    const filteredProducts = useMemo(() => {
        let result = [...products];
        if (searchQuery) result = result.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
        if (activeCategory !== 'All') result = result.filter(p => p.category === activeCategory);
        result = result.filter(p => p.price <= priceRange);

        if (sortBy === 'price-low') result.sort((a, b) => a.price - b.price);
        else if (sortBy === 'price-high') result.sort((a, b) => b.price - a.price);
        else result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        return result;
    }, [products, searchQuery, activeCategory, priceRange, sortBy]);

    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    const currentItems = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const toggleDrop = (id) => setOpenDropdown(openDropdown === id ? null : id);

    return (
        <div style={{ paddingTop: '120px', minHeight: '100vh', background: 'transparent', color: '#fff', paddingBottom: '6rem' }}>
            <div className="container" style={{ maxWidth: '1200px' }}>

                {/* 1. HEADER */}
                <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
                    <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: '950', letterSpacing: '-2px', textTransform: 'uppercase', color: '#fff' }}>
                        OUR <span style={{ color: '#00e1ff' }}>PRODUCTS</span>
                    </h1>
                    <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem', marginTop: '1rem' }}>Find the perfect security solution for your needs.</p>
                </header>

                {/* 2. SEARCH & FILTER BAR */}
                <div style={{ 
                    background: 'rgba(255,255,255,0.02)', 
                    border: '1px solid rgba(255,255,255,0.05)', 
                    borderRadius: '24px', 
                    padding: '1.5rem',
                    marginBottom: '3rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '1.5rem',
                    backdropFilter: 'blur(20px)',
                    position: 'relative',
                    zIndex: 40
                }}>
                    {/* Search Field */}
                    <div style={{ flex: 2, minWidth: '300px', position: 'relative' }}>
                        <Search size={20} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                        <input 
                            type="text" 
                            placeholder="Search security systems..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '14px 14px 14px 45px',
                                background: 'rgba(0,0,0,0.3)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '14px',
                                color: '#fff',
                                outline: 'none',
                                fontSize: '0.95rem'
                            }}
                        />
                    </div>

                    {/* Filter Drops */}
                    <div ref={dropdownRef} style={{ display: 'flex', gap: '1rem', flex: 1, minWidth: '300px' }}>
                        {/* Category Drop */}
                        <div style={{ position: 'relative', flex: 1 }}>
                            <button 
                                onClick={() => toggleDrop('category')}
                                style={{
                                    width: '100%', padding: '14px 20px', background: 'rgba(255,255,255,0.03)',
                                    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', color: '#fff',
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer',
                                    textAlign: 'left'
                                }}
                            >
                                <span style={{ fontSize: '0.9rem' }}>{activeCategory}</span>
                                <ChevronDown size={16} />
                            </button>
                            {openDropdown === 'category' && (
                                <div
                                    className="category-dropdown-menu"
                                    style={{
                                        position: 'absolute',
                                        top: '110%',
                                        left: 0,
                                        right: 0,
                                        background: '#060d1a',
                                        border: '1px solid rgba(100, 116, 139, 0.45)',
                                        borderRadius: '14px',
                                        zIndex: 5000,
                                        padding: '10px',
                                        boxShadow: '0 22px 48px rgba(0,0,0,0.55)',
                                        maxHeight: '320px',
                                        overflowY: 'auto'
                                    }}
                                >
                                    {categories.map(cat => (
                                        <button
                                            key={cat}
                                            onClick={() => { setActiveCategory(cat); setOpenDropdown(null); }}
                                            style={{
                                                width: '100%',
                                                textAlign: 'left',
                                                padding: '10px 15px',
                                                borderRadius: '8px',
                                                cursor: 'pointer',
                                                background: activeCategory === cat ? 'rgba(0,225,255,0.12)' : 'transparent',
                                                color: activeCategory === cat ? '#00e1ff' : '#e5e7eb',
                                                border: 'none',
                                                fontSize: '0.95rem',
                                                lineHeight: 1.35
                                            }}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Price Filter Drop */}
                        <div style={{ position: 'relative', flex: 1 }}>
                            <button 
                                onClick={() => toggleDrop('price')}
                                style={{
                                    width: '100%', padding: '14px 20px', background: 'rgba(255,255,255,0.03)',
                                    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', color: '#fff',
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer'
                                }}
                            >
                                <span style={{ fontSize: '0.9rem' }}>Under ₹{priceRange.toLocaleString()}</span>
                                <Filter size={16} />
                            </button>
                            {openDropdown === 'price' && (
                                <div style={{ position: 'absolute', top: '110%', right: 0, width: '250px', background: '#0a0f1a', border: '1px solid #1e293b', borderRadius: '14px', zIndex: 5000, padding: '20px', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>
                                    <label style={{ fontSize: '0.8rem', color: '#64748b', display: 'block', marginBottom: '15px' }}>Price Range: ₹0 - ₹{priceRange.toLocaleString()}</label>
                                    <input 
                                        type="range" min="0" max="250000" step="1000"
                                        value={priceRange} onChange={(e) => setPriceRange(Number(e.target.value))}
                                        style={{ width: '100%', height: '4px', background: '#1e293b', appearance: 'none', borderRadius: '5px', outline: 'none' }}
                                    />
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', fontSize: '0.70rem' }}>
                                        <span>₹0</span>
                                        <span>₹250K+</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 3. PRODUCTS GRID */}
                {isLoading ? (
                    <div className="product-grid">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <div key={i} style={{ height: '400px', background: 'rgba(255,255,255,0.02)', borderRadius: '24px', animation: 'pulse 2s infinite' }}></div>)}
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '8rem 2rem' }}>
                        <ShoppingBag size={64} color="var(--primary)" style={{ marginBottom: '2rem', opacity: 0.3 }} />
                        <h2 style={{ color: '#fff', fontSize: '2rem' }}>Empty Results</h2>
                        <button onClick={() => { setSearchQuery(''); setActiveCategory('All'); setPriceRange(150000); }} style={{ marginTop: '2rem', padding: '12px 30px', background: 'var(--primary)', color: '#000', border: 'none', borderRadius: '50px', fontWeight: '900', cursor: 'pointer' }}>BROWSE ALL</button>
                    </div>
                ) : (
                    <>
                        <div className="product-grid">
                            {currentItems.map((p) => {
                                const isWishlisted = wishlistIds.includes(String(p._id));
                                return (
                                    <ProductCard 
                                        key={p._id} 
                                        {...p} 
                                        title={p.name} 
                                        image={p.images?.[0]} 
                                        isWishlisted={isWishlisted}
                                    />
                                );
                            })}
                        </div>

                        {/* 4. PAGINATION */}
                        {totalPages > 1 && (
                            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '6rem' }}>
                                {[...Array(totalPages)].map((_, i) => (
                                    <button
                                        key={i + 1} onClick={() => setCurrentPage(i + 1)}
                                        style={{ width: '40px', height: '40px', borderRadius: '12px', background: currentPage === i + 1 ? '#fff' : 'rgba(255,255,255,0.05)', color: currentPage === i + 1 ? '#000' : '#fff', border: 'none', fontWeight: '800', cursor: 'pointer', transition: '0.3s' }}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>

            <style>{`
                .product-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                    gap: 3rem;
                }
                @media (max-width: 600px) {
                    .product-grid { grid-template-columns: 1fr; }
                    .container { padding: 0 20px; }
                }
                @keyframes pulse {
                    0%, 100% { opacity: 0.5; }
                    50% { opacity: 0.8; }
                }
                input[type=range]::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    background: #00e1ff;
                    height: 16px;
                    width: 16px;
                    border-radius: 50%;
                    cursor: pointer;
                    box-shadow: 0 0 10px #00e1ff;
                }
                .category-dropdown-menu::-webkit-scrollbar {
                    width: 6px;
                }
                .category-dropdown-menu::-webkit-scrollbar-thumb {
                    background: rgba(100, 116, 139, 0.7);
                    border-radius: 8px;
                }
            `}</style>
        </div>
    );
};

export default ProductPage;
