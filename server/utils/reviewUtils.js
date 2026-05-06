const Review = require('../models/Review');

const isReviewApproved = (review) => {
    return review.status !== 'rejected';
};

const recalculateProductReviewMetrics = async (product) => {
    if (!product) return;
    
    // Fetch all approved reviews for this product
    const approvedReviews = await Review.find({
        productId: product._id,
        status: { $ne: 'rejected' }
    });

    const safeRatings = approvedReviews
        .map((review) => Number(review.rating))
        .filter((rating) => Number.isFinite(rating) && rating >= 1 && rating <= 5);

    product.numReviews = approvedReviews.length;
    product.rating = safeRatings.length
        ? safeRatings.reduce((sum, value) => sum + value, 0) / safeRatings.length
        : 0;
};

const sanitizeProductForPublic = async (product) => {
    // If it's a lean object or mongoose doc
    const productId = product._id;
    
    const approvedReviews = await Review.find({
        productId: productId,
        status: { $ne: 'rejected' }
    }).populate('user', 'name');

    const safeRatings = approvedReviews
        .map((review) => Number(review.rating))
        .filter((rating) => Number.isFinite(rating) && rating >= 1 && rating <= 5);

    const rating = safeRatings.length
        ? safeRatings.reduce((sum, r) => sum + r, 0) / safeRatings.length
        : 0;

    return {
        ...(product.toObject ? product.toObject() : product),
        reviews: approvedReviews,
        numReviews: approvedReviews.length,
        rating: rating
    };
};

module.exports = {
    isReviewApproved,
    recalculateProductReviewMetrics,
    sanitizeProductForPublic
};
