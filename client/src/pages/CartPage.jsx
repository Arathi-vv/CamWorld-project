import React from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

const CartPage = () => {
    const { cartItems, removeFromCart, updateQty } = useCart();
    const navigate = useNavigate();

    const total = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);

    return (
        <div style={{ paddingTop: '100px', paddingBottom: '4rem', minHeight: '100vh' }}>
            <div className="container">
                <h1 style={{ marginBottom: '2rem' }}>SHOPPING <span className="gradient-text">CART</span></h1>

                {cartItems.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem' }}>
                        <h2>Your cart is empty</h2>
                        <button onClick={() => navigate('/products')} style={{ marginTop: '1rem', padding: '10px 20px', background: 'var(--primary)', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                            Browse Products
                        </button>
                    </div>
                ) : (
                    <div className="responsive-grid">
                        <div className="glass-panel" style={{ borderRadius: '12px', padding: '1rem' }}>
                            {cartItems.map(item => (
                                <div key={item._id} style={{ display: 'flex', gap: '1rem', padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)', alignItems: 'center' }}>
                                    <img src={item.images?.[0]} alt={item.name} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px' }} />
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{ margin: 0 }}>{item.name}</h3>
                                        <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>{item.brand}</p>
                                        <p style={{ color: 'var(--primary)', fontWeight: 'bold' }}>₹{item.price.toLocaleString('en-IN')}</p>
                                    </div>
                                    <select
                                        value={item.qty}
                                        onChange={(e) => updateQty(item._id, Number(e.target.value))}
                                        style={{ background: '#000', color: '#fff', border: '1px solid #333', padding: '5px' }}
                                    >
                                        {[1, 2, 3, 4, 5].map(g => <option key={g} value={g}>{g}</option>)}
                                    </select>
                                    <button onClick={() => removeFromCart(item._id)} style={{ background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer' }}>
                                        &#10005;
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="glass-panel" style={{ borderRadius: '12px', padding: '2rem', height: 'fit-content' }}>
                            <h2 style={{ marginBottom: '1.5rem' }}>Order Summary</h2>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <span>Subtotal</span>
                                <span>₹{total.toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-dim)' }}>
                                <span>Shipping</span>
                                <span>Free</span>
                            </div>
                            <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '1rem 0' }}></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', fontSize: '1.2rem', fontWeight: 'bold' }}>
                                <span>Total</span>
                                <span style={{ color: 'var(--primary)' }}>₹{total.toLocaleString('en-IN')}</span>
                            </div>
                            <button
                                onClick={() => {
                                    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                                    if (!userInfo) {
                                        navigate('/login?redirect=checkout');
                                    } else {
                                        navigate('/checkout');
                                    }
                                }}
                                style={{ width: '100%', padding: '15px', background: 'var(--primary)', border: 'none', fontWeight: 'bold', cursor: 'pointer', borderRadius: '4px' }}
                            >
                                PROCEED TO CHECKOUT
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CartPage;
