import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { HiOutlineShoppingBag, HiMinus, HiPlus, HiTrash } from 'react-icons/hi';
import { useGetCartQuery, useUpdateCartItemMutation, useRemoveFromCartMutation, useClearCartMutation } from '../features/cart/cartApi';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency } from '../utils/helpers';
import { Loader, Button, EmptyState } from '../components/common';

const CartPage = () => {
  const { isAuthenticated } = useAuth();
  const { data, isLoading } = useGetCartQuery(undefined, { skip: !isAuthenticated });
  const [updateCartItem] = useUpdateCartItemMutation();
  const [removeFromCart] = useRemoveFromCartMutation();
  const [clearCart, { isLoading: clearing }] = useClearCartMutation();

  const cart = data?.data?.cart;
  const items = cart?.items || [];

  if (!isAuthenticated) {
    return (
      <div className="page-container">
        <EmptyState
          icon={HiOutlineShoppingBag}
          title="Sign in to view your cart"
          action={<Link to="/login" className="btn-primary">Sign In</Link>}
        />
      </div>
    );
  }

  if (isLoading) return <Loader />;

  return (
    <>
      <Helmet><title>Shopping Cart | ShopHub</title></Helmet>
      <div className="page-container">
        <h1 className="text-2xl font-bold text-secondary-900 mb-8">Shopping Cart</h1>

        {items.length === 0 ? (
          <EmptyState
            icon={HiOutlineShoppingBag}
            title="Your cart is empty"
            description="Looks like you haven't added any products yet."
            action={<Link to="/products" className="btn-primary">Browse Products</Link>}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <div key={item._id || item.product._id} className="card p-4 flex gap-4">
                  <img
                    src={item.product.images?.[0] || '/placeholder.png'}
                    alt={item.product.name}
                    className="w-24 h-24 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <Link
                      to={`/products/${item.product.slug}`}
                      className="font-medium text-secondary-900 hover:text-primary-600"
                    >
                      {item.product.name}
                    </Link>
                    {item.variant && (
                      <p className="text-sm text-secondary-500 mt-0.5">{item.variant}</p>
                    )}
                    <p className="text-lg font-bold text-primary-600 mt-1">
                      {formatCurrency(item.price)}
                    </p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-secondary-300 rounded-lg">
                        <button
                          onClick={() => updateCartItem({ productId: item.product._id, quantity: item.quantity - 1, variant: item.variant })}
                          disabled={item.quantity <= 1}
                          className="p-2 text-secondary-600 hover:text-primary-600 disabled:opacity-30"
                        >
                          <HiMinus className="h-4 w-4" />
                        </button>
                        <span className="px-4 text-sm font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateCartItem({ productId: item.product._id, quantity: item.quantity + 1, variant: item.variant })}
                          className="p-2 text-secondary-600 hover:text-primary-600"
                        >
                          <HiPlus className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-semibold text-secondary-900">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                        <button
                          onClick={() => removeFromCart(item.product._id)}
                          className="p-2 text-secondary-400 hover:text-danger-500 transition-colors"
                        >
                          <HiTrash className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <button
                onClick={() => clearCart()}
                disabled={clearing}
                className="text-sm text-danger-600 hover:text-danger-700 font-medium"
              >
                Clear Cart
              </button>
            </div>

            {/* Summary */}
            <div className="card p-6 h-fit sticky top-32">
              <h2 className="font-semibold text-lg text-secondary-900 mb-4">Order Summary</h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-secondary-600">Subtotal ({cart.totalItems} items)</span>
                  <span className="font-medium">{formatCurrency(cart.totalPrice)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-secondary-600">Shipping</span>
                  <span className="text-success-600 font-medium">Free</span>
                </div>
                <hr className="border-secondary-200" />
                <div className="flex justify-between text-base font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(cart.totalPrice)}</span>
                </div>
              </div>
              <Link to="/checkout" className="btn-primary w-full text-center">
                Proceed to Checkout
              </Link>
              <Link to="/products" className="btn-ghost w-full text-center mt-2">
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default CartPage;
