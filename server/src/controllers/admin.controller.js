const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { paginate, paginationMeta } = require('../utils/pagination');

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const { period } = req.query; // 7d, 30d, 90d, 1y

  let dateFilter = {};
  const now = new Date();

  switch (period) {
    case '7d':
    case 'week':
      dateFilter = { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
      break;
    case '30d':
    case 'month':
      dateFilter = { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
      break;
    case '90d':
      dateFilter = { $gte: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) };
      break;
    case '1y':
    case 'year':
      dateFilter = { $gte: new Date(now.getFullYear(), 0, 1) };
      break;
    default:
      dateFilter = {};
  }

  const orderFilter = dateFilter.$gte ? { createdAt: dateFilter } : {};

  // Total revenue
  const revenueResult = await Order.aggregate([
    { $match: { isPaid: true, ...orderFilter } },
    { $group: { _id: null, total: { $sum: '$totalPrice' } } },
  ]);
  const totalRevenue = revenueResult[0]?.total || 0;

  // Total orders
  const totalOrders = await Order.countDocuments(orderFilter);

  // Orders by status
  const ordersByStatus = await Order.aggregate([
    { $match: orderFilter },
    { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
  ]);

  // Total users
  const totalUsers = await User.countDocuments();
  const newUsers = await User.countDocuments(
    dateFilter.$gte ? { createdAt: dateFilter } : {}
  );

  // Total products
  const totalProducts = await Product.countDocuments({ isActive: true });

  // Low stock products
  const lowStockProducts = await Product.countDocuments({
    isActive: true,
    stock: { $lte: 5, $gt: 0 },
  });

  const outOfStockProducts = await Product.countDocuments({
    isActive: true,
    stock: 0,
  });

  res.json(
    new ApiResponse(200, {
      totalRevenue,
      totalOrders,
      ordersByStatus,
      totalUsers,
      newUsers,
      totalProducts,
      lowStockProducts,
      outOfStockProducts,
    })
  );
});

// @desc    Get revenue chart data
// @route   GET /api/admin/revenue-chart
// @access  Admin
const getRevenueChart = asyncHandler(async (req, res) => {
  const { period = '30d' } = req.query;

  let groupBy, dateRange;
  const now = new Date();

  switch (period) {
    case '7d':
    case 'week':
      dateRange = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
      break;
    case '30d':
    case 'month':
      dateRange = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
      break;
    case '90d':
      dateRange = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
      break;
    case '1y':
    case 'year':
      dateRange = new Date(now.getFullYear(), 0, 1);
      groupBy = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };
      break;
    default:
      dateRange = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
  }

  const data = await Order.aggregate([
    { $match: { isPaid: true, createdAt: { $gte: dateRange } } },
    {
      $group: {
        _id: groupBy,
        revenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        date: '$_id',
        revenue: 1,
        orders: 1,
      },
    },
  ]);

  res.json(new ApiResponse(200, { data }));
});

// @desc    Get top selling products
// @route   GET /api/admin/top-products
// @access  Admin
const getTopProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true })
    .sort('-sold')
    .limit(10)
    .select('name slug images price sold stock');

  res.json(new ApiResponse(200, { products }));
});

// @desc    Get recent orders
// @route   GET /api/admin/recent-orders
// @access  Admin
const getRecentOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate('user', 'name email')
    .sort('-createdAt')
    .limit(10)
    .select('orderItems totalPrice orderStatus currency createdAt isPaid');

  res.json(new ApiResponse(200, { orders }));
});

// @desc    Get all users (Admin)
// @route   GET /api/admin/users
// @access  Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = {};

  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  if (req.query.role) {
    filter.role = req.query.role;
  }

  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .sort('-createdAt')
    .skip(skip)
    .limit(limit)
    .select('-password');

  res.json(
    new ApiResponse(200, {
      users,
      pagination: paginationMeta(total, page, limit),
    })
  );
});

// @desc    Update user role (Admin)
// @route   PUT /api/admin/users/:id/role
// @access  Admin
const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  if (!['customer', 'seller', 'admin'].includes(role)) {
    throw new ApiError(400, 'Invalid role');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true }
  ).select('-password');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  res.json(new ApiResponse(200, { user }, 'User role updated'));
});

// @desc    Toggle user active status (Admin)
// @route   PUT /api/admin/users/:id/toggle-active
// @access  Admin
const toggleUserActive = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  user.isActive = !user.isActive;
  await user.save();

  res.json(
    new ApiResponse(200, { user: { isActive: user.isActive } }, `User ${user.isActive ? 'activated' : 'deactivated'}`)
  );
});

// @desc    Get all orders (Admin)
// @route   GET /api/admin/orders
// @access  Admin
const getAllOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = {};

  if (req.query.status) {
    filter.orderStatus = req.query.status;
  }

  if (req.query.startDate && req.query.endDate) {
    filter.createdAt = {
      $gte: new Date(req.query.startDate),
      $lte: new Date(req.query.endDate),
    };
  }

  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .populate('user', 'name email')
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

// @desc    Get notifications
// @route   GET /api/admin/notifications
// @access  Private
const getNotifications = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);

  const total = await Notification.countDocuments({ user: req.user._id });
  const notifications = await Notification.find({ user: req.user._id })
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  const unreadCount = await Notification.countDocuments({
    user: req.user._id,
    isRead: false,
  });

  res.json(
    new ApiResponse(200, {
      notifications,
      unreadCount,
      pagination: paginationMeta(total, page, limit),
    })
  );
});

// @desc    Mark notification as read
// @route   PUT /api/admin/notifications/:id/read
// @access  Private
const markNotificationRead = asyncHandler(async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
  res.json(new ApiResponse(200, null, 'Notification marked as read'));
});

// @desc    Mark all notifications as read
// @route   PUT /api/admin/notifications/read-all
// @access  Private
const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json(new ApiResponse(200, null, 'All notifications marked as read'));
});

module.exports = {
  getDashboardStats,
  getRevenueChart,
  getTopProducts,
  getRecentOrders,
  getAllUsers,
  updateUserRole,
  toggleUserActive,
  getAllOrders,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};
