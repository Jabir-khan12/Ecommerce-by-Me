const Wishlist = require('../models/Wishlist');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

// @desc    Get user's wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = asyncHandler(async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id }).populate(
    'products',
    'name slug price compareAtPrice images averageRating stock isActive'
  );

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  }

  // Filter out inactive products
  wishlist.products = wishlist.products.filter((p) => p.isActive);

  res.json(new ApiResponse(200, { wishlist }));
});

// @desc    Toggle product in wishlist (add/remove)
// @route   POST /api/wishlist/toggle
// @access  Private
const toggleWishlistItem = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  let wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  }

  const index = wishlist.products.indexOf(productId);
  let action;

  if (index > -1) {
    wishlist.products.splice(index, 1);
    action = 'removed';
  } else {
    wishlist.products.push(productId);
    action = 'added';
  }

  await wishlist.save();

  wishlist = await Wishlist.findById(wishlist._id).populate(
    'products',
    'name slug price compareAtPrice images averageRating stock isActive'
  );

  res.json(new ApiResponse(200, { wishlist }, `Product ${action} ${action === 'added' ? 'to' : 'from'} wishlist`));
});

module.exports = {
  getWishlist,
  toggleWishlistItem,
};
