const express = require('express');
const router = express.Router();
const couponController = require('../controllers/coupon.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

// Authenticated users can apply coupons
router.post('/apply', authenticate, couponController.applyCoupon);

// Admin only
router.get('/', authenticate, authorize('admin'), couponController.getCoupons);
router.post('/', authenticate, authorize('admin'), couponController.createCoupon);
router.put('/:id', authenticate, authorize('admin'), couponController.updateCoupon);
router.delete('/:id', authenticate, authorize('admin'), couponController.deleteCoupon);

module.exports = router;
