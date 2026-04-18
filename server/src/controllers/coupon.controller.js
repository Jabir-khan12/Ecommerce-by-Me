const Coupon = require('../models/Coupon');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { paginate, paginationMeta } = require('../utils/pagination');

// @desc    Apply coupon
// @route   POST /api/coupons/apply
// @access  Private
const applyCoupon = asyncHandler(async (req, res) => {
  const { code, cartTotal } = req.body;

  const coupon = await Coupon.findOne({ code: code.toUpperCase() });

  if (!coupon) {
    throw new ApiError(404, 'Coupon not found');
  }

  const validation = coupon.isValid(req.user._id, cartTotal);
  if (!validation.valid) {
    throw new ApiError(400, validation.message);
  }

  const discount = coupon.calculateDiscount(cartTotal);

  res.json(
    new ApiResponse(200, {
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      discount,
      newTotal: cartTotal - discount,
    }, 'Coupon applied')
  );
});

// @desc    Get all coupons (Admin)
// @route   GET /api/coupons
// @access  Admin
const getCoupons = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);

  const total = await Coupon.countDocuments();
  const coupons = await Coupon.find()
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  res.json(
    new ApiResponse(200, {
      coupons,
      pagination: paginationMeta(total, page, limit),
    })
  );
});

// @desc    Create coupon (Admin)
// @route   POST /api/coupons
// @access  Admin
const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json(new ApiResponse(201, { coupon }, 'Coupon created'));
});

// @desc    Update coupon (Admin)
// @route   PUT /api/coupons/:id
// @access  Admin
const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!coupon) {
    throw new ApiError(404, 'Coupon not found');
  }

  res.json(new ApiResponse(200, { coupon }, 'Coupon updated'));
});

// @desc    Delete coupon (Admin)
// @route   DELETE /api/coupons/:id
// @access  Admin
const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);

  if (!coupon) {
    throw new ApiError(404, 'Coupon not found');
  }

  res.json(new ApiResponse(200, null, 'Coupon deleted'));
});

module.exports = {
  applyCoupon,
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
};
