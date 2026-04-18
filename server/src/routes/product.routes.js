const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { uploadMultiple } = require('../middleware/upload.middleware');
const productValidator = require('../validators/product.validator');

// Public routes
router.get('/featured', productController.getFeaturedProducts);
router.get('/id/:id', productController.getProductById);
router.get('/', productController.getProducts);
router.get('/:slug', productController.getProductBySlug);
router.get('/:id/related', productController.getRelatedProducts);

// Protected routes (admin/seller)
router.post(
  '/',
  authenticate,
  authorize('admin', 'seller'),
  uploadMultiple('images', 5),
  validate(productValidator.createProduct),
  productController.createProduct
);

router.put(
  '/:id',
  authenticate,
  authorize('admin', 'seller'),
  uploadMultiple('images', 5),
  validate(productValidator.updateProduct),
  productController.updateProduct
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin', 'seller'),
  productController.deleteProduct
);

module.exports = router;
