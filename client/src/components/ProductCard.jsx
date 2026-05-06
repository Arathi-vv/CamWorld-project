import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useNotifications } from '../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { Star, ShoppingCart, Heart, Info, CheckCircle2, XCircle } from 'lucide-react';
import * as api from '../api';

const ProductCard = ({ _id, title, price, image, rating = 0, numReviews = 0, brand = 'CamWorld', stock = 0, isWishlisted = false, onWishlistToggle }) => {
    const { addToCart } = useCart();
    const { showToast } = useNotifications();
    const navigate = useNavigate();
    const [isWishlist, setIsWishlist] = useState(isWishlisted);
    const [isHovered, setIsHovered] = useState(false);

    // Update local state if prop changes
    useEffect(() => {
        setIsWishlist(isWishlisted);
    }, [isWishlisted]);

    const handleWishlistClick = async (e) => {
        e.stopPropagation();
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) {
            navigate('/login');
            return;
        }

        try {
            const { data: updatedWishlist } = await api.toggleWishlist(_id);
            // The API returns an array of product IDs in wishlist
            const currentlyInWishlist = Array.isArray(updatedWishlist) && updatedWishlist.some(id => String(id) === String(_id));
            setIsWishlist(currentlyInWishlist);
            if (onWishlistToggle) {
                onWishlistToggle(_id, currentlyInWishlist);
            }
            showToast(currentlyInWishlist ? 'Added to Wishlist' : 'Removed from Wishlist', title);
        } catch (err) {
            console.error('Error toggling wishlist:', err);
            showToast('Wishlist Error', 'Could not update your wishlist');
        }
    };

    const handleAddToCart = (e) => {
        e.stopPropagation();
        if (stock > 0) {
            addToCart({ _id, name: title, price, images: [image], stock });
            showToast('Added to Cart', `${title} has been added to your shopping bag.`);
        } else {
            showToast('Out of Stock', 'This item is currently unavailable.');
        }
    };

    return (
            <div className="card-glass-panel" 
                style={{
                    borderRadius: '24px',
                    overflow: 'hidden',
                    background: 'rgba(2, 4, 10, 0.4)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    transition: '0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                    cursor: 'pointer',
                    position: 'relative',
                }}
                onClick={() => navigate(`/product/${_id}`)}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                {/* Image Section */}
                <div style={{ 
                    position: 'relative', 
                    height: '240px', 
                    margin: '12px',
                    borderRadius: '18px',
                    background: '#1a1a1a',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden'
                }}>
                    <img src={image} alt={title} style={{ width: '90%', height: '90%', objectFit: 'contain' }} />
                    
                    {/* Add to Cart Overlay */}
                    <button
                        onClick={handleAddToCart}
                        style={{
                            position: 'absolute',
                            bottom: isHovered ? '15px' : '-60px',
                            left: '15px', right: '15px',
                            height: '46px',
                            background: '#00e1ff',
                            color: '#000',
                            border: 'none',
                            borderRadius: '10px',
                            fontWeight: '900',
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            transition: '0.3s',
                            opacity: isHovered ? 1 : 0,
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                            boxShadow: '0 10px 25px rgba(0, 225, 255, 0.4)'
                        }}
                    >
                        <ShoppingCart size={16} fill="#000" /> ADD TO CART
                    </button>

                    {/* Wishlist Icon */}
                    <button 
                        onClick={handleWishlistClick}
                        style={{
                            position: 'absolute', top: '12px', right: '12px',
                            width: '38px', height: '38px', borderRadius: '50%',
                            background: 'rgba(255,255,255,0.95)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            border: 'none', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                        }}
                    >
                        <Heart size={18} fill={isWishlist ? '#9333ea' : 'none'} color={isWishlist ? '#9333ea' : '#ccc'} />
                    </button>
                </div>

                {/* Info Section */}
                <div style={{ padding: '0 1.5rem 1.5rem' }}>
                    <h3 style={{ 
                        fontSize: '1.2rem', fontWeight: '800', color: '#fff', 
                        marginBottom: '0.6rem', height: '3rem', overflow: 'hidden', 
                        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'
                    }}>{title}</h3>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', fontWeight: '800', marginBottom: '2rem' }}>
                         <Star size={12} fill="#ff0044" color="#ff0044" /> {brand}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                         <span style={{ color: '#00e1ff', fontSize: '1.8rem', fontWeight: '900' }}>₹{price.toLocaleString('en-IN')}</span>
                         <button style={{
                             background: 'transparent',
                             border: '1px solid rgba(255,255,255,0.2)',
                             color: 'rgba(255,255,255,0.8)',
                             padding: '6px 20px',
                             borderRadius: '50px',
                             fontSize: '0.7rem',
                             fontWeight: '800',
                             cursor: 'pointer'
                         }}>DETAILS</button>
                    </div>
                </div>
            </div>
    );
};

export default ProductCard;
