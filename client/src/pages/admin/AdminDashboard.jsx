import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  HiOutlineCurrencyDollar,
  HiOutlineShoppingBag,
  HiOutlineUsers,
  HiOutlineClipboardList,
  HiOutlineTrendingUp,
} from 'react-icons/hi';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar,
} from 'recharts';
import {
  useGetDashboardStatsQuery,
  useGetRevenueChartQuery,
  useGetTopProductsQuery,
  useGetRecentOrdersQuery,
} from '../../features/admin/adminApi';
import { formatCurrency, formatDate, getOrderStatusColor } from '../../utils/helpers';
import { Loader, Badge } from '../../components/common';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [period, setPeriod] = useState('30d');
  const { data: statsData, isLoading } = useGetDashboardStatsQuery(period);
  const { data: revenueData } = useGetRevenueChartQuery({ period });
  const { data: topProductsData } = useGetTopProductsQuery(5);
  const { data: recentOrdersData } = useGetRecentOrdersQuery(5);

  const stats = statsData?.data || {};
  const revenueChart = revenueData?.data?.data || [];
  const topProducts = topProductsData?.data?.products || [];
  const recentOrders = recentOrdersData?.data?.orders || [];

  if (isLoading) return <Loader />;

  const statCards = [
    {
      icon: HiOutlineCurrencyDollar,
      label: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue || 0),
      color: 'bg-green-50 text-green-600',
    },
    {
      icon: HiOutlineClipboardList,
      label: 'Total Orders',
      value: stats.totalOrders || 0,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: HiOutlineShoppingBag,
      label: 'Total Products',
      value: stats.totalProducts || 0,
      color: 'bg-purple-50 text-purple-600',
    },
    {
      icon: HiOutlineUsers,
      label: 'Total Users',
      value: stats.totalUsers || 0,
      color: 'bg-orange-50 text-orange-600',
    },
  ];

  return (
    <>
      <Helmet><title>Admin Dashboard | ShopHub</title></Helmet>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Dashboard</h1>
          <p className="text-secondary-500">Welcome back, Admin!</p>
        </div>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="input w-auto"
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
          <option value="1y">Last year</option>
        </select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="card p-5">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-secondary-500">{stat.label}</p>
                <p className="text-xl font-bold text-secondary-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue Chart */}
        <div className="card p-6">
          <h2 className="font-semibold text-secondary-900 mb-4">Revenue Overview</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="#dbeafe" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products */}
        <div className="card p-6">
          <h2 className="font-semibold text-secondary-900 mb-4">Top Products</h2>
          <div className="space-y-3">
            {topProducts.map((product, i) => (
              <div key={product._id} className="flex items-center gap-3">
                <span className="text-sm font-bold text-secondary-400 w-6">{i + 1}</span>
                <img
                  src={product.images?.[0] || '/placeholder.png'}
                  alt={product.name}
                  className="w-10 h-10 rounded-lg object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-secondary-900 truncate">{product.name}</p>
                  <p className="text-xs text-secondary-500">{product.sold} sold</p>
                </div>
                <span className="text-sm font-semibold">{formatCurrency(product.price)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-secondary-900">Recent Orders</h2>
          <Link to="/admin/orders" className="text-sm text-primary-600 hover:text-primary-700">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-secondary-200">
                <th className="text-left py-3 px-2 font-medium text-secondary-500">Order</th>
                <th className="text-left py-3 px-2 font-medium text-secondary-500">Customer</th>
                <th className="text-left py-3 px-2 font-medium text-secondary-500">Date</th>
                <th className="text-left py-3 px-2 font-medium text-secondary-500">Status</th>
                <th className="text-right py-3 px-2 font-medium text-secondary-500">Total</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order._id} className="border-b border-secondary-100 hover:bg-secondary-50">
                  <td className="py-3 px-2">
                    <Link to={`/admin/orders/${order._id}`} className="text-primary-600 font-medium">
                      #{order._id.slice(-8).toUpperCase()}
                    </Link>
                  </td>
                  <td className="py-3 px-2">{order.user?.name || 'N/A'}</td>
                  <td className="py-3 px-2 text-secondary-500">{formatDate(order.createdAt)}</td>
                  <td className="py-3 px-2">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${getOrderStatusColor(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-right font-medium">
                    {formatCurrency(order.totalPrice, order.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
