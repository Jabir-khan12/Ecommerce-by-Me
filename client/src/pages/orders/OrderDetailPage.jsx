import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { useGetOrderByIdQuery, useCancelOrderMutation } from '../../features/orders/orderApi';
import { formatCurrency, formatDateTime, getOrderStatusColor, getPaymentMethodLabel } from '../../utils/helpers';
import { Loader, ErrorMessage, Button, Badge } from '../../components/common';

const orderSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

const OrderDetailPage = () => {
  const { id } = useParams();
  const { data, isLoading, error } = useGetOrderByIdQuery(id);
  const [cancelOrder, { isLoading: cancelling }] = useCancelOrderMutation();

  const order = data?.data?.order;

  if (isLoading) return <Loader />;
  if (error) return <ErrorMessage message="Order not found" />;
  if (!order) return null;

  const currentStepIndex = orderSteps.indexOf(order.orderStatus);
  const canCancel = ['pending', 'confirmed'].includes(order.orderStatus);

  const handleCancel = async () => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      try {
        await cancelOrder(id).unwrap();
        toast.success('Order cancelled');
      } catch (err) {
        toast.error(err?.data?.message || 'Failed to cancel order');
      }
    }
  };

  return (
    <>
      <Helmet><title>Order #{order._id.slice(-8).toUpperCase()} | ShopHub</title></Helmet>
      <div className="page-container">
        <nav className="flex items-center gap-2 text-sm text-secondary-500 mb-6">
          <Link to="/" className="hover:text-primary-600">Home</Link>
          <span>/</span>
          <Link to="/orders" className="hover:text-primary-600">Orders</Link>
          <span>/</span>
          <span className="text-secondary-900">#{order._id.slice(-8).toUpperCase()}</span>
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-secondary-900">
              Order #{order._id.slice(-8).toUpperCase()}
            </h1>
            <p className="text-sm text-secondary-500">Placed on {formatDateTime(order.createdAt)}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium capitalize ${getOrderStatusColor(order.orderStatus)}`}>
              {order.orderStatus}
            </span>
            {canCancel && (
              <Button variant="danger" size="sm" onClick={handleCancel} isLoading={cancelling}>
                Cancel Order
              </Button>
            )}
          </div>
        </div>

        {/* Progress tracker */}
        {!['cancelled', 'refunded'].includes(order.orderStatus) && (
          <div className="card p-6 mb-8">
            <div className="flex items-center justify-between">
              {orderSteps.map((step, index) => (
                <div key={step} className="flex-1 flex items-center">
                  <div className="flex flex-col items-center w-full">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mb-2 ${
                        index <= currentStepIndex
                          ? 'bg-primary-600 text-white'
                          : 'bg-secondary-200 text-secondary-500'
                      }`}
                    >
                      {index < currentStepIndex ? '✓' : index + 1}
                    </div>
                    <span className="text-xs text-secondary-600 capitalize text-center">{step}</span>
                  </div>
                  {index < orderSteps.length - 1 && (
                    <div className={`flex-1 h-0.5 mt-[-20px] ${index < currentStepIndex ? 'bg-primary-600' : 'bg-secondary-200'}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2">
            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-4">Order Items</h2>
              <div className="space-y-4">
                {order.orderItems.map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <img
                      src={item.image || '/placeholder.png'}
                      alt={item.name}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-secondary-900">{item.name}</p>
                      {item.variant && <p className="text-sm text-secondary-500">{item.variant}</p>}
                      <p className="text-sm text-secondary-600">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-medium">{formatCurrency(item.price * item.quantity, order.currency)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="space-y-6">
            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-4">Shipping Address</h2>
              <div className="text-sm text-secondary-600 space-y-1">
                <p className="font-medium text-secondary-900">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
                <p>{order.shippingAddress.phone}</p>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-4">Payment</h2>
              <p className="text-sm text-secondary-600">{getPaymentMethodLabel(order.paymentMethod)}</p>
              <p className="text-sm mt-1">
                Status: <Badge variant={order.isPaid ? 'success' : 'warning'}>{order.isPaid ? 'Paid' : 'Pending'}</Badge>
              </p>
            </div>

            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-4">Order Total</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-secondary-600">Items</span><span>{formatCurrency(order.itemsPrice, order.currency)}</span></div>
                <div className="flex justify-between"><span className="text-secondary-600">Shipping</span><span>{formatCurrency(order.shippingPrice, order.currency)}</span></div>
                <div className="flex justify-between"><span className="text-secondary-600">Tax</span><span>{formatCurrency(order.taxPrice, order.currency)}</span></div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-success-600"><span>Discount</span><span>-{formatCurrency(order.discountAmount, order.currency)}</span></div>
                )}
                <hr className="border-secondary-200" />
                <div className="flex justify-between text-base font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(order.totalPrice, order.currency)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderDetailPage;
