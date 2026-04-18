const User = require('../models/User');
const Address = require('../models/Address');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { uploadImage, deleteImage } = require('../services/cloudinary.service');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const addresses = await Address.find({ user: req.user._id });

  res.json(new ApiResponse(200, { user, addresses }));
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { name, email, phone } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (email) user.email = email;
  if (phone) user.phone = phone;

  // Handle avatar upload
  if (req.file) {
    // Delete old avatar from Cloudinary if exists
    if (user.avatar.public_id) {
      await deleteImage(user.avatar.public_id);
    }
    const result = await uploadImage(req.file.buffer, 'avatars');
    user.avatar = result;
  }

  await user.save();
  res.json(new ApiResponse(200, { user }, 'Profile updated successfully'));
});

// @desc    Change password
// @route   PUT /api/users/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  res.json(new ApiResponse(200, null, 'Password changed successfully'));
});

// @desc    Get user addresses
// @route   GET /api/users/addresses
// @access  Private
const getAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort('-isDefault');
  res.json(new ApiResponse(200, { addresses }));
});

// @desc    Add address
// @route   POST /api/users/addresses
// @access  Private
const addAddress = asyncHandler(async (req, res) => {
  const address = await Address.create({
    ...req.body,
    user: req.user._id,
  });

  res.status(201).json(new ApiResponse(201, { address }, 'Address added'));
});

// @desc    Update address
// @route   PUT /api/users/addresses/:id
// @access  Private
const updateAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOne({ _id: req.params.id, user: req.user._id });

  if (!address) {
    throw new ApiError(404, 'Address not found');
  }

  Object.assign(address, req.body);
  await address.save();

  res.json(new ApiResponse(200, { address }, 'Address updated'));
});

// @desc    Delete address
// @route   DELETE /api/users/addresses/:id
// @access  Private
const deleteAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });

  if (!address) {
    throw new ApiError(404, 'Address not found');
  }

  res.json(new ApiResponse(200, null, 'Address deleted'));
});

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
};
