const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

// All routes require admin auth
router.use(authenticate);

// Dashboard & analytics (admin only)
router.get('/stats', authorize('admin'), adminController.getDashboardStats);
router.get('/revenue-chart', authorize('admin'), adminController.getRevenueChart);
router.get('/top-products', authorize('admin'), adminController.getTopProducts);
router.get('/recent-orders', authorize('admin'), adminController.getRecentOrders);

// User management (admin only)
router.get('/users', authorize('admin'), adminController.getAllUsers);
router.put('/users/:id/role', authorize('admin'), adminController.updateUserRole);
router.put('/users/:id/toggle-active', authorize('admin'), adminController.toggleUserActive);

// Order management (admin only)
router.get('/orders', authorize('admin'), adminController.getAllOrders);

// Notifications (any authenticated user)
router.get('/notifications', adminController.getNotifications);
router.put('/notifications/:id/read', adminController.markNotificationRead);
router.put('/notifications/read-all', adminController.markAllNotificationsRead);

module.exports = router;
