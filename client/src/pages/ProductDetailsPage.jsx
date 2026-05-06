import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import ProductReviews from '../components/ProductReviews';
import { 
    ShoppingCart, Heart, Shield, Truck, RotateCcw, Star, ArrowLeft, Zap, Info, 
    Package, AlertTriangle, CheckCircle2, MapPin, Maximize2, X
} from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import * as api from '../api';

const ProductDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [qty, setQty] = useState(1);
    const [inWishlist, setInWishlist] = useState(false);
    const [activeImage, setActiveImage] = useState(0);
    const [notification, setNotification] = useState('');
    
    // Zoom/Modal
    const [showZoomModal, setShowZoomModal] = useState(false);
    const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
    
    // UI Advanced
    const [pincode, setPincode] = useState('');
    const [deliveryStatus, setDeliveryStatus] = useState(null);
    const [activeTab, setActiveTab] = useState('description');
    
    const { addToCart } = useCart();
    const { showToast } = useNotifications();

    useEffect(() => {
        const fetchProductData = async () => {
            try {
                // Fetch product details
                const { data: currentProduct } = await api.fetchProductById(id);
                setProduct(currentProduct);

                // Fetch all products for related (or use specialized related api if exists)
                const { data: allData } = await api.fetchProducts();
                const allProducts = Array.isArray(allData) ? allData : (allData.products || []);
                
                const related = allProducts
                    .filter(p => p.category === currentProduct.category && p._id !== id)
                    .slice(0, 4);
                setRelatedProducts(related);

                // Fetch wishlist status
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                if (userInfo) {
                    const { data: wishlistItems } = await api.fetchWishlist();
                    const isLiked = wishlistItems.some(p => p._id === id);
                    setInWishlist(isLiked);
                }
            } catch (error) {
                console.error("Failed to load product data", error);
            }
        };
        fetchProductData();
    }, [id]);

    const handleWishlistToggle = async () => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) {
            navigate('/login');
            return;
        }

        try {
            const { data: wishlistIds } = await api.toggleWishlist(product._id);
            const isLikedNow = Array.isArray(wishlistIds) && wishlistIds.some(wid => String(wid) === String(product._id));
            setInWishlist(isLikedNow);
            showToast(isLikedNow ? 'Added to Wishlist' : 'Removed from Wishlist', product.name);
        } catch (error) {
            console.error('Wishlist Toggle Error:', error);
            showToast('Wishlist Error', 'Could not update wishlist');
        }
    };

    const handleMouseMove = (e) => {
        if (!showZoomModal) return;
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;
        setZoomPos({ x, y });
    };

    const handleAddToCart = () => {
        if (product.stock > 0) {
            addToCart(product, qty);
            showToast('Added to Cart', `${product.name} (x${qty}) added successfully.`);
        } else {
            showToast('Out of Stock', 'This product is currently out of stock.');
        }
    };

    const handleBuyNow = () => {
        if (product.stock > 0) {
            addToCart(product, qty);
            navigate('/cart');
        } else {
            showToast('Out of Stock', 'This product is currently out of stock.');
        }
    };

    if (!product) return <div style={{ paddingTop: '150px', textAlign: 'center', color: '#fff' }}><h1>Loading...</h1></div>;

    const images = product.images && product.images.length > 0 ? product.images : ['https://via.placeholder.com/600'];
    const originalPrice = product.price * 1.25; 
    const isLowStock = product.stock > 0 && product.stock < 10;
    const approvedReviews = Array.isArray(product.reviews) ? product.reviews : [];
    const averageRating = Number(product.rating || 0);
    const roundedAverageRating = Math.round(averageRating);

    return (
        <div style={{ paddingTop: '100px', paddingBottom: '8rem', color: '#fff', fontSize: '0.9rem' }}>
            
            {/* DYNAMIC ZOOM OVERLAY */}
            {showZoomModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.96)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setShowZoomModal(false)}>
                    <div style={{ width: '70vw', height: '70vh', position: 'relative', overflow: 'hidden', borderRadius: '24px' }} onMouseMove={handleMouseMove}>
                        <div style={{ width: '100%', height: '100%', backgroundImage: `url(${images[activeImage]})`, backgroundRepeat: 'no-repeat', backgroundSize: '300%', backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%` }}></div>
                    </div>
                    <button style={{ position: 'absolute', top: '40px', right: '40px', background: 'var(--primary)', border: 'none', width: '45px', height: '45px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={20} color="#000" /></button>
                </div>
            )}

            <div className="container" style={{ maxWidth: '1200px' }}>
                
                {/* 1. COMPACT BACK BUTTON */}
                <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)', padding: '8px 16px', borderRadius: '50px', cursor: 'pointer', marginBottom: '2rem', fontSize: '0.8rem', fontWeight: '800' }}>
                    <ArrowLeft size={14} /> Back
                </button>

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(400px, 1.2fr) 1fr', gap: '4rem' }} className="details-grid">
                    
                    {/* LEFT: GALLERY (SUITABLE SIZE) */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div 
                            style={{ position: 'relative', width: '100%', aspectRatio: '1/1', background: 'rgba(255,255,255,0.015)', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden', padding: '1.5rem', cursor: 'zoom-in' }}
                            onClick={() => setShowZoomModal(true)}
                        >
                            <img src={images[activeImage]} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                            <div style={{ position: 'absolute', bottom: '20px', right: '20px', background: 'rgba(255,255,255,0.05)', padding: '8px', borderRadius: '10px', color: '#fff' }}><Maximize2 size={18} /></div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.8rem', overflowX: 'auto', paddingBottom: '10px' }} className="hide-scroll">
                            {images.map((img, i) => (
                                <div key={i} onClick={() => setActiveImage(i)} style={{ width: '80px', height: '80px', flexShrink: 0, borderRadius: '14px', border: activeImage === i ? '2px solid var(--primary)' : '1px solid rgba(255,255,255,0.08)', padding: '10px', background: 'rgba(255,255,255,0.03)', cursor: 'pointer' }}>
                                    <img src={img} alt="thumb" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                </div>
                            ))}
                        </div>
                        
                        {/* COMPACT PINCODE (SUITABLE SIZE) */}
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <h4 style={{ fontSize: '0.8rem', fontWeight: '900', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1rem' }}>Check Delivery</h4>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <input 
                                    type="text" placeholder="Enter Pincode" value={pincode} onChange={(e) => setPincode(e.target.value)}
                                    style={{ flex: 1, padding: '10px 15px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', color: '#fff', outline: 'none', fontSize: '0.85rem' }}
                                />
                                <button onClick={() => setDeliveryStatus(pincode.length === 6 ? 'available' : 'unavailable')} style={{ padding: '0 20px', background: 'var(--primary)', color: '#000', border: 'none', borderRadius: '10px', fontWeight: '900', cursor: 'pointer', fontSize: '0.75rem' }}>CHECK</button>
                            </div>
                            {deliveryStatus && <p style={{ marginTop: '0.8rem', fontSize: '0.75rem', fontWeight: '800', color: deliveryStatus === 'available' ? '#10b981' : '#ef4444' }}>{deliveryStatus === 'available' ? "Express Delivery: 2-3 Days" : "Region Unserviceable"}</p>}
                        </div>
                    </div>

                    {/* RIGHT: INFO (THEMED COLORS FROM IMAGE) */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div>
                            <span style={{ color: 'var(--primary)', fontWeight: '900', letterSpacing: '1px', fontSize: '0.7rem', textTransform: 'uppercase' }}>{product.brand || 'Elite'} • SECURITY</span>
                            <h1 style={{ fontSize: '2.5rem', fontWeight: '950', margin: '0.4rem 0', lineHeight: 1.1, letterSpacing: '-1.5px', color: '#fff' }}>{product.name}</h1>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ display: 'flex', color: '#ffcc00' }}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star key={star} size={14} fill={star <= roundedAverageRating ? '#ffcc00' : 'none'} />
                                    ))}
                                </div>
                                <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', fontWeight: '700' }}>
                                    ({averageRating.toFixed(1)} / 5, {product.numReviews} Reviews) •{' '}
                                    <span style={{ color: product.stock > 0 ? '#00cc88' : '#ef4444', fontWeight: '800' }}>
                                        {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                                    </span>
                                </span>
                            </div>
                        </div>

                        {/* PRICE BOX (WITH CINEMATIC ACCENT) */}
                        <div style={{ 
                            background: 'rgba(255,255,255,0.01)', 
                            padding: '1.8rem', 
                            borderRadius: '24px', 
                            borderLeft: '4px solid #00e1ff',
                            boxShadow: 'inset 0 0 40px rgba(0, 225, 255, 0.05)'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem' }}>
                                <span style={{ fontSize: '2.8rem', fontWeight: '950', color: '#fff' }}>₹{product.price.toLocaleString('en-IN')}</span>
                                <span style={{ textDecoration: 'line-through', color: 'rgba(255,255,255,0.3)', fontSize: '1.2rem', fontWeight: '700' }}>₹{originalPrice.toLocaleString('en-IN')}</span>
                                <span style={{ color: '#00cc88', background: 'rgba(0, 204, 136, 0.12)', padding: '5px 14px', borderRadius: '50px', fontSize: '0.75rem', fontWeight: '950' }}>25% OFF</span>
                            </div>
                        </div>

                        {/* CORE ACTION BUTTONS (VIBRANT & PRO) */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                            <div style={{ display: 'flex', gap: '0.8rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.06)', borderRadius: '12px', padding: '4px', border: '1px solid rgba(255,255,255,0.1)' }}>
                                    <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ width: '38px', height: '38px', background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.4rem' }}>-</button>
                                    <span style={{ width: '30px', textAlign: 'center', fontWeight: '900', fontSize: '1rem' }}>{qty}</span>
                                    <button onClick={() => setQty(q => q + 1)} style={{ width: '38px', height: '38px', background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.4rem' }}>+</button>
                                </div>
                                <button 
                                    onClick={handleAddToCart} 
                                    style={{ 
                                        flex: 1, 
                                        background: 'rgba(255,255,255,0.06)', 
                                        color: '#fff', 
                                        border: '1px solid rgba(255,255,255,0.12)', 
                                        borderRadius: '12px', 
                                        fontWeight: '950', 
                                        fontSize: '0.85rem',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.5px'
                                    }}
                                >
                                    ADD TO CART
                                </button>
                                <button 
                                    style={{ 
                                        width: '52px', height: '52px', borderRadius: '12px', 
                                        background: 'rgba(255,255,255,0.05)', 
                                        border: '1px solid rgba(255,255,255,0.1)', 
                                        color: inWishlist ? '#9333ea' : '#fff', 
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        transition: '0.3s'
                                    }} 
                                    onClick={handleWishlistToggle}
                                >
                                    <Heart size={22} fill={inWishlist ? '#9333ea' : 'none'} color={inWishlist ? '#9333ea' : '#fff'} />
                                </button>
                            </div>
                            
                            {/* BUY NOW (CYAN ENERGY) */}
                            <button 
                                onClick={handleBuyNow} 
                                style={{ 
                                    width: '100%', height: '55px', 
                                    background: '#00e1ff', 
                                    color: '#000', 
                                    border: 'none', 
                                    borderRadius: '12px', 
                                    fontWeight: '950', 
                                    fontSize: '1rem', 
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    boxShadow: '0 10px 30px rgba(0, 225, 255, 0.25)',
                                    textTransform: 'uppercase',
                                    letterSpacing: '1px'
                                }}
                            >
                                <Zap size={18} fill="#000" style={{ marginRight: '10px' }} /> BUY IT NOW
                            </button>
                        </div>

                         {/* CONTENT TABS (BALANCED VIBRANCY) */}
                         <div style={{ marginTop: '1.5rem' }}>
                            <div style={{ display: 'flex', gap: '2rem', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: '1.5rem' }}>
                                {['description', 'specs'].map(tab => (
                                    <button 
                                        key={tab} onClick={() => setActiveTab(tab)}
                                        style={{ 
                                            background: 'none', border: 'none', padding: '12px 0', 
                                            color: activeTab === tab ? '#00e1ff' : 'rgba(255,255,255,0.35)', 
                                            fontWeight: '950', fontSize: '0.8rem', 
                                            cursor: 'pointer', position: 'relative', 
                                            textTransform: 'uppercase',
                                            letterSpacing: '1.5px'
                                        }}
                                    >
                                        {tab} {activeTab === tab && <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px', background: '#00e1ff', borderRadius: '10px' }}></div>}
                                    </button>
                                ))}
                            </div>
                            <div style={{ color: 'rgba(255,255,255,0.65)', lineHeight: '1.8', fontSize: '0.9rem', minHeight: '80px' }}>
                                {activeTab === 'description' ? (product.description || "High-performance smart security with 24/7 monitoring capabilities.") : (
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        {[ {l:'Res', v:'4K UHD'}, {l:'Vision', v:'30m Night'}, {l:'Power', v:'DC 12V'}, {l:'Body', v:'IP67 Rated'} ].map((s,i) => <div key={i} style={{ display:'flex', flexDirection:'column', padding:'12px 18px', background:'rgba(255,255,255,0.02)', borderRadius:'14px', border: '1px solid rgba(255,255,255,0.05)' }}><span style={{color:'rgba(255,255,255,0.3)', fontSize: '0.7rem', fontWeight: '900', textTransform: 'uppercase'}}>{s.l}</span><span style={{fontWeight: '800', fontSize: '0.85rem'}}>{s.v}</span></div>)}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* TRUST FOOTER (SUBTLE) */}
                        <div style={{ display:'flex', gap:'2rem', marginTop:'1rem' }}>
                            <div style={{ display:'flex', alignItems:'center', gap:'8px', fontSize:'0.75rem', fontWeight:'900', color: 'rgba(255,255,255,0.4)' }}><Shield size={16} color="#00e1ff" /> 1Y WARRANTY</div>
                            <div style={{ display:'flex', alignItems:'center', gap:'8px', fontSize:'0.75rem', fontWeight:'900', color: 'rgba(255,255,255,0.4)' }}><RotateCcw size={16} color="#00e1ff" /> 7D RETURN</div>
                        </div>
                    </div>
                </div>

                {/* NEW COMPREHENSIVE REVIEWS COMPONENT */}
                <ProductReviews 
                    productId={product._id} 
                    initialReviews={approvedReviews} 
                    averageRating={averageRating} 
                    totalReviews={product.numReviews} 
                />

                {/* SIMILAR GEAR (PRACTICAL SPACING) */}
                {relatedProducts.length > 0 && (
                    <div style={{ marginTop: '8rem' }}>
                        <h2 style={{ fontSize: '2rem', fontWeight: '950', marginBottom: '3.5rem', letterSpacing: '-1px' }}>COMPATIBLE <span style={{ color: '#00e1ff' }}>HARDWARE</span></h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '2.5rem' }}>
                            {relatedProducts.map(p => (
                                <Link key={p._id} to={`/product/${p._id}`} style={{ textDecoration: 'none' }} onClick={() => window.scrollTo(0, 0)}>
                                    <ProductCard {...p} image={p.images?.[0]} title={p.name} />
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            
            <style>{`
                .hide-scroll::-webkit-scrollbar { display: none; }
                @media (max-width: 900px) {
                    .details-grid { grid-template-columns: 1fr !important; gap: 3rem !important; }
                    .container { padding: 0 25px; }
                }
            `}</style>
        </div>
    );
};

export default ProductDetailsPage;
