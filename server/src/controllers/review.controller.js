const Review = require('../models/Review');
const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { paginate, paginationMeta } = require('../utils/pagination');
const { uploadMultiple, deleteMultiple } = require('../services/cloudinary.service');

// @desc    Create review
// @route   POST /api/reviews
// @access  Private
const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, title, comment } = req.body;

  // Check if user already reviewed this product
  const existing = await Review.findOne({ user: req.user._id, product: productId });
  if (existing) {
    throw new ApiError(400, 'You have already reviewed this product');
  }

  // Check if user has purchased this product (verified purchase)
  const hasPurchased = await Order.findOne({
    user: req.user._id,
    'orderItems.product': productId,
    orderStatus: 'delivered',
  });

  // Handle review images
  let images = [];
  if (req.files && req.files.length > 0) {
    const buffers = req.files.map((f) => f.buffer);
    images = await uploadMultiple(buffers, 'reviews');
  }

  const review = await Review.create({
    user: req.user._id,
    product: productId,
    rating,
    title: title || '',
    comment,
    images,
    isVerifiedPurchase: !!hasPurchased,
  });

  await review.populate('user', 'name avatar');

  res.status(201).json(new ApiResponse(201, { review }, 'Review added'));
});

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public
const getProductReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);

  const filter = { product: req.params.productId };
  const total = await Review.countDocuments(filter);

  const reviews = await Review.find(filter)
    .populate('user', 'name avatar')
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  res.json(
    new ApiResponse(200, {
      reviews,
      pagination: paginationMeta(total, page, limit),
    })
  );
});

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private
const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to update this review');
  }

  const { rating, title, comment } = req.body;
  if (rating) review.rating = rating;
  if (title !== undefined) review.title = title;
  if (comment) review.comment = comment;

  // Handle new images
  if (req.files && req.files.length > 0) {
    const buffers = req.files.map((f) => f.buffer);
    const newImages = await uploadMultiple(buffers, 'reviews');
    review.images = [...review.images, ...newImages];
  }

  await review.save();
  await review.populate('user', 'name avatar');

  res.json(new ApiResponse(200, { review }, 'Review updated'));
});

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to delete this review');
  }

  // Delete review images from Cloudinary
  if (review.images.length > 0) {
    await deleteMultiple(review.images.map((img) => img.public_id));
  }

  await Review.findByIdAndDelete(req.params.id);

  res.json(new ApiResponse(200, null, 'Review deleted'));
});

// @desc    Get my reviews
// @route   GET /api/reviews/mine
// @access  Private
const getMyReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);

  const total = await Review.countDocuments({ user: req.user._id });
  const reviews = await Review.find({ user: req.user._id })
    .populate('product', 'name slug images')
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  res.json(
    new ApiResponse(200, {
      reviews,
      pagination: paginationMeta(total, page, limit),
    })
  );
});

module.exports = {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
  getMyReviews,
};
