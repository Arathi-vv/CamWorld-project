import React, { useState, useMemo } from 'react';
import { ThumbsUp, CheckCircle2, Image as ImageIcon, SearchX, X } from 'lucide-react';
import * as api from '../api';

const ProductReviews = ({ productId, initialReviews, averageRating, totalReviews }) => {
    const [reviews, setReviews] = useState(initialReviews);
    const [sortBy, setSortBy] = useState('recent'); // 'recent', 'helpful'
    const [filterRating, setFilterRating] = useState('all'); // 'all', 5, 4, 3, 2, 1
    const [filterHasImage, setFilterHasImage] = useState(false);
    
    // Form state
    const [showForm, setShowForm] = useState(false);
    const [formRating, setFormRating] = useState(5);
    const [formComment, setFormComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formError, setFormError] = useState('');
    
    // User info for upvoting check (optional visual state)
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    const roundedAverage = Math.round(averageRating || 0);

    // Calculate rating breakdown
    const breakdown = useMemo(() => {
        const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0, 0: 0 };
        reviews.forEach(r => {
            const rating = r.rating ? Math.max(1, Math.min(5, Math.round(Number(r.rating)))) : 0;
            counts[rating]++;
        });
        return counts;
    }, [reviews]);

    const totalValidRatings = Object.keys(breakdown).filter(k => k !== '0').reduce((acc, k) => acc + breakdown[k], 0);

    const filteredAndSortedReviews = useMemo(() => {
        let result = [...reviews];
        
        // Filter
        if (filterRating !== 'all') {
            result = result.filter(r => r.rating && Math.round(Number(r.rating)) === Number(filterRating));
        }
        if (filterHasImage) {
            result = result.filter(r => r.images && r.images.length > 0);
        }

        // Sort
        if (sortBy === 'recent') {
            result.sort((a, b) => new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now()));
        } else if (sortBy === 'helpful') {
            result.sort((a, b) => (b.helpfulVotes || 0) - (a.helpfulVotes || 0));
        }

        return result;
    }, [reviews, sortBy, filterRating, filterHasImage]);

    const handleUpvote = async (reviewId) => {
        if (!userInfo) {
            alert('Please login to upvote reviews');
            return;
        }

        try {
            // Optimistic update
            setReviews(prev => prev.map(r => {
                if (r._id === reviewId) {
                    const hasVoted = r.helpfulBy?.includes(userInfo._id);
                    const newVotes = hasVoted ? Math.max(0, (r.helpfulVotes || 1) - 1) : (r.helpfulVotes || 0) + 1;
                    const newHelpfulBy = hasVoted 
                        ? (r.helpfulBy || []).filter(id => id !== userInfo._id) 
                        : [...(r.helpfulBy || []), userInfo._id];
                    return { ...r, helpfulVotes: newVotes, helpfulBy: newHelpfulBy };
                }
                return r;
            }));

            // Call API (Add this endpoint in backend later: PUT /api/products/:id/reviews/:reviewId/helpful)
            const { data } = await api.upvoteReview(productId, reviewId);
            
            // Sync with backend if needed, but optimistic is usually fine
            setReviews(prev => prev.map(r => r._id === reviewId ? { ...r, helpfulVotes: data.helpfulVotes, helpfulBy: r.helpfulBy } : r));

        } catch (error) {
            console.error('Failed to upvote', error);
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        setIsSubmitting(true);
        try {
            const payload = { rating: formRating, comment: formComment };
            await api.createReview(productId, payload);
            alert('Review submitted successfully. It will be published after approval.');
            setShowForm(false);
            setFormComment('');
            setFormRating(5);
        } catch (error) {
            setFormError(error.response?.data?.message || 'Failed to submit review');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={{ marginTop: '4rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '2rem', position: 'relative' }}>
            {showForm && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ background: '#111', padding: '2rem', borderRadius: '16px', width: '90%', maxWidth: '500px', position: 'relative', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <button onClick={() => setShowForm(false)} style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={20} /></button>
                        <h3 style={{ marginTop: 0, marginBottom: '1.5rem', color: '#fff' }}>Write a Review</h3>
                        {formError && <div style={{ padding: '10px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem' }}>{formError}</div>}
                        <form onSubmit={handleReviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>Rating</label>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button 
                                            key={star} 
                                            type="button" 
                                            onClick={() => setFormRating(star)}
                                            style={{ background: 'none', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', width: '40px', height: '40px', fontSize: '1.2rem', color: formRating >= star ? '#fbbf24' : 'rgba(255,255,255,0.2)', cursor: 'pointer' }}
                                        >
                                            ★
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>Comment</label>
                                <textarea 
                                    value={formComment} 
                                    onChange={(e) => setFormComment(e.target.value)}
                                    placeholder="Share details of your own experience at this place"
                                    required
                                    rows={4}
                                    style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', resize: 'vertical' }}
                                />
                            </div>
                            <button type="submit" disabled={isSubmitting} style={{ padding: '14px', background: 'var(--primary)', color: '#000', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: isSubmitting ? 'not-allowed' : 'pointer', opacity: isSubmitting ? 0.7 : 1 }}>
                                {isSubmitting ? 'Submitting...' : 'Submit Review'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '2rem', marginBottom: '3rem' }}>
                
                {/* Left: Overall Rating & Breakdown */}
                <div style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap', flex: '1 1 500px' }}>
                    {/* Overall Score */}
                    <div style={{ textAlign: 'center', minWidth: '150px' }}>
                        <h2 style={{ fontSize: '1.2rem', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1rem', marginTop: 0 }}>Customer Reviews</h2>
                        <div style={{ fontSize: '4rem', fontWeight: '900', lineHeight: 1, color: '#fff' }}>
                            {averageRating > 0 ? averageRating.toFixed(1) : '0.0'}
                        </div>
                        <div style={{ color: '#fbbf24', fontSize: '1.5rem', margin: '0.5rem 0' }}>
                            {'★'.repeat(roundedAverage)}{'☆'.repeat(5 - roundedAverage)}
                        </div>
                        <p style={{ margin: 0, color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>Based on {totalReviews} reviews</p>
                    </div>

                    {/* Breakdown Bars */}
                    <div style={{ flex: 1, minWidth: '250px' }}>
                        {[5, 4, 3, 2, 1].map(star => {
                            const count = breakdown[star] || 0;
                            const percentage = totalValidRatings > 0 ? (count / totalValidRatings) * 100 : 0;
                            return (
                                <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '8px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', width: '45px', color: '#fbbf24', fontSize: '0.9rem', fontWeight: 'bold' }}>
                                        {star} ★
                                    </div>
                                    <div style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                                        <div style={{ width: `${percentage}%`, height: '100%', background: '#fbbf24', borderRadius: '10px' }}></div>
                                    </div>
                                    <div style={{ width: '40px', textAlign: 'right', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>
                                        {count}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Right: Write Review CTA */}
                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center', minWidth: '280px' }}>
                    <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>Share your thoughts</h3>
                    <p style={{ margin: '0 0 1.5rem 0', fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>If you’ve used this product, share your experience with other customers.</p>
                    <button 
                        onClick={() => {
                            if (!userInfo) { alert('Please login to write a review'); return; }
                            setShowForm(true);
                        }}
                        style={{ width: '100%', padding: '12px', background: 'var(--primary)', color: '#000', border: 'none', borderRadius: '8px', fontWeight: '900', cursor: 'pointer', textTransform: 'uppercase' }}
                    >
                        Write a Review
                    </button>
                    <p style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>
                        * Only verified purchasers can review from their orders page.
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
                <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px 16px', borderRadius: '8px', outline: 'none' }}
                >
                    <option value="recent">Most Recent</option>
                    <option value="helpful">Most Helpful</option>
                </select>

                <select 
                    value={filterRating} 
                    onChange={(e) => setFilterRating(e.target.value)}
                    style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px 16px', borderRadius: '8px', outline: 'none' }}
                >
                    <option value="all">All Ratings</option>
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                </select>

                <button 
                    onClick={() => setFilterHasImage(!filterHasImage)}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', background: filterHasImage ? 'rgba(0, 225, 255, 0.1)' : 'rgba(0,0,0,0.3)', border: `1px solid ${filterHasImage ? '#00e1ff' : 'rgba(255,255,255,0.1)'}`, color: filterHasImage ? '#00e1ff' : '#fff', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}
                >
                    <ImageIcon size={16} /> With Images
                </button>
            </div>

            {/* Reviews List */}
            {filteredAndSortedReviews.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem 0', color: 'rgba(255,255,255,0.4)' }}>
                    <SearchX size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                    <p>No reviews match your filters.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {filteredAndSortedReviews.map((review) => {
                        const numericRating = Number(review.rating);
                        const reviewStars = Number.isFinite(numericRating) ? Math.max(0, Math.min(5, Math.round(numericRating))) : 0;
                        const dateStr = review.createdAt ? new Date(review.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Unknown Date';
                        const hasVoted = review.helpfulBy?.includes(userInfo?._id);

                        return (
                            <div key={review._id} style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                                    
                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--primary)' }}>
                                            {review.name?.charAt(0).toUpperCase() || 'U'}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 'bold', fontSize: '1.05rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                {review.name}
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '2px 8px', borderRadius: '10px' }}>
                                                    <CheckCircle2 size={12} /> Verified Purchase
                                                </span>
                                            </div>
                                            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', marginTop: '2px' }}>
                                                {dateStr}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div>
                                        {reviewStars > 0 ? (
                                            <div style={{ color: '#fbbf24', fontSize: '1.1rem' }}>
                                                {'★'.repeat(reviewStars)}{'☆'.repeat(5 - reviewStars)}
                                            </div>
                                        ) : (
                                            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', fontStyle: 'italic' }}>Rating not provided</span>
                                        )}
                                    </div>
                                </div>

                                {review.comment && (
                                    <p style={{ margin: '0 0 1.5rem 0', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6, fontSize: '0.95rem' }}>
                                        {review.comment}
                                    </p>
                                )}

                                {review.images && review.images.length > 0 && (
                                    <div style={{ display: 'flex', gap: '10px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                                        {review.images.map((img, i) => (
                                            <div key={i} style={{ width: '80px', height: '80px', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                                                <img src={img} alt="Review attachment" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
                                    <button 
                                        onClick={() => handleUpvote(review._id)}
                                        style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: hasVoted ? '#00e1ff' : 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: hasVoted ? 'bold' : 'normal', transition: '0.2s' }}
                                    >
                                        <ThumbsUp size={16} fill={hasVoted ? '#00e1ff' : 'none'} />
                                        Helpful {review.helpfulVotes > 0 && `(${review.helpfulVotes})`}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ProductReviews;
