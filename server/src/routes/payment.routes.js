const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { paymentLimiter } = require('../middleware/rateLimiter.middleware');

// Stripe
router.post('/create-checkout-session', authenticate, paymentLimiter, paymentController.createCheckoutSession);

// JazzCash
router.post('/jazzcash', authenticate, paymentLimiter, paymentController.initiateJazzCash);
router.post('/jazzcash/callback', paymentController.jazzcashCallback);

// Easypaisa
router.post('/easypaisa', authenticate, paymentLimiter, paymentController.initiateEasypaisa);
router.post('/easypaisa/callback', paymentController.easypaisaCallback);

module.exports = router;
