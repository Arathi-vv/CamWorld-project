import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import SuccessModal from '../components/SuccessModal';
import * as api from '../api';
import { Tag } from 'lucide-react';
import useRazorpay from '../hooks/useRazorpay';

const CheckoutPage = () => {
    const { cartItems, clearCart } = useCart();
    const navigate = useNavigate();
    const [shippingAddress, setShippingAddress] = useState({
        addressLine: '', city: '', state: '', pincode: '', country: '', fullName: '', phone: ''
    });
    const [savedAddresses, setSavedAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [showSuccess, setShowSuccess] = useState(false);
    const { isProcessing, setIsProcessing, initiatePayment } = useRazorpay();

    const [couponCode, setCouponCode] = useState('');
    const [couponData, setCouponData] = useState(null);
    const [couponError, setCouponError] = useState('');
    const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
    const [availableCoupons, setAvailableCoupons] = useState([]);
    const [placedOrderId, setPlacedOrderId] = useState('');

    const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
    const taxPrice = Math.round(itemsPrice * 0.18);
    const shippingPrice = itemsPrice > 5000 ? 0 : 250;
    
    const discountPrice = couponData ? couponData.discountValue : 0;
    const total = itemsPrice + taxPrice + shippingPrice - discountPrice;

    const handleApplyCoupon = async (codeToApply) => {
        const code = codeToApply || couponCode;
        if (!code) return;
        setIsApplyingCoupon(true);
        setCouponError('');
        try {
            const { data } = await api.validateCoupon({ code, cartTotal: itemsPrice });
            setCouponData(data);
            setCouponCode(data.code);
            setCouponError('');
        } catch (err) {
            setCouponError(err.response?.data?.message || 'Invalid coupon');
            setCouponData(null);
        } finally {
            setIsApplyingCoupon(false);
        }
    };

    const removeCoupon = () => {
        setCouponData(null);
        setCouponCode('');
        setCouponError('');
    };

    const [userInfo] = useState(() => JSON.parse(localStorage.getItem('userInfo')));

    React.useEffect(() => {
        if (!userInfo) {
            navigate('/login?redirect=checkout');
        } else {
            const fetchActiveCoupons = async () => {
                try {
                    const { data } = await api.fetchPublicCoupons();
                    setAvailableCoupons(data);
                } catch (err) {
                    console.error('Error fetching coupons:', err);
                }
            };
            const fetchAddresses = async () => {
                try {
                    const { data } = await api.getAddresses();
                    setSavedAddresses(data);
                    const defaultAddr = data.find(a => a.isDefault);
                    if (defaultAddr) {
                        selectAddress(defaultAddr);
                    }
                } catch (err) {
                    console.error('Error fetching addresses:', err);
                }
            };
            fetchActiveCoupons();
            fetchAddresses();
        }
    }, [userInfo, navigate]);

    // Real Razorpay gateway handles UPI details now

    const selectAddress = (addr) => {
        setSelectedAddressId(addr._id);
        setShippingAddress({
            addressLine: addr.addressLine,
            city: addr.city,
            pincode: addr.pincode,
            country: 'India', // Defaulting to India as per previous design
            fullName: addr.fullName,
            phone: addr.phone
        });
    };

    const handleAddressChange = (e) => {
        const { name, value } = e.target;
        setSelectedAddressId('new');
        setShippingAddress(prev => ({ ...prev, [name]: value }));
    };

    const handlePlaceOrder = async () => {
        // Strong validation before payment
        if (!shippingAddress.addressLine || shippingAddress.addressLine.length < 5) {
            alert('Please enter a valid shipping address (min 5 chars).'); return;
        }
        if (!shippingAddress.city || shippingAddress.city.length < 2) {
            alert('Please enter a valid city name.'); return;
        }
        if (!/^\d{6}$/.test(shippingAddress.pincode)) {
            alert('Please enter a valid 6-digit postal code.'); return;
        }
        if (!shippingAddress.country || shippingAddress.country.length < 2) {
            alert('Please enter a valid country name.'); return;
        }

        setIsProcessing(true);
        try {
            if (paymentMethod === 'COD') {
                await finalizeOrder({ paymentMethod: 'COD', status: 'pending' });
                return;
            }

            await initiatePayment({
                amount: total,
                description: 'CCTV & Security Solutions',
                userInfo: userInfo,
                onSuccess: async (response) => {
                    const verifyRes = await api.API.post('/payment/verify', {
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature
                    });

                    const paymentDetails = {
                        id: response.razorpay_payment_id,
                        status: 'completed',
                        update_time: new Date().toISOString(),
                        email_address: userInfo.email,
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_signature: response.razorpay_signature
                    };
                    await finalizeOrder(paymentDetails);
                },
                onFailure: (err) => {
                    alert('Payment Failed: ' + (err.description || err.message));
                }
            });

        } catch (error) {
            console.error('Order Error:', error);
            alert('Order Placement Failed: ' + error.message);
            setIsProcessing(false);
        }
    };

    const finalizeOrder = async (paymentResult) => {
        try {
            const orderData = {
                orderItems: cartItems.map(item => ({
                    name: item.name,
                    qty: item.qty,
                    image: item.images && item.images.length > 0 ? item.images[0] : '/placeholder.jpg',
                    price: item.price,
                    product: item._id
                })),
                shippingAddress,
                paymentMethod,
                itemsPrice,
                shippingPrice,
                taxPrice,
                discountPrice,
                coupon: couponData ? couponData.couponId : null,
                totalPrice: total,
                paymentResult
            };

            const { data } = await api.createOrder(orderData);
            setPlacedOrderId(data._id);
            clearCart();
            setShowSuccess(true);
            setTimeout(() => {
                navigate(`/order/${data._id}`);
            }, 3000);
        } catch (err) {
            alert(`Order Failed: ${err.response?.data?.message || err.message}`);
        } finally {
            setIsProcessing(false);
        }
    };

    const isFormValid = shippingAddress.addressLine && shippingAddress.city && shippingAddress.pincode && shippingAddress.country;

    return (
        <div style={{ paddingTop: '100px', paddingBottom: '4rem', minHeight: '100vh' }}>
            <SuccessModal
                show={showSuccess}
                title="ORDER PLACED!"
                message={paymentMethod === 'COD' ? "Your order has been placed successfully. Pay on delivery." : "Your payment was successful and your order is recorded."}
                onClose={() => navigate(`/order/${placedOrderId}`)}
            />
            <div className="container" style={{ maxWidth: '1000px' }}>
                <h1 style={{ marginBottom: '1.2rem', fontSize: '1.8rem' }}>CHECKOUT</h1>
                <div className="responsive-grid">
                    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '10px' }}>
                        <h3 style={{ marginBottom: '1.2rem', fontSize: '1.2rem' }}>Shipping Information</h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {savedAddresses.length > 0 && (
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.8rem', color: '#fff', fontSize: '0.9rem', fontWeight: 'bold' }}>Select Saved Address</label>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                                        {savedAddresses.map(addr => (
                                            <div 
                                                key={addr._id}
                                                onClick={() => selectAddress(addr)}
                                                style={{
                                                    padding: '1rem',
                                                    borderRadius: '10px',
                                                    background: selectedAddressId === addr._id ? 'rgba(0, 243, 255, 0.05)' : 'rgba(255,255,255,0.02)',
                                                    border: selectedAddressId === addr._id ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.05)',
                                                    cursor: 'pointer',
                                                    transition: '0.3s'
                                                }}
                                            >
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                    <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{addr.fullName}</span>
                                                    {addr.isDefault && <span style={{ fontSize: '0.65rem', background: 'var(--primary)', color: '#000', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>DEFAULT</span>}
                                                </div>
                                                <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', margin: 0 }}>
                                                    {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '1.5rem 0' }}>
                                        <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.05)' }}></div>
                                        <span style={{ fontSize: '0.7rem', color: '#4b5563', fontWeight: 'bold' }}>OR USE NEW</span>
                                        <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.05)' }}></div>
                                    </div>
                                </div>
                            )}

                            <div style={{ display: 'grid', gap: '1rem' }}>
                                <div className="grid-2-cols" style={{ gap: '1rem' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.3rem', color: 'var(--text-dim)', fontSize: '0.82rem' }}>Full Name</label>
                                        <input type="text" name="fullName" value={shippingAddress.fullName} onChange={handleAddressChange} placeholder="John Doe" style={checkInputStyle} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.3rem', color: 'var(--text-dim)', fontSize: '0.82rem' }}>Phone</label>
                                        <input type="text" name="phone" value={shippingAddress.phone} onChange={handleAddressChange} placeholder="9876543210" style={checkInputStyle} />
                                    </div>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.3rem', color: 'var(--text-dim)', fontSize: '0.82rem' }}>Street Address</label>
                                    <input type="text" name="addressLine" value={shippingAddress.addressLine} onChange={handleAddressChange} placeholder="House No, Street, Landmark" style={checkInputStyle} />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.3rem', color: 'var(--text-dim)', fontSize: '0.82rem' }}>City</label>
                                        <input type="text" name="city" value={shippingAddress.city} onChange={handleAddressChange} placeholder="City" style={checkInputStyle} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.3rem', color: 'var(--text-dim)', fontSize: '0.82rem' }}>Pincode</label>
                                        <input type="text" name="pincode" value={shippingAddress.pincode} onChange={handleAddressChange} placeholder="600001" style={checkInputStyle} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.3rem', color: 'var(--text-dim)', fontSize: '0.82rem' }}>Country</label>
                                        <input type="text" name="country" value={shippingAddress.country} onChange={handleAddressChange} placeholder="India" style={checkInputStyle} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <h3 style={{ marginBottom: '1rem', marginTop: '1.5rem', fontSize: '1.1rem' }}>Payment Method</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.8rem' }}>
                            {[
                                { id: 'Card', label: 'Card' },
                                { id: 'UPI', label: 'UPI' },
                                { id: 'NetBanking', label: 'Net Banking' },
                                { id: 'COD', label: 'Cash on Delivery' }
                            ].map(method => (
                                <div
                                    key={method.id}
                                    onClick={() => setPaymentMethod(method.id)}
                                    style={{
                                        border: paymentMethod === method.id ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)',
                                        background: paymentMethod === method.id ? 'rgba(0, 243, 255, 0.1)' : 'rgba(0,0,0,0.2)',
                                        borderRadius: '8px',
                                        padding: '0.8rem 1rem',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.8rem'
                                    }}
                                >
                                    <div style={{
                                        width: '16px', height: '16px', borderRadius: '50%',
                                        border: paymentMethod === method.id ? '5px solid var(--primary)' : '2px solid rgba(255,255,255,0.3)',
                                        background: '#fff', boxSizing: 'border-box'
                                    }}></div>
                                    <span style={{ 
                                        fontSize: '0.9rem', 
                                        fontWeight: paymentMethod === method.id ? 'bold' : 'normal',
                                        color: paymentMethod === method.id ? '#fff' : '#ccc'
                                    }}>
                                        {method.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '10px', height: 'fit-content' }}>
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Order Summary</h3>
                        <div style={{ marginTop: '0.5rem' }}>
                            {cartItems.map(item => (
                                <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-dim)' }}>
                                    <span>{item.qty} x {item.name}</span>
                                    <span>₹{(item.price * item.qty).toLocaleString('en-IN')}</span>
                                </div>
                            ))}
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '0.4rem' }}>
                                <span>Subtotal</span>
                                <span>₹{itemsPrice.toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '0.4rem' }}>
                                <span>GST (18%)</span>
                                <span>₹{taxPrice.toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '0.4rem' }}>
                                <span>Shipping</span>
                                <span>{shippingPrice === 0 ? 'Free' : `₹${shippingPrice.toLocaleString('en-IN')}`}</span>
                            </div>

                            {/* Coupon Section */}
                            <div style={{ marginTop: '1.2rem', marginBottom: '1.2rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#fff', fontSize: '0.85rem', fontWeight: 'bold' }}>
                                    Have a coupon?
                                </label>
                                {!couponData ? (
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <input
                                            type="text"
                                            value={couponCode}
                                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                            placeholder="ENTER CODE"
                                            style={{
                                                flex: 1, padding: '8px 12px', background: 'rgba(0,0,0,0.3)',
                                                border: '1px solid rgba(255,255,255,0.1)', color: '#fff',
                                                borderRadius: '6px', fontSize: '0.85rem'
                                            }}
                                        />
                                        <button
                                            onClick={handleApplyCoupon}
                                            disabled={isApplyingCoupon || !couponCode}
                                            style={{
                                                padding: '8px 15px', background: 'var(--primary)',
                                                color: '#000', border: 'none', borderRadius: '6px',
                                                fontWeight: '700', cursor: 'pointer', fontSize: '0.8rem'
                                            }}
                                        >
                                            APPLY
                                        </button>
                                    </div>
                                ) : (
                                    <div style={{
                                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                        background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)',
                                        padding: '10px', borderRadius: '8px'
                                    }}>
                                        <div>
                                            <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '0.85rem' }}>{couponData.code}</span>
                                            <p style={{ margin: 0, fontSize: '0.75rem', color: '#10b981' }}>Applied successfully!</p>
                                        </div>
                                        <button onClick={removeCoupon} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                            REMOVE
                                        </button>
                                    </div>
                                )}
                                {couponError && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '5px' }}>{couponError}</p>}
                            </div>

                                {couponData && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#10b981', marginBottom: '0.4rem', fontWeight: 'bold' }}>
                                        <span>Discount Applied</span>
                                        <span>-₹{discountPrice.toLocaleString('en-IN')}</span>
                                    </div>
                                )}

                                {/* Available Coupons List */}
                                {availableCoupons.length > 0 && !couponData && (
                                    <div style={{ marginTop: '1rem' }}>
                                        <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.5rem', fontWeight: 'bold' }}>AVAILABLE COUPONS:</p>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            {availableCoupons.map(c => (
                                                <div 
                                                    key={c.code}
                                                    onClick={() => handleApplyCoupon(c.code)}
                                                    style={{
                                                        padding: '10px',
                                                        borderRadius: '8px',
                                                        background: 'rgba(255, 255, 255, 0.03)',
                                                        border: '1px dashed rgba(0, 225, 255, 0.3)',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.3s',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '10px'
                                                    }}
                                                    onMouseEnter={e => {
                                                        e.currentTarget.style.background = 'rgba(0, 225, 255, 0.1)';
                                                        e.currentTarget.style.borderColor = 'var(--primary)';
                                                    }}
                                                    onMouseLeave={e => {
                                                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                                                        e.currentTarget.style.borderColor = 'rgba(0, 225, 255, 0.3)';
                                                    }}
                                                >
                                                    <Tag size={16} color="var(--primary)" />
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#fff' }}>{c.code}</div>
                                                        <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>
                                                            {c.discountType === 'percentage' ? `${c.discountAmount}% OFF` : `₹${c.discountAmount} OFF`} on ₹{c.minPurchase}+
                                                        </div>
                                                    </div>
                                                    <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 'bold' }}>APPLY</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '0.8rem 0' }}></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 'bold' }}>
                                <span>Total</span>
                                <span style={{ color: 'var(--primary)' }}>₹{total.toLocaleString('en-IN')}</span>
                            </div>
                            <button
                                onClick={handlePlaceOrder}
                                disabled={cartItems.length === 0 || !isFormValid || isProcessing}
                                style={{
                                    width: '100%', marginTop: '1.2rem', padding: '12px',
                                    background: isProcessing ? 'rgba(0,243,255,0.5)' : 'var(--primary)',
                                    border: 'none', fontWeight: 'bold', cursor: isProcessing ? 'not-allowed' : 'pointer',
                                    borderRadius: '6px',
                                    opacity: (cartItems.length === 0 || !isFormValid) ? 0.5 : 1,
                                    transition: 'all 0.3s ease',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                    color: '#000', fontSize: '0.9rem'
                                }}
                            >
                                {isProcessing ? (
                                    <>
                                        <span style={{
                                            display: 'inline-block', width: '14px', height: '14px',
                                            border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#000',
                                            borderRadius: '50%', animation: 'spin 0.8s linear infinite'
                                        }}></span>
                                        PROCESSING...
                                    </>
                                ) : 'PLACE ORDER'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const checkInputStyle = {
    width: '100%', padding: '12px', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', borderRadius: '10px', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box'
};

export default CheckoutPage;
