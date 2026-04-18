const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { uploadMultiple } = require('../middleware/upload.middleware');

// Public
router.get('/product/:productId', reviewController.getProductReviews);

// Protected
router.post('/', authenticate, uploadMultiple('images', 3), reviewController.createReview);
router.get('/mine', authenticate, reviewController.getMyReviews);
router.put('/:id', authenticate, uploadMultiple('images', 3), reviewController.updateReview);
router.delete('/:id', authenticate, reviewController.deleteReview);

module.exports = router;
