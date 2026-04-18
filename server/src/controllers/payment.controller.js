const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const paymentService = require('../services/payment.service');
const { sendTemplatedEmail } = require('../services/email.service');

// @desc    Create Stripe checkout session
// @route   POST /api/payments/create-checkout-session
// @access  Private
const createCheckoutSession = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId).populate('user', 'email name');

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (order.user._id.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized');
  }

  if (order.isPaid) {
    throw new ApiError(400, 'Order is already paid');
  }

  const session = await paymentService.createStripeCheckoutSession(order);

  res.json(new ApiResponse(200, { url: session.url, sessionId: session.id }));
});

// @desc    Stripe webhook handler
// @route   POST /api/webhooks/stripe
// @access  Public (Stripe signature verified)
const stripeWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['stripe-signature'];
  const event = paymentService.verifyStripeWebhook(req.body, signature);

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      const orderId = session.metadata.orderId;

      const order = await Order.findById(orderId).populate('user', 'email name');
      if (order && !order.isPaid) {
        order.isPaid = true;
        order.paidAt = new Date();
        order.orderStatus = 'confirmed';
        order.paymentResult = {
          id: session.payment_intent,
          status: session.payment_status,
          updateTime: new Date().toISOString(),
          emailAddress: session.customer_email,
        };
        order.statusHistory.push({
          status: 'confirmed',
          timestamp: new Date(),
          note: 'Payment confirmed via Stripe',
        });
        await order.save();

        // Send payment confirmation email
        try {
          await sendTemplatedEmail(order.user.email, 'Payment Confirmed', 'orderConfirmation', {
            name: order.user.name,
            orderId: order._id.toString().slice(-8).toUpperCase(),
            items: order.orderItems.map((i) => ({
              name: i.name,
              quantity: i.quantity,
              price: `USD ${i.price}`,
            })),
            currency: 'USD',
            total: order.totalPrice.toFixed(2),
            orderUrl: `${process.env.CLIENT_URL}/orders/${order._id}`,
          });
        } catch {
          // Don't fail webhook
        }
      }
      break;
    }

    case 'payment_intent.payment_failed': {
      const intent = event.data.object;
      console.error(`❌ Payment failed: ${intent.id}`);
      break;
    }
  }

  // Acknowledge receipt to Stripe
  res.json({ received: true });
});

// @desc    Initiate JazzCash payment
// @route   POST /api/payments/jazzcash
// @access  Private
const initiateJazzCash = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.user.toString() !== req.user._id.toString()) throw new ApiError(403, 'Not authorized');
  if (order.isPaid) throw new ApiError(400, 'Order is already paid');

  const paymentData = paymentService.createJazzCashPayment(order);

  res.json(new ApiResponse(200, paymentData));
});

// @desc    JazzCash callback
// @route   POST /api/payments/jazzcash/callback
// @access  Public
const jazzcashCallback = asyncHandler(async (req, res) => {
  const result = paymentService.verifyJazzCashResponse(req.body);

  if (result.success) {
    // Find order by bill reference
    const billRef = req.body.pp_BillReference;
    const orderId = billRef.replace('ORDER-', '');

    const order = await Order.findById(orderId);
    if (order && !order.isPaid) {
      order.isPaid = true;
      order.paidAt = new Date();
      order.orderStatus = 'confirmed';
      order.paymentResult = {
        id: result.txnRefNo,
        status: 'completed',
        updateTime: new Date().toISOString(),
      };
      order.statusHistory.push({
        status: 'confirmed',
        timestamp: new Date(),
        note: 'Payment confirmed via JazzCash',
      });
      await order.save();
    }
  }

  // Redirect back to frontend
  const orderId = req.body.pp_BillReference?.replace('ORDER-', '');
  res.redirect(`${process.env.CLIENT_URL}/orders/${orderId}?payment=${result.success ? 'success' : 'failed'}`);
});

// @desc    Initiate Easypaisa payment
// @route   POST /api/payments/easypaisa
// @access  Private
const initiateEasypaisa = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.user.toString() !== req.user._id.toString()) throw new ApiError(403, 'Not authorized');
  if (order.isPaid) throw new ApiError(400, 'Order is already paid');

  const paymentData = paymentService.createEasypaisaPayment(order);

  res.json(new ApiResponse(200, paymentData));
});

// @desc    Easypaisa callback
// @route   POST /api/payments/easypaisa/callback
// @access  Public
const easypaisaCallback = asyncHandler(async (req, res) => {
  const result = paymentService.verifyEasypaisaResponse(req.body);

  if (result.success) {
    const orderId = result.orderId.replace('EP-', '');

    const order = await Order.findById(orderId);
    if (order && !order.isPaid) {
      order.isPaid = true;
      order.paidAt = new Date();
      order.orderStatus = 'confirmed';
      order.paymentResult = {
        id: result.orderId,
        status: 'completed',
        updateTime: new Date().toISOString(),
      };
      order.statusHistory.push({
        status: 'confirmed',
        timestamp: new Date(),
        note: 'Payment confirmed via Easypaisa',
      });
      await order.save();
    }
  }

  const orderId = result.orderId?.replace('EP-', '');
  res.redirect(`${process.env.CLIENT_URL}/orders/${orderId}?payment=${result.success ? 'success' : 'failed'}`);
});

module.exports = {
  createCheckoutSession,
  stripeWebhook,
  initiateJazzCash,
  jazzcashCallback,
  initiateEasypaisa,
  easypaisaCallback,
};
