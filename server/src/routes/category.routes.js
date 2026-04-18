const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const { uploadSingle } = require('../middleware/upload.middleware');

// Public routes
router.get('/', categoryController.getCategories);
router.get('/:slug', categoryController.getCategoryBySlug);

// Admin routes
router.get('/admin/all', authenticate, authorize('admin'), categoryController.getAllCategories);
router.post('/', authenticate, authorize('admin'), uploadSingle('image'), categoryController.createCategory);
router.put('/:id', authenticate, authorize('admin'), uploadSingle('image'), categoryController.updateCategory);
router.delete('/:id', authenticate, authorize('admin'), categoryController.deleteCategory);

module.exports = router;
