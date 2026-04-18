const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { paginate, paginationMeta } = require('../utils/pagination');
const { sendTemplatedEmail } = require('../services/email.service');
const { emitToUser, emitToAdmins } = require('../services/notification.service');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod, currency, couponCode } = req.body;

  // Get user's cart
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, 'Cart is empty');
  }

  // Validate stock and build order items with server-side prices
  const orderItems = [];
  let itemsPrice = 0;

  for (const item of cart.items) {
    const product = item.product;

    if (!product || !product.isActive) {
      throw new ApiError(400, `Product "${item.product?.name || 'Unknown'}" is no longer available`);
    }

    if (product.stock < item.quantity) {
      throw new ApiError(400, `Insufficient stock for "${product.name}". Available: ${product.stock}`);
    }

    const itemPrice = product.price + (item.variant?.priceModifier || 0);

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0]?.url || '',
      price: itemPrice,
      quantity: item.quantity,
      variant: item.variant || {},
    });

    itemsPrice += itemPrice * item.quantity;
  }

  // Calculate shipping (free over 5000 PKR / 50 USD)
  const freeShippingThreshold = currency === 'USD' ? 50 : 5000;
  const shippingPrice = itemsPrice >= freeShippingThreshold ? 0 : currency === 'USD' ? 10 : 250;

  // Calculate tax (5%)
  const taxPrice = Math.round(itemsPrice * 0.05 * 100) / 100;

  // Apply coupon discount
  let discountAmount = 0;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (coupon) {
      const validation = coupon.isValid(req.user._id, itemsPrice);
      if (validation.valid) {
        discountAmount = coupon.calculateDiscount(itemsPrice);
        // Mark coupon as used
        coupon.usedCount += 1;
        coupon.usedBy.push(req.user._id);
        await coupon.save();
      }
    }
  }

  const totalPrice = Math.round((itemsPrice + shippingPrice + taxPrice - discountAmount) * 100) / 100;

  // Create order
  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    paymentMethod,
    currency,
    itemsPrice,
    shippingPrice,
    taxPrice,
    discountAmount,
    couponCode: couponCode || null,
    totalPrice,
    isPaid: paymentMethod === 'cod' ? false : false,
    orderStatus: 'pending',
  });

  // Decrement product stock
  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity, sold: item.quantity },
    });
  }

  // Clear cart
  cart.items = [];
  await cart.save();

  // Send order confirmation email
  try {
    await sendTemplatedEmail(req.user.email, 'Order Confirmed!', 'orderConfirmation', {
      name: req.user.name,
      orderId: order._id.toString().slice(-8).toUpperCase(),
      items: orderItems.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        price: `${currency} ${i.price}`,
      })),
      currency,
      total: totalPrice.toFixed(2),
      orderUrl: `${process.env.CLIENT_URL}/orders/${order._id}`,
    });
  } catch {
    // Don't fail order if email fails
  }

  // Notify admins via Socket.IO
  emitToAdmins('newOrder', {
    type: 'order_placed',
    title: 'New Order',
    message: `New order #${order._id.toString().slice(-8).toUpperCase()} placed by ${req.user.name}`,
    payload: { orderId: order._id },
  });

  res.status(201).json(new ApiResponse(201, { order }, 'Order placed successfully'));
});

// @desc    Get logged in user's orders
// @route   GET /api/orders/mine
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);

  const total = await Order.countDocuments({ user: req.user._id });
  const orders = await Order.find({ user: req.user._id })
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  res.json(
    new ApiResponse(200, {
      orders,
      pagination: paginationMeta(total, page, limit),
    })
  );
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  // Check ownership or admin
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to view this order');
  }

  res.json(new ApiResponse(200, { order }));
});

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
// @access  Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, trackingNumber, carrier, note } = req.body;

  const order = await Order.findById(req.params.id).populate('user', 'name email');

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  // Update fields
  order.orderStatus = orderStatus;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (carrier) order.carrier = carrier;

  // Push to status history
  order.statusHistory.push({
    status: orderStatus,
    timestamp: new Date(),
    note: note || '',
  });

  // Mark as delivered
  if (orderStatus === 'delivered') {
    order.isDelivered = true;
    order.deliveredAt = new Date();
  }

  // Handle cancellation — restore stock
  if (orderStatus === 'cancelled') {
    for (const item of order.orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, sold: -item.quantity },
      });
    }
  }

  await order.save();

  // Send status update email
  try {
    await sendTemplatedEmail(order.user.email, `Order ${orderStatus}`, 'orderStatusUpdate', {
      name: order.user.name,
      orderId: order._id.toString().slice(-8).toUpperCase(),
      status: orderStatus,
      trackingNumber: trackingNumber || '',
      carrier: carrier || '',
      orderUrl: `${process.env.CLIENT_URL}/orders/${order._id}`,
    });
  } catch {
    // Don't fail status update if email fails
  }

  // Notify customer via Socket.IO
  emitToUser(order.user._id, 'orderUpdate', {
    type: 'order_status',
    title: 'Order Update',
    message: `Your order #${order._id.toString().slice(-8).toUpperCase()} is now ${orderStatus}`,
    payload: { orderId: order._id, status: orderStatus },
  });

  res.json(new ApiResponse(200, { order }, 'Order status updated'));
});

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (order.user.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized');
  }

  if (!['pending', 'confirmed'].includes(order.orderStatus)) {
    throw new ApiError(400, 'Order can only be cancelled before it is shipped');
  }

  order.orderStatus = 'cancelled';
  order.statusHistory.push({
    status: 'cancelled',
    timestamp: new Date(),
    note: 'Cancelled by customer',
  });

  // Restore stock
  for (const item of order.orderItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity, sold: -item.quantity },
    });
  }

  await order.save();

  res.json(new ApiResponse(200, { order }, 'Order cancelled'));
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
};
