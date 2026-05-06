import React, { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { useNavigate } from 'react-router-dom';
import * as api from '../api';

const MyWishlistPage = () => {
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchWishlist = async () => {
            try {
                const { data } = await api.fetchWishlist();
                setWishlist(data);
            } catch (err) {
                console.error('Wishlist fetch error:', err);
                if (err.response?.status === 401) {
                    navigate('/login');
                } else {
                    setError('Failed to fetch wishlist');
                }
            } finally {
                setLoading(false);
            }
        };
        fetchWishlist();
    }, [navigate]);

    if (loading) return <div className="container" style={{ padding: '2rem', textAlign: 'center' }}>Loading Wishlist...</div>;
    if (error) return <div className="container" style={{ padding: '2rem', textAlign: 'center', color: '#ef4444' }}>{error}</div>;

    return (
        <div style={{ paddingBottom: '4rem' }}>
            <div className="container" style={{ maxWidth: '1200px' }}>
                <h1 style={{ marginBottom: '2rem', marginTop: '100px' }}>MY <span className="gradient-text">WISHLIST</span></h1>

                {wishlist.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Your wishlist is empty</h3>
                        <p>Explore our products and find something you like.</p>
                        <button
                            onClick={() => navigate('/products')}
                            style={{ marginTop: '1rem', padding: '10px 20px', background: 'var(--primary)', color: '#000', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            Browse Products
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
                        {wishlist.map(product => (
                            <ProductCard
                                key={product._id}
                                _id={product._id}
                                title={product.name}
                                price={product.price}
                                image={product.images && product.images.length > 0 ? product.images[0] : 'https://via.placeholder.com/300'}
                                rating={product.rating}
                                numReviews={product.numReviews}
                                brand={product.brand}
                                isWishlisted={true}
                                onWishlistToggle={(id, isInWishlist) => {
                                    if (!isInWishlist) {
                                        setWishlist(prev => prev.filter(item => item._id !== id));
                                    }
                                }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyWishlistPage;
