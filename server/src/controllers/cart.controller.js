const Cart = require('../models/Cart');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate(
    'items.product',
    'name slug images price stock isActive'
  );

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  res.json(new ApiResponse(200, { cart }));
});

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, variant } = req.body;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new ApiError(404, 'Product not found');
  }

  if (product.stock < quantity) {
    throw new ApiError(400, 'Insufficient stock');
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  // Check if product with same variant already exists in cart
  const existingIndex = cart.items.findIndex(
    (item) =>
      item.product.toString() === productId &&
      JSON.stringify(item.variant) === JSON.stringify(variant || {})
  );

  if (existingIndex > -1) {
    // Update quantity
    cart.items[existingIndex].quantity += quantity;
    if (cart.items[existingIndex].quantity > product.stock) {
      throw new ApiError(400, 'Quantity exceeds available stock');
    }
  } else {
    // Add new item
    cart.items.push({
      product: productId,
      quantity,
      variant: variant || {},
      price: product.price,
    });
  }

  await cart.save();

  cart = await Cart.findById(cart._id).populate(
    'items.product',
    'name slug images price stock isActive'
  );

  res.json(new ApiResponse(200, { cart }, 'Item added to cart'));
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/:itemId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;

  if (quantity < 1) {
    throw new ApiError(400, 'Quantity must be at least 1');
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw new ApiError(404, 'Cart not found');
  }

  const item = cart.items.id(req.params.itemId);
  if (!item) {
    throw new ApiError(404, 'Item not found in cart');
  }

  // Verify stock
  const product = await Product.findById(item.product);
  if (quantity > product.stock) {
    throw new ApiError(400, 'Quantity exceeds available stock');
  }

  item.quantity = quantity;
  await cart.save();

  const updatedCart = await Cart.findById(cart._id).populate(
    'items.product',
    'name slug images price stock isActive'
  );

  res.json(new ApiResponse(200, { cart: updatedCart }, 'Cart updated'));
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:itemId
// @access  Private
const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw new ApiError(404, 'Cart not found');
  }

  cart.items = cart.items.filter((item) => item._id.toString() !== req.params.itemId);
  await cart.save();

  const updatedCart = await Cart.findById(cart._id).populate(
    'items.product',
    'name slug images price stock isActive'
  );

  res.json(new ApiResponse(200, { cart: updatedCart }, 'Item removed from cart'));
});

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = [];
    await cart.save();
  }

  res.json(new ApiResponse(200, null, 'Cart cleared'));
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};
