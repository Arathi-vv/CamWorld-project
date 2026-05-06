import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import SuccessModal from '../components/SuccessModal';
import RefundRequestModal from '../components/RefundRequestModal';
import * as api from '../api';
import useRazorpay from '../hooks/useRazorpay';

const OrderDetailsPage = () => {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showSuccess, setShowSuccess] = useState(false);
    const [successConfig, setSuccessConfig] = useState({ title: '', message: '' });
    const [userInfo] = useState(() => JSON.parse(localStorage.getItem('userInfo')));
    const [refundConfig, setRefundConfig] = useState(null);
    const [isRefundRequested, setIsRefundRequested] = useState(false);
    const [showRefundModal, setShowRefundModal] = useState(false);
    const [reviewForms, setReviewForms] = useState({});
    const [reviewMeta, setReviewMeta] = useState({});
    const [reviewSubmitting, setReviewSubmitting] = useState({});
    const [reviewFeedback, setReviewFeedback] = useState({});

    const getProductId = (item) => String(item?.product?._id || item?.product || '');

    const fetchMyReviewsForItems = async (items) => {
        if (!items || items.length === 0) return;

        const reviewEntries = await Promise.all(
            items.map(async (item) => {
                const productId = getProductId(item);
                if (!productId) return [productId, null];

                try {
                    const { data } = await api.fetchMyReviewForProduct(productId);
                    const existingReview = data.review;

                    return [
                        productId,
                        {
                            exists: Boolean(existingReview),
                            status: existingReview?.status === 'rejected' ? 'rejected' : 'approved',
                            adminComment: existingReview?.adminComment || '',
                            rating: existingReview?.rating ?? '',
                            comment: existingReview?.comment || ''
                        }
                    ];
                } catch (err) {
                    return [
                        productId,
                        {
                            exists: false,
                            status: '',
                            adminComment: '',
                            rating: '',
                            comment: ''
                        }
                    ];
                }
            })
        );

        const nextMeta = {};
        const nextForms = {};
        reviewEntries.forEach(([productId, value]) => {
            if (!productId || !value) return;
            nextMeta[productId] = {
                exists: value.exists,
                status: value.status,
                adminComment: value.adminComment
            };
            nextForms[productId] = {
                rating: value.rating,
                comment: value.comment
            };
        });

        setReviewMeta(nextMeta);
        setReviewForms(nextForms);
    };

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const { data } = await api.fetchOrderById(id);
                setOrder(data);
                await fetchMyReviewsForItems(data.orderItems || []);
                
                // Check if refund already exists for this order
                if (data.status === 'return-pending' || data.status === 'returned') {
                    setIsRefundRequested(true);
                }
            } catch (err) {
                setError(err.response?.data?.message || err.message);
            } finally {
                setLoading(false);
            }
        };

        const fetchConfig = async () => {
             try {
                 const { data } = await api.fetchRefundConfig();
                 setRefundConfig(data);
             } catch (err) {
                 console.error('Failed to fetch refund config');
             }
        };

        fetchOrder();
        fetchConfig();
    }, [id]);

    useEffect(() => {
        if (!loading && order && window.location.hash === '#review') {
            setTimeout(() => {
                const reviewSection = document.getElementById('review-section');
                if (reviewSection) {
                    reviewSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 120);
        }
    }, [loading, order]);

    const { isProcessing: paymentLoading, setIsProcessing: setPaymentLoading, initiatePayment } = useRazorpay();

    const handlePayment = async () => {
        setPaymentLoading(true);
        try {
            await initiatePayment({
                amount: order.totalPrice,
                description: `Payment for Order #${order._id}`,
                userInfo: userInfo,
                onSuccess: async (response) => {
                    await api.updateOrderToPaid(order._id, {
                        id: response.razorpay_payment_id,
                        status: 'completed',
                        update_time: new Date().toISOString(),
                        email_address: userInfo.email,
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_signature: response.razorpay_signature
                    });

                    setSuccessConfig({
                        title: 'PAYMENT SUCCESSFUL',
                        message: 'Your payment has been received. Processing your order now.'
                    });
                    setShowSuccess(true);
                },
                onFailure: (err) => {
                    alert('Payment Failed: ' + (err.description || err.message));
                }
            });
        } catch (err) {
            console.error('Payment Error:', err);
            alert('Payment error: ' + err.message);
            setPaymentLoading(false);
        }
    };

    const handleSimulatePayment = async () => {
        setPaymentLoading(true);
        try {
            const { data } = await api.updateOrderToPaid(order._id, {
                id: 'MOCK_PAYMENT_ID_' + Date.now(),
                status: 'completed',
                update_time: new Date().toISOString(),
                email_address: userInfo.email
            });

            setSuccessConfig({
                title: 'PAYMENT SUCCESSFUL',
                message: 'Simulation: Your mock payment has been received successfully.'
            });
            setShowSuccess(true);
        } catch (err) {
            alert('Simulation Failed: ' + (err.response?.data?.message || err.message));
        } finally {
            setPaymentLoading(false);
        }
    };

    const printInvoice = () => {
        const printContents = document.getElementById('invoice-area').outerHTML;
        const originalContents = document.body.innerHTML;
        document.body.innerHTML = printContents;
        window.print();
        document.body.innerHTML = originalContents;
        window.location.reload(); // Reload to restore React state/events
    };

    const handleRequestCancel = async () => {
        const reason = window.prompt('Please enter reason for cancellation:');
        if (!reason) return;
        try {
            await api.requestOrderCancellation(id, { reason });
            setSuccessConfig({
                title: 'CANCEL REQUEST SENT',
                message: 'Your cancellation request has been submitted to the administrator.'
            });
            setShowSuccess(true);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to submit request');
        }
    };

    const handleRequestReturn = async () => {
        const reason = window.prompt('Please enter reason for return:');
        if (!reason) return;
        try {
            await api.requestOrderReturn(id, { reason });
            setSuccessConfig({
                title: 'RETURN REQUEST SENT',
                message: 'Your return request has been submitted to the administrator.'
            });
            setShowSuccess(true);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to submit request');
        }
    };

    const handleRequestRefund = () => {
        setShowRefundModal(true);
    };

    const handleReviewInputChange = (productId, field, value) => {
        setReviewForms((prev) => ({
            ...prev,
            [productId]: {
                ...prev[productId],
                [field]: value
            }
        }));
    };

    const handleReviewSubmit = async (item) => {
        const productId = getProductId(item);
        const form = reviewForms[productId];

        if (!productId || !form) return;

        const hasComment = Boolean(form.comment && form.comment.trim());
        const hasRating = form.rating !== '' && form.rating !== null && form.rating !== undefined;

        if (!hasComment && !hasRating) {
            setReviewFeedback((prev) => ({
                ...prev,
                [productId]: { type: 'error', message: 'Add rating or review message before submitting.' }
            }));
            return;
        }

        setReviewSubmitting((prev) => ({ ...prev, [productId]: true }));
        setReviewFeedback((prev) => ({ ...prev, [productId]: { type: '', message: '' } }));

        try {
            const payload = {
                rating: hasRating ? Number(form.rating) : '',
                comment: form.comment ? form.comment.trim() : ''
            };

            await api.createReview(productId, payload);

            setReviewMeta((prev) => ({
                ...prev,
                [productId]: {
                    exists: true,
                    status: 'approved',
                    adminComment: ''
                }
            }));

            setReviewFeedback((prev) => ({
                ...prev,
                [productId]: {
                    type: 'success',
                    message: 'Review submitted successfully.'
                }
            }));
        } catch (err) {
            setReviewFeedback((prev) => ({
                ...prev,
                [productId]: {
                    type: 'error',
                    message: err.response?.data?.message || 'Failed to submit review.'
                }
            }));
        } finally {
            setReviewSubmitting((prev) => ({ ...prev, [productId]: false }));
        }
    };

    const handleCancelOrder = async () => {
        if (!window.confirm('Are you sure you want to cancel this order?')) return;
        try {
            await api.cancelOrder(id);
            setSuccessConfig({
                title: 'ORDER CANCELLED',
                message: 'Your order has been cancelled successfully.'
            });
            setShowSuccess(true);
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Error cancelling order');
        }
    };

    if (loading) return <div className="container" style={{ paddingTop: '100px' }}>Loading...</div>;
    if (error) return <div className="container" style={{ paddingTop: '100px' }}>Error: {error}</div>;
    const isReturnFlowOrder = Boolean(
        order?.status === 'return-pending' ||
        order?.status === 'returned' ||
        order?.returnRequest?.isRequested ||
        isRefundRequested
    );
    const isDeliveredOrder = Boolean(order?.isDelivered || order?.status === 'delivered');
    const shouldShowOrderTracker = Boolean(!isReturnFlowOrder && !isDeliveredOrder);
    const primaryOrderItem = order?.orderItems?.[0] || null;

    return (
        <div className="container" style={{ paddingTop: '100px', paddingBottom: '4rem' }}>
            <SuccessModal
                show={showSuccess}
                title={successConfig.title}
                message={successConfig.message}
                onClose={() => window.location.reload()}
            />
            <RefundRequestModal 
                show={showRefundModal}
                orderId={id}
                productName={order?.orderItems[0]?.name}
                onClose={() => setShowRefundModal(false)}
                policy={refundConfig?.policy}
                processingTime={refundConfig?.processingTime}
                onSubmitSuccess={() => {
                    setSuccessConfig({
                        title: 'RETURN REQUEST SENT',
                        message: 'Your return request has been submitted successfully.'
                    });
                    setShowSuccess(true);
                    setIsRefundRequested(true);
                }}
            />
            <Link to="/my-orders" style={{ color: '#00f3ff', textDecoration: 'none', marginBottom: '1rem', display: 'inline-block' }}>&larr; Back to Orders</Link>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Order <span className="gradient-text">Details</span></h1>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    {!order.isPaid && order.status !== 'cancelled' && order.paymentMethod !== 'COD' && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                                disabled={paymentLoading}
                                onClick={handlePayment}
                                style={{
                                    background: '#10b981',
                                    color: 'white',
                                    border: 'none',
                                    padding: '10px 20px',
                                    borderRadius: '6px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    opacity: paymentLoading ? 0.7 : 1
                                }}>
                                {paymentLoading ? 'Processing...' : 'Pay Now'}
                            </button>
                            {/* Simulation Button for User Demo */}
                            <button
                                onClick={handleSimulatePayment}
                                style={{
                                    background: 'rgba(255,255,255,0.05)',
                                    color: 'var(--primary)',
                                    border: '1px solid var(--primary)',
                                    padding: '10px 20px',
                                    borderRadius: '6px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    fontSize: '0.8rem'
                                }}>
                                SIMULATE SUCCESS
                            </button>
                        </div>
                    )}
                    {order.status === 'pending' || order.status === 'shipped' ? (
                        <button
                            onClick={handleRequestCancel}
                            style={{
                                background: 'rgba(239, 68, 68, 0.1)',
                                color: '#ef4444',
                                border: '1px solid #ef4444',
                                padding: '10px 20px',
                                borderRadius: '6px',
                                fontWeight: 'bold',
                                cursor: 'pointer'
                            }}>
                            Request Cancellation
                        </button>
                    ) : null}
                    
                    {order.isDelivered && order.status === 'delivered' && !isRefundRequested && (
                        (() => {
                            const deliveryDate = new Date(order.deliveredAt);
                            const now = new Date();
                            const diffDays = Math.ceil(Math.abs(now - deliveryDate) / (1000 * 60 * 60 * 24));
                            const isExpired = diffDays > (refundConfig?.refundWindowDays || 7);
                            
                            return (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <span style={{ 
                                        padding: '6px 12px', 
                                        borderRadius: '6px', 
                                        fontSize: '0.8rem', 
                                        fontWeight: 'bold',
                                        background: isExpired ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                                        color: isExpired ? '#ef4444' : '#10b981',
                                        border: `1px solid ${isExpired ? '#ef4444' : '#10b981'}`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '5px'
                                    }}>
                                        {isExpired ? '❌ Refund Period Expired' : '✅ Eligible for Refund'}
                                    </span>
                                    {!isExpired && (
                                        <button
                                            onClick={handleRequestRefund}
                                            style={{
                                                background: 'rgba(239, 68, 68, 0.1)',
                                                color: '#ef4444',
                                                border: '1px solid #ef4444',
                                                padding: '10px 20px',
                                                borderRadius: '6px',
                                                fontWeight: 'bold',
                                                cursor: 'pointer'
                                            }}>
                                            Return Product
                                        </button>
                                    )}
                                </div>
                            );
                        })()
                    )}
                    <button
                        onClick={printInvoice}
                        style={{
                            background: 'var(--primary)',
                            color: 'black',
                            border: 'none',
                            padding: '10px 20px',
                            borderRadius: '6px',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}>
                        Download Invoice
                    </button>
                </div>
            </div>
            {shouldShowOrderTracker && (
                <>
                    {/* Order Tracker */}
            <div className="glass-panel" style={{ padding: '3rem', borderRadius: '12px', marginBottom: '2rem', overflowX: 'auto' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>
                    {order.status === 'cancelled' ? <span style={{ color: '#ef4444' }}>ORDER CANCELLED</span> : 
                     order.status === 'returned' ? <span style={{ color: '#ef4444' }}>ORDER RETURNED</span> :
                     order.status === 'cancel-pending' ? <span style={{ color: '#f59e0b' }}>CANCELLATION PENDING</span> :
                     order.status === 'return-pending' ? <span style={{ color: '#f59e0b' }}>RETURN PENDING</span> :
                     'Track Your Order'}
                </h2>

                {order.status !== 'cancelled' ? (
                    <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', minWidth: '600px' }}>
                        {/* Progress Bar Container */}
                        <div style={{ position: 'absolute', top: '30px', left: '0', height: '4px', width: '100%', background: '#333', zIndex: 0 }}></div>
                        <div style={{
                            position: 'absolute',
                            top: '30px',
                            left: '0',
                            height: '4px',
                            width: `${order.isDelivered ? '100%' :
                                (order.status === 'shipped' ? '66%' :
                                    (order.isPaid ? '33%' : '0%'))
                                }`,
                            background: 'var(--primary)',
                            zIndex: 0,
                            transition: 'width 0.5s ease'
                        }}></div>

                        {[
                            { label: 'Order Placed', icon: '🛍️', active: true },
                            { label: 'Shipped', icon: '📦', active: order.isPaid && (order.status === 'shipped' || order.status === 'delivered') },
                            { label: 'In Transit', icon: '🚚', active: order.status === 'shipped' || order.status === 'delivered' },
                            { label: 'Delivered', icon: '✅', active: order.isDelivered }
                        ].map((step, index) => (
                            <div key={index} style={{ position: 'relative', zIndex: 1, textAlign: 'center', flex: 1 }}>
                                <div style={{
                                    width: '60px',
                                    height: '60px',
                                    background: step.active ? 'var(--primary)' : '#222',
                                    color: step.active ? '#000' : '#888',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 1rem auto',
                                    fontSize: '1.5rem',
                                    border: `2px solid ${step.active ? 'var(--primary)' : '#444'}`,
                                    transition: 'all 0.3s'
                                }}>
                                    {step.icon}
                                </div>
                                <p style={{
                                    color: step.active ? '#fff' : '#666',
                                    fontWeight: step.active ? 'bold' : 'normal'
                                }}>
                                    {step.label}
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>❌</div>
                        <p style={{ color: '#ef4444', fontSize: '1.2rem' }}>This order has been cancelled.</p>
                    </div>
                )}
            </div>
                </>
            )}

            {/* Request Details */}
            {(order.cancelRequest?.isRequested || (order.returnRequest?.isRequested && !isReturnFlowOrder)) && (
                <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem', border: `1px solid ${order.status.includes('pending') ? '#f59e0b' : '#ef4444'}` }}>
                    <h3 style={{ color: order.status.includes('pending') ? '#f59e0b' : '#ef4444', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {order.cancelRequest?.isRequested ? '⚠️ Cancellation Request Details' : '🔄 Return Request Details'}
                    </h3>
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px' }}>
                        <p style={{ margin: '0 0 0.5rem 0' }}><strong>Reason:</strong> {order.cancelRequest?.isRequested ? order.cancelRequest.reason : order.returnRequest.reason}</p>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-dim)' }}>
                            <strong>Requested On:</strong> {new Date(order.cancelRequest?.isRequested ? order.cancelRequest.requestedAt : order.returnRequest.requestedAt).toLocaleString()}
                        </p>
                        <p style={{ marginTop: '1rem', fontSize: '0.9rem', fontStyle: 'italic', opacity: 0.8 }}>
                            Our administrative team is currently reviewing your request. You will be notified once a decision is made.
                        </p>
                    </div>
                </div>
            )}

            {!isReturnFlowOrder && (order.isDelivered || order.status === 'delivered' || order.deliveredAt) && (
                <div id="review-section" className="glass-panel" style={{ padding: '2rem', borderRadius: '12px', marginBottom: '2rem' }}>
                    <h3 style={{ marginTop: 0, marginBottom: '0.4rem', color: 'var(--primary)' }}>Rate & Review Product</h3>
                    <p style={{ marginTop: 0, color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                        Rating and review are optional. You can submit either one.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
                        {[primaryOrderItem].filter(Boolean).map((item, index) => {
                            const productId = getProductId(item);
                            const form = reviewForms[productId] || { rating: 5, comment: '' };
                            const meta = reviewMeta[productId] || { exists: false, status: '', adminComment: '' };
                            const feedback = reviewFeedback[productId];
                            const isSubmitting = Boolean(reviewSubmitting[productId]);

                            return (
                                <div key={`${productId}-${index}`} style={{ padding: '1rem', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', background: 'rgba(255,255,255,0.02)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', marginBottom: '0.8rem', flexWrap: 'wrap' }}>
                                        <strong>{item.name}</strong>
                                        {meta.exists && (
                                            <span
                                                style={{
                                                    fontSize: '0.75rem',
                                                    padding: '4px 10px',
                                                    borderRadius: '20px',
                                                    fontWeight: '700',
                                                    background:
                                                        meta.status === 'approved'
                                                            ? 'rgba(16,185,129,0.1)'
                                                            : meta.status === 'rejected'
                                                                ? 'rgba(239,68,68,0.1)'
                                                                : 'rgba(16,185,129,0.1)',
                                                    color:
                                                        meta.status === 'approved'
                                                            ? '#10b981'
                                                            : meta.status === 'rejected'
                                                                ? '#ef4444'
                                                                : '#10b981'
                                                }}
                                            >
                                                {meta.status === 'approved'
                                                    ? 'Published'
                                                    : meta.status === 'rejected'
                                                        ? 'Rejected'
                                                        : 'Published'}
                                            </span>
                                        )}
                                    </div>

                                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.8rem', flexWrap: 'wrap' }}>
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => handleReviewInputChange(productId, 'rating', star)}
                                                style={{
                                                    border: '1px solid rgba(255,255,255,0.15)',
                                                    background: Number(form.rating) >= star ? 'rgba(251,191,36,0.2)' : 'transparent',
                                                    color: '#fbbf24',
                                                    borderRadius: '6px',
                                                    width: '38px',
                                                    height: '34px',
                                                    cursor: 'pointer',
                                                    fontSize: '1rem'
                                                }}
                                            >
                                                ★
                                            </button>
                                        ))}
                                        <button
                                            type="button"
                                            onClick={() => handleReviewInputChange(productId, 'rating', '')}
                                            style={{
                                                border: '1px solid rgba(255,255,255,0.15)',
                                                background: form.rating ? 'transparent' : 'rgba(255,255,255,0.08)',
                                                color: '#cbd5e1',
                                                borderRadius: '6px',
                                                height: '34px',
                                                padding: '0 10px',
                                                cursor: 'pointer',
                                                fontSize: '0.8rem'
                                            }}
                                        >
                                            No rating
                                        </button>
                                    </div>

                                    <textarea
                                        value={form.comment}
                                        onChange={(e) => handleReviewInputChange(productId, 'comment', e.target.value)}
                                        placeholder="Write your review..."
                                        rows={3}
                                        style={{
                                            width: '100%',
                                            borderRadius: '8px',
                                            border: '1px solid rgba(255,255,255,0.12)',
                                            background: 'rgba(0,0,0,0.25)',
                                            color: '#fff',
                                            padding: '0.7rem',
                                            resize: 'vertical'
                                        }}
                                    />

                                    {meta.status === 'rejected' && meta.adminComment && (
                                        <p style={{ margin: '0.6rem 0 0', color: '#fca5a5', fontSize: '0.85rem' }}>
                                            Admin note: {meta.adminComment}
                                        </p>
                                    )}

                                    {feedback?.message && (
                                        <p
                                            style={{
                                                margin: '0.6rem 0 0',
                                                color: feedback.type === 'success' ? '#10b981' : '#ef4444',
                                                fontSize: '0.85rem'
                                            }}
                                        >
                                            {feedback.message}
                                        </p>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => handleReviewSubmit(item)}
                                        disabled={isSubmitting}
                                        style={{
                                            marginTop: '0.8rem',
                                            padding: '9px 14px',
                                            borderRadius: '8px',
                                            border: '1px solid rgba(16,185,129,0.5)',
                                            background: 'rgba(16,185,129,0.1)',
                                            color: '#10b981',
                                            fontWeight: '700',
                                            cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                            opacity: isSubmitting ? 0.7 : 1
                                        }}
                                    >
                                        {isSubmitting ? 'Submitting...' : meta.exists ? 'Update Review' : 'Submit Review'}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            <div className="grid-2-cols" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
                {/* Order Items */}
                <div className="glass-panel" style={{ padding: '2rem', borderRadius: '12px' }}>
                    <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>Product Details</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {[primaryOrderItem].filter(Boolean).map((item, index) => (
                            <div key={index} style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', borderBottom: 'none', paddingBottom: '0' }}>
                                <img src={item.image} alt={item.name} style={{ width: '80px', height: '80px', borderRadius: '8px', objectFit: 'cover' }} />
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>{item.name}</h4>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-dim)' }}>
                                        <span>Quantity: {item.qty}</span>
                                        <span>₹{item.price.toLocaleString('en-IN')} each</span>
                                    </div>
                                </div>
                                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                    ₹{(item.qty * item.price).toLocaleString('en-IN')}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Summary Info */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div className="glass-panel" style={{ padding: '2rem', borderRadius: '12px' }}>
                        <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>Shipping Address</h3>
                        <p style={{ margin: '0 0 0.5rem 0', fontWeight: 'bold' }}>{order.user?.name}</p>
                        <p style={{ margin: '0 0 0.2rem 0', color: 'var(--text-dim)' }}>{order.shippingAddress.address}</p>
                        <p style={{ margin: '0 0 1rem 0', color: 'var(--text-dim)' }}>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                        <p style={{ margin: 0 }}>📞 {order.shippingAddress.phone || 'Phone not provided'}</p>
                    </div>

                    <div className="glass-panel" style={{ padding: '2rem', borderRadius: '12px' }}>
                        <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>Order Summary</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-dim)' }}>
                                <span>Subtotal</span>
                                <span>₹{order.itemsPrice ? order.itemsPrice.toLocaleString('en-IN') : (order.totalPrice - (order.taxPrice || 0) - (order.shippingPrice || 0)).toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-dim)' }}>
                                <span>Tax (18%)</span>
                                <span>₹{order.taxPrice.toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-dim)' }}>
                                <span>Shipping</span>
                                <span>{order.shippingPrice === 0 ? 'FREE' : `₹${order.shippingPrice.toLocaleString('en-IN')}`}</span>
                            </div>
                            {order.discountPrice > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#10b981', fontWeight: 'bold' }}>
                                    <span>Discount</span>
                                    <span>-₹{order.discountPrice.toLocaleString('en-IN')}</span>
                                </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--primary)' }}>
                                <span>Total</span>
                                <span>₹{order.totalPrice.toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            {/* Hidden invoice area for print/download only */}
            <div style={{ display: 'none' }}>
                <div id="invoice-area" style={{ padding: '20px', background: 'white', color: 'black', fontFamily: "'Poppins', sans-serif" }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #eee', paddingBottom: '10px', marginBottom: '15px' }}>
                        <div>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0 }}>CamWorld</h2>
                            <p style={{ color: '#666', margin: '5px 0 0 0', fontSize: '0.9rem' }}>Security Solutions</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <h3 style={{ margin: 0, color: '#333', fontSize: '1.2rem' }}>INVOICE</h3>
                            <p style={{ color: '#666', margin: '5px 0 0 0', fontSize: '0.9rem' }}>#{order._id}</p>
                            <p style={{ color: '#666', margin: 0, fontSize: '0.9rem' }}>Date: {new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                    </div>

                    <div className="grid-2-cols" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                        <div>
                            <h4 style={{ color: '#888', margin: '0 0 5px 0', textTransform: 'uppercase', fontSize: '0.75rem' }}>Bill To</h4>
                            <p style={{ fontWeight: 'bold', fontSize: '1rem', margin: 0 }}>{order.user?.name}</p>
                            <p style={{ margin: '2px 0', color: '#444', fontSize: '0.9rem' }}>{order.shippingAddress.address}</p>
                            <p style={{ margin: 0, color: '#444', fontSize: '0.9rem' }}>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                            <p style={{ margin: 0, color: '#444', fontSize: '0.9rem' }}>{order.shippingAddress.country}</p>
                            <p style={{ margin: '5px 0 0 0', color: '#444', fontSize: '0.9rem' }}>{order.user?.email}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <h4 style={{ color: '#888', margin: '0 0 5px 0', textTransform: 'uppercase', fontSize: '0.75rem' }}>Payment Status</h4>
                            <p style={{ fontWeight: 'bold', color: order.isPaid ? 'green' : 'red', fontSize: '1rem', margin: 0 }}>
                                {order.isPaid ? 'PAID' : 'NOT PAID'}
                            </p>
                            <p style={{ color: '#666', margin: '2px 0 0 0', fontSize: '0.9rem' }}>Method: {order.paymentMethod}</p>

                            <h4 style={{ color: '#888', margin: '15px 0 5px 0', textTransform: 'uppercase', fontSize: '0.75rem' }}>Order Status</h4>
                            <p style={{ fontWeight: 'bold', color: order.status === 'cancelled' ? '#ef4444' : (order.isDelivered ? 'green' : (order.isPaid ? '#eab308' : '#fbbf24')), fontSize: '1rem', margin: 0 }}>
                                {order.status === 'cancelled' ? 'CANCELLED' : (order.isDelivered ? 'DELIVERED' : (order.isPaid ? 'PROCESSING' : 'PAYMENT PENDING'))}
                            </p>
                            {order.isDelivered && <p style={{ color: '#666', margin: '2px 0 0 0', fontSize: '0.9rem' }}>On: {new Date(order.deliveredAt).toLocaleDateString()}</p>}
                        </div>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '15px', fontSize: '0.9rem' }}>
                        <thead>
                            <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee', textAlign: 'left' }}>
                                <th style={{ padding: '8px', color: '#555' }}>Item</th>
                                <th style={{ padding: '8px', color: '#555', textAlign: 'center' }}>Qty</th>
                                <th style={{ padding: '8px', color: '#555', textAlign: 'right' }}>Price</th>
                                <th style={{ padding: '8px', color: '#555', textAlign: 'right' }}>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {order.orderItems.map((item, index) => (
                                <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                                    <td style={{ padding: '8px', fontWeight: '500' }}>{item.name}</td>
                                    <td style={{ padding: '8px', textAlign: 'center' }}>{item.qty}</td>
                                    <td style={{ padding: '8px', textAlign: 'right' }}>₹{item.price.toLocaleString('en-IN')}</td>
                                    <td style={{ padding: '8px', textAlign: 'right' }}>₹{(item.price * item.qty).toLocaleString('en-IN')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '0.9rem' }}>
                        <div style={{ width: '250px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', color: '#666' }}>
                                <span>Subtotal</span>
                                <span>₹{order.itemsPrice ? order.itemsPrice.toLocaleString('en-IN') : (order.totalPrice - order.taxPrice - order.shippingPrice).toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', color: '#666' }}>
                                <span>Tax (18%)</span>
                                <span>₹{order.taxPrice.toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#666' }}>
                                <span>Shipping</span>
                                <span>{order.shippingPrice === 0 ? 'Free' : `₹${order.shippingPrice}`}</span>
                            </div>
                            {order.discountPrice > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: 'green', fontWeight: 'bold' }}>
                                    <span>Discount</span>
                                    <span>-₹{order.discountPrice.toLocaleString('en-IN')}</span>
                                </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #eee', paddingTop: '8px', fontWeight: 'bold', fontSize: '1rem' }}>
                                <span>Total</span>
                                <span>₹{order.totalPrice.toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    </div>

                    <div style={{ marginTop: '20px', textAlign: 'center', color: '#888', fontSize: '0.8rem', borderTop: '1px solid #eee', paddingTop: '10px' }}>
                        <p style={{ margin: '0 0 3px 0' }}>Thank you for shopping with CamWorld!</p>
                        <p style={{ margin: 0 }}>For support, email us at camworld193@gmail.com</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderDetailsPage;
