import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useGetAllOrdersQuery } from '../../features/admin/adminApi';
import { useUpdateOrderStatusMutation } from '../../features/orders/orderApi';
import { formatCurrency, formatDate, getOrderStatusColor } from '../../utils/helpers';
import { Loader, Pagination, Select } from '../../components/common';
import { ORDER_STATUS_LABELS, ADMIN_ITEMS_PER_PAGE } from '../../utils/constants';

const ManageOrders = () => {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useGetAllOrdersQuery({ page, limit: ADMIN_ITEMS_PER_PAGE, status: statusFilter });
  const [updateOrderStatus] = useUpdateOrderStatusMutation();

  const orders = data?.data?.orders || [];
  const pagination = data?.data?.pagination || {};

  const handleStatusChange = async (orderId, status) => {
    try {
      await updateOrderStatus({ id: orderId, orderStatus: status }).unwrap();
      toast.success('Order status updated');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update');
    }
  };

  if (isLoading) return <Loader />;

  return (
    <>
      <Helmet><title>Manage Orders | Admin</title></Helmet>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-secondary-900">Orders</h1>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="input w-auto"
        >
          <option value="">All Statuses</option>
          {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary-50">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Order ID</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Customer</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Date</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Payment</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Status</th>
                <th className="text-right py-3 px-4 font-medium text-secondary-500">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-b border-secondary-100 hover:bg-secondary-50">
                  <td className="py-3 px-4">
                    <Link to={`/orders/${order._id}`} className="text-primary-600 font-medium">
                      #{order._id.slice(-8).toUpperCase()}
                    </Link>
                  </td>
                  <td className="py-3 px-4">{order.user?.name || 'N/A'}</td>
                  <td className="py-3 px-4 text-secondary-500">{formatDate(order.createdAt)}</td>
                  <td className="py-3 px-4 capitalize">{order.paymentMethod}</td>
                  <td className="py-3 px-4">
                    <select
                      value={order.orderStatus}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      className={`text-xs font-medium rounded-full px-3 py-1 border-0 ${getOrderStatusColor(order.orderStatus)}`}
                    >
                      {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right font-medium">
                    {formatCurrency(order.totalPrice, order.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination currentPage={page} totalPages={pagination.totalPages || 1} onPageChange={setPage} />
    </>
  );
};

export default ManageOrders;
