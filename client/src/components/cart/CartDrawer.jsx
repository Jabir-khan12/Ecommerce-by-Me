import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  HiOutlineX,
  HiOutlineShoppingBag,
  HiPlus,
  HiMinus,
  HiTrash,
} from 'react-icons/hi';
import { selectCartDrawerOpen, setCartDrawerOpen } from '../../features/ui/uiSlice';
import { useGetCartQuery, useUpdateCartItemMutation, useRemoveFromCartMutation } from '../../features/cart/cartApi';
import { setCart } from '../../features/cart/cartSlice';
import { useAuth } from '../../hooks/useAuth';
import { formatCurrency } from '../../utils/helpers';
import { Loader } from '../common';
import { useEffect } from 'react';

const CartDrawer = () => {
  const dispatch = useDispatch();
  const isOpen = useSelector(selectCartDrawerOpen);
  const { isAuthenticated } = useAuth();
  const { data, isLoading } = useGetCartQuery(undefined, { skip: !isAuthenticated });
  const [updateCartItem] = useUpdateCartItemMutation();
  const [removeFromCart] = useRemoveFromCartMutation();

  const cart = data?.data?.cart;

  useEffect(() => {
    if (cart) {
      dispatch(setCart(cart));
    }
  }, [cart, dispatch]);

  const handleQuantityChange = async (productId, quantity, variant) => {
    try {
      await updateCartItem({ productId, quantity, variant }).unwrap();
    } catch (err) {
      // handled by RTK Query
    }
  };

  const handleRemove = async (productId) => {
    try {
      await removeFromCart(productId).unwrap();
    } catch (err) {
      // handled by RTK Query
    }
  };

  const close = () => dispatch(setCartDrawerOpen(false));

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={close}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between px-4 h-16 border-b border-secondary-200">
            <h2 className="font-heading text-lg font-bold text-secondary-900">
              Shopping Cart
            </h2>
            <button
              onClick={close}
              className="p-2 text-secondary-400 hover:text-secondary-600 transition-colors"
            >
              <HiOutlineX className="h-6 w-6" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {!isAuthenticated ? (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                <HiOutlineShoppingBag className="h-16 w-16 text-secondary-300 mb-4" />
                <p className="text-secondary-600 mb-4">Sign in to view your cart</p>
                <Link to="/login" onClick={close} className="btn-primary">
                  Sign In
                </Link>
              </div>
            ) : isLoading ? (
              <Loader />
            ) : !cart?.items?.length ? (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                <HiOutlineShoppingBag className="h-16 w-16 text-secondary-300 mb-4" />
                <p className="text-lg font-medium text-secondary-900 mb-1">Your cart is empty</p>
                <p className="text-sm text-secondary-500 mb-6">Add items to get started</p>
                <Link to="/products" onClick={close} className="btn-primary">
                  Browse Products
                </Link>
              </div>
            ) : (
              <div className="p-4 space-y-4">
                {cart.items.map((item) => (
                  <div key={item._id || item.product._id} className="flex gap-3 p-3 rounded-lg bg-secondary-50">
                    <img
                      src={item.product.images?.[0] || '/placeholder.png'}
                      alt={item.product.name}
                      className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${item.product.slug}`}
                        onClick={close}
                        className="text-sm font-medium text-secondary-900 hover:text-primary-600 line-clamp-2"
                      >
                        {item.product.name}
                      </Link>
                      {item.variant && (
                        <p className="text-xs text-secondary-500 mt-0.5">{item.variant}</p>
                      )}
                      <p className="text-sm font-semibold text-primary-600 mt-1">
                        {formatCurrency(item.price)}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-secondary-300 rounded-lg">
                          <button
                            onClick={() =>
                              handleQuantityChange(item.product._id, item.quantity - 1, item.variant)
                            }
                            disabled={item.quantity <= 1}
                            className="p-1.5 text-secondary-600 hover:text-primary-600 disabled:opacity-30"
                          >
                            <HiMinus className="h-3 w-3" />
                          </button>
                          <span className="px-3 text-sm font-medium">{item.quantity}</span>
                          <button
                            onClick={() =>
                              handleQuantityChange(item.product._id, item.quantity + 1, item.variant)
                            }
                            className="p-1.5 text-secondary-600 hover:text-primary-600"
                          >
                            <HiPlus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          onClick={() => handleRemove(item.product._id)}
                          className="p-1.5 text-secondary-400 hover:text-danger-500 transition-colors"
                        >
                          <HiTrash className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {isAuthenticated && cart?.items?.length > 0 && (
            <div className="border-t border-secondary-200 p-4 space-y-3">
              <div className="flex items-center justify-between text-base font-semibold">
                <span className="text-secondary-700">Subtotal</span>
                <span className="text-secondary-900">
                  {formatCurrency(cart.totalPrice)}
                </span>
              </div>
              <p className="text-xs text-secondary-500">Shipping & taxes calculated at checkout</p>
              <Link
                to="/checkout"
                onClick={close}
                className="btn-primary w-full text-center"
              >
                Proceed to Checkout
              </Link>
              <Link
                to="/cart"
                onClick={close}
                className="btn-outline w-full text-center"
              >
                View Cart
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CartDrawer;
