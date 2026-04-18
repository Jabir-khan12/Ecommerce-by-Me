const Category = require('../models/Category');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { uploadImage, deleteImage } = require('../services/cloudinary.service');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true })
    .populate('parent', 'name slug')
    .populate('subcategories', 'name slug')
    .sort('name');

  res.json(new ApiResponse(200, { categories }));
});

// @desc    Get all categories (admin - includes inactive)
// @route   GET /api/categories/admin
// @access  Admin
const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find()
    .populate('parent', 'name slug')
    .populate('subcategories', 'name slug')
    .sort('-createdAt');

  res.json(new ApiResponse(200, { categories }));
});

// @desc    Get single category by slug
// @route   GET /api/categories/:slug
// @access  Public
const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true })
    .populate('parent', 'name slug')
    .populate('subcategories', 'name slug');

  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  res.json(new ApiResponse(200, { category }));
});

// @desc    Create category
// @route   POST /api/categories
// @access  Admin
const createCategory = asyncHandler(async (req, res) => {
  const { name, description, parent } = req.body;

  // Handle image upload
  let image = { public_id: '', url: '' };
  if (req.file) {
    image = await uploadImage(req.file.buffer, 'categories');
  }

  const category = await Category.create({
    name,
    description,
    parent: parent || null,
    image,
  });

  res.status(201).json(new ApiResponse(201, { category }, 'Category created'));
});

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Admin
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  const { name, description, parent, isActive } = req.body;

  if (name) category.name = name;
  if (description !== undefined) category.description = description;
  if (parent !== undefined) category.parent = parent || null;
  if (isActive !== undefined) category.isActive = isActive;

  // Handle image upload
  if (req.file) {
    if (category.image.public_id) {
      await deleteImage(category.image.public_id);
    }
    category.image = await uploadImage(req.file.buffer, 'categories');
  }

  await category.save();
  res.json(new ApiResponse(200, { category }, 'Category updated'));
});

// @desc    Delete category (soft delete)
// @route   DELETE /api/categories/:id
// @access  Admin
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  category.isActive = false;
  await category.save();

  res.json(new ApiResponse(200, null, 'Category deleted'));
});

module.exports = {
  getCategories,
  getAllCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
