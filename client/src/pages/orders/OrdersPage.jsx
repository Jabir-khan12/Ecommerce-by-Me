import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { HiOutlineClipboardList } from 'react-icons/hi';
import { useGetMyOrdersQuery } from '../../features/orders/orderApi';
import { formatCurrency, formatDate, getOrderStatusColor } from '../../utils/helpers';
import { Loader, EmptyState, Badge } from '../../components/common';

const OrdersPage = () => {
  const { data, isLoading } = useGetMyOrdersQuery({});
  const orders = data?.data?.orders || [];

  if (isLoading) return <Loader />;

  return (
    <>
      <Helmet><title>My Orders | ShopHub</title></Helmet>
      <div className="page-container">
        <h1 className="text-2xl font-bold text-secondary-900 mb-8">My Orders</h1>

        {orders.length === 0 ? (
          <EmptyState
            icon={HiOutlineClipboardList}
            title="No orders yet"
            description="Start shopping to see your orders here"
            action={<Link to="/products" className="btn-primary">Browse Products</Link>}
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                to={`/orders/${order._id}`}
                key={order._id}
                className="card p-4 sm:p-6 block hover:border-primary-300 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <p className="text-sm text-secondary-500">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </p>
                    <p className="text-xs text-secondary-400">{formatDate(order.createdAt)}</p>
                  </div>
                  <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium capitalize ${getOrderStatusColor(order.orderStatus)}`}>
                    {order.orderStatus}
                  </span>
                </div>

                <div className="flex items-center gap-3 mb-3">
                  <div className="flex -space-x-2">
                    {order.orderItems.slice(0, 3).map((item, i) => (
                      <img
                        key={i}
                        src={item.image || '/placeholder.png'}
                        alt={item.name}
                        className="w-10 h-10 rounded-lg border-2 border-white object-cover"
                      />
                    ))}
                    {order.orderItems.length > 3 && (
                      <div className="w-10 h-10 rounded-lg bg-secondary-200 border-2 border-white flex items-center justify-center text-xs font-medium">
                        +{order.orderItems.length - 3}
                      </div>
                    )}
                  </div>
                  <span className="text-sm text-secondary-600">
                    {order.orderItems.length} item{order.orderItems.length > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-secondary-900">
                    {formatCurrency(order.totalPrice, order.currency)}
                  </span>
                  <span className="text-sm text-primary-600 font-medium">View Details →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default OrdersPage;
