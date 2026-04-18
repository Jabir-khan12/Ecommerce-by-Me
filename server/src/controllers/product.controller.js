const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { paginate, paginationMeta } = require('../utils/pagination');
const { uploadMultiple, deleteMultiple } = require('../services/cloudinary.service');

// @desc    Get all products with filters, search, sort, pagination
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = { isActive: true };

  // Text search
  if (req.query.keyword || req.query.search) {
    const term = req.query.keyword || req.query.search;
    filter.$or = [
      { name: { $regex: term, $options: 'i' } },
      { description: { $regex: term, $options: 'i' } },
      { tags: { $regex: term, $options: 'i' } },
    ];
  }

  // Category filter
  if (req.query.category) {
    filter.category = req.query.category;
  }

  // Brand filter
  if (req.query.brand) {
    filter.brand = { $regex: req.query.brand, $options: 'i' };
  }

  // Price range
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) filter.price.$gte = parseFloat(req.query.minPrice);
    if (req.query.maxPrice) filter.price.$lte = parseFloat(req.query.maxPrice);
  }

  // Rating filter
  if (req.query.rating) {
    filter.averageRating = { $gte: parseFloat(req.query.rating) };
  }

  // In stock only
  if (req.query.inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  // Sort — accepts both frontend values (e.g. '-createdAt', 'price') and named sorts
  let sort = { createdAt: -1 }; // Default: newest
  const sortParam = req.query.sort;
  if (sortParam) {
    switch (sortParam) {
      case 'price':
      case 'price_asc':
        sort = { price: 1 };
        break;
      case '-price':
      case 'price_desc':
        sort = { price: -1 };
        break;
      case '-averageRating':
      case 'rating':
        sort = { averageRating: -1 };
        break;
      case '-sold':
      case 'best_selling':
        sort = { sold: -1 };
        break;
      case 'name':
        sort = { name: 1 };
        break;
      case 'createdAt':
      case 'oldest':
        sort = { createdAt: 1 };
        break;
      case '-createdAt':
      default:
        sort = { createdAt: -1 };
        break;
    }
  }

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .select('name slug price compareAtPrice images averageRating numReviews stock brand category sold isFeatured')
    .populate('category', 'name slug')
    .sort(sort)
    .skip(skip)
    .limit(limit);

  res.json(
    new ApiResponse(200, {
      products,
      pagination: paginationMeta(total, page, limit),
    })
  );
});

// @desc    Get single product by slug
// @route   GET /api/products/:slug
// @access  Public
const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true })
    .populate('category', 'name slug')
    .populate('seller', 'name avatar');

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  res.json(new ApiResponse(200, { product }));
});

// @desc    Get product by ID (admin)
// @route   GET /api/products/id/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('seller', 'name avatar');

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  res.json(new ApiResponse(200, { product }));
});

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
const getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isFeatured: true, isActive: true })
    .select('name slug price compareAtPrice images averageRating numReviews stock')
    .populate('category', 'name slug')
    .limit(8);

  res.json(new ApiResponse(200, { products }));
});

// @desc    Get related products
// @route   GET /api/products/:id/related
// @access  Public
const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  })
    .select('name slug price compareAtPrice images averageRating numReviews stock')
    .limit(4);

  res.json(new ApiResponse(200, { products: related }));
});

// @desc    Create product
// @route   POST /api/products
// @access  Admin/Seller
const createProduct = asyncHandler(async (req, res) => {
  const productData = { ...req.body, seller: req.user._id };

  // Handle tags — if string, split by comma
  if (typeof productData.tags === 'string') {
    productData.tags = productData.tags.split(',').map((t) => t.trim());
  }

  // Handle variants — parse if string
  if (typeof productData.variants === 'string') {
    try {
      productData.variants = JSON.parse(productData.variants);
    } catch {
      productData.variants = [];
    }
  }

  // Handle specifications
  if (typeof productData.specifications === 'string') {
    try {
      productData.specifications = JSON.parse(productData.specifications);
    } catch {
      productData.specifications = {};
    }
  }

  // Handle image uploads
  if (req.files && req.files.length > 0) {
    const buffers = req.files.map((f) => f.buffer);
    productData.images = await uploadMultiple(buffers, 'products');
  }

  const product = await Product.create(productData);

  res.status(201).json(new ApiResponse(201, { product }, 'Product created'));
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Admin/Seller (owner)
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  // Ownership check: seller can only edit their own products
  if (req.user.role === 'seller' && product.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to update this product');
  }

  const updates = { ...req.body };

  // Handle tags
  if (typeof updates.tags === 'string') {
    updates.tags = updates.tags.split(',').map((t) => t.trim());
  }

  // Handle variants
  if (typeof updates.variants === 'string') {
    try {
      updates.variants = JSON.parse(updates.variants);
    } catch {
      delete updates.variants;
    }
  }

  // Handle specifications
  if (typeof updates.specifications === 'string') {
    try {
      updates.specifications = JSON.parse(updates.specifications);
    } catch {
      delete updates.specifications;
    }
  }

  // Handle new image uploads
  if (req.files && req.files.length > 0) {
    const buffers = req.files.map((f) => f.buffer);
    const newImages = await uploadMultiple(buffers, 'products');
    updates.images = [...(product.images || []), ...newImages];
  }

  // Handle image deletions
  if (req.body.deleteImages) {
    const idsToDelete = JSON.parse(req.body.deleteImages);
    await deleteMultiple(idsToDelete);
    updates.images = (updates.images || product.images).filter(
      (img) => !idsToDelete.includes(img.public_id)
    );
  }

  Object.assign(product, updates);
  await product.save();

  res.json(new ApiResponse(200, { product }, 'Product updated'));
});

// @desc    Delete product (soft delete)
// @route   DELETE /api/products/:id
// @access  Admin/Seller (owner)
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  if (req.user.role === 'seller' && product.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to delete this product');
  }

  product.isActive = false;
  await product.save();

  res.json(new ApiResponse(200, null, 'Product deleted'));
});

module.exports = {
  getProducts,
  getProductBySlug,
  getProductById,
  getFeaturedProducts,
  getRelatedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
