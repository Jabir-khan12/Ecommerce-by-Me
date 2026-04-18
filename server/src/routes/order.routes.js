const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const orderValidator = require('../validators/order.validator');

// All routes require authentication
router.use(authenticate);

router.post('/', validate(orderValidator.createOrder), orderController.createOrder);
router.get('/mine', orderController.getMyOrders);
router.get('/:id', orderController.getOrderById);
router.put('/:id/cancel', orderController.cancelOrder);

// Admin only
router.put(
  '/:id/status',
  authorize('admin'),
  validate(orderValidator.updateOrderStatus),
  orderController.updateOrderStatus
);

module.exports = router;
