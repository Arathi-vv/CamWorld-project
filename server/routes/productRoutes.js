const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const { protect, admin } = require('../middleware/authMiddleware');
const { recalculateProductReviewMetrics, sanitizeProductForPublic } = require('../utils/reviewUtils');

// @desc    Get all products with filters
// @route   GET /api/products
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { keyword, brand, category, minPrice, maxPrice } = req.query;
        let query = {};

        if (keyword) {
            query.name = { $regex: keyword, $options: 'i' };
        }
        if (brand) {
            query.brand = brand;
        }
        if (category) {
            query.category = category;
        }
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        const products = await Product.find(query).lean();
        const sanitizedProducts = await Promise.all(
            products.map((product) => sanitizeProductForPublic(product))
        );
        res.json(sanitizedProducts);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Get related products
// @route   GET /api/products/:id/related
// @access  Public
router.get('/:id/related', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            const related = await Product.find({
                _id: { $ne: product._id },
                category: product.category
            }).limit(4).lean();
            
            const sanitizedRelated = await Promise.all(
                related.map((item) => sanitizeProductForPublic(item))
            );
            res.json(sanitizedRelated);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Get current logged-in user's review for a product
// @route   GET /api/products/:id/my-review
// @access  Private
router.get('/:id/my-review', protect, async (req, res) => {
    try {
        const productId = req.params.id;
        const review = await Review.findOne({
            productId: productId,
            user: req.user._id
        });

        res.json({ review: review || null });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id).lean();
        if (product) {
            const sanitized = await sanitizeProductForPublic(product);
            res.json(sanitized);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
    try {
        const {
            name, description, category, brand, price, discount,
            stock, images, specs, status, manualUrl, isNonRefundable
        } = req.body;

        const product = new Product({
            name, description, category, brand, price, discount,
            stock, images, specs, status, manualUrl, isNonRefundable
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(400).json({ message: 'Invalid product data', error: error.message });
    }
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const {
            name, description, category, brand, price, discount,
            stock, images, specs, status, manualUrl, isNonRefundable
        } = req.body;

        const product = await Product.findById(req.params.id);

        if (product) {
            product.name = name || product.name;
            product.description = description || product.description;
            product.category = category || product.category;
            product.brand = brand || product.brand;
            product.price = price || product.price;
            product.discount = discount !== undefined ? discount : product.discount;
            product.stock = stock !== undefined ? stock : product.stock;
            product.images = images || product.images;
            product.specs = specs || product.specs;
            product.status = status || product.status;
            product.manualUrl = manualUrl || product.manualUrl;
            product.isNonRefundable = isNonRefundable !== undefined ? isNonRefundable : product.isNonRefundable;

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(400).json({ message: 'Invalid product data', error: error.message });
    }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            await product.deleteOne(); 
            // Also delete associated reviews
            await Review.deleteMany({ productId: product._id });
            res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
router.post('/:id/reviews', protect, async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const productId = req.params.id;
        const hasRating = rating !== undefined && rating !== null && String(rating).trim() !== '';
        const parsedComment = typeof comment === 'string' ? comment.trim() : '';
        const hasComment = Boolean(parsedComment);

        if (!hasRating && !hasComment) {
            return res.status(400).json({ message: 'Rating or review message is required' });
        }

        let parsedRating = null;
        if (hasRating) {
            parsedRating = Number(rating);
            if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
                return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
            }
        }

        const product = await Product.findById(productId);
        if (!product) {
             return res.status(404).json({ message: 'Product not found' });
        }

        let review = await Review.findOne({
            productId: productId,
            user: req.user._id
        });

        if (review) {
            if (rating !== undefined) {
                review.rating = hasRating ? parsedRating : undefined;
            }
            if (comment !== undefined) {
                review.comment = parsedComment;
            }
            review.status = 'approved';
            review.adminComment = '';
            review.moderatedAt = null;
            review.moderatedBy = null;
            await review.save();
            
            await recalculateProductReviewMetrics(product);
            await product.save();
            
            return res.status(200).json({
                message: 'Review updated successfully',
                status: review.status
            });
        }

        // Customer can review only after delivery.
        const deliveredOrder = await Order.findOne({
            user: req.user._id,
            orderItems: { $elemMatch: { product: productId } },
            $or: [
                { isDelivered: true },
                { deliveredAt: { $ne: null } },
                { status: { $in: ['return-pending', 'returned'] } }
            ]
        }).select('_id');

        if (!deliveredOrder) {
            return res.status(400).json({ message: 'You can review only delivered products' });
        }

        const reviewData = {
            productId: productId,
            user: req.user._id,
            name: req.user.name,
            status: 'approved'
        };
        if (hasRating) reviewData.rating = parsedRating;
        if (hasComment) reviewData.comment = parsedComment;

        review = new Review(reviewData);

        await review.save();
        
        await recalculateProductReviewMetrics(product);
        await product.save();
        
        res.status(201).json({ message: 'Review submitted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// @desc    Upvote/Downvote a review
// @route   PUT /api/products/:id/reviews/:reviewId/helpful
// @access  Private
router.put('/:id/reviews/:reviewId/helpful', protect, async (req, res) => {
    try {
        const review = await Review.findById(req.params.reviewId);
        if (!review) return res.status(404).json({ message: 'Review not found' });

        if (review.helpfulBy.includes(req.user._id)) {
            // Remove vote
            review.helpfulBy = review.helpfulBy.filter(id => String(id) !== String(req.user._id));
            review.helpfulVotes = review.helpfulBy.length;
        } else {
            // Add vote
            review.helpfulBy.push(req.user._id);
            review.helpfulVotes = review.helpfulBy.length;
        }
        await review.save();
        res.json({ message: 'Vote updated', helpfulVotes: review.helpfulVotes });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
