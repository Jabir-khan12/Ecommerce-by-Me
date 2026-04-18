import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  HiOutlineShoppingCart,
  HiOutlineHeart,
  HiOutlineUser,
  HiOutlineSearch,
  HiOutlineMenu,
  HiOutlineX,
  HiOutlineBell,
} from 'react-icons/hi';
import { useAuth } from '../../hooks/useAuth';
import { useLogoutMutation } from '../../features/auth/authApi';
import { logOut } from '../../features/auth/authSlice';
import { selectCartTotalItems } from '../../features/cart/cartSlice';
import { setCartDrawerOpen } from '../../features/ui/uiSlice';
import SearchBar from './SearchBar';

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, isAuthenticated, isAdmin } = useAuth();
  const cartItemCount = useSelector(selectCartTotalItems);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logout] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      dispatch(logOut());
      navigate('/');
    } catch (err) {
      dispatch(logOut());
    }
    setUserMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-secondary-200">
      {/* Top bar */}
      <div className="bg-primary-600 text-white text-xs py-1.5">
        <div className="section-container flex items-center justify-between">
          <p>Free shipping on orders over $50 | PKR 5,000</p>
          <div className="hidden sm:flex items-center gap-4">
            <Link to="/track-order" className="hover:text-primary-200">Track Order</Link>
            <span>|</span>
            <span>24/7 Support: +92-300-1234567</span>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="section-container">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Mobile menu button */}
          <button
            className="lg:hidden p-2 -ml-2 text-secondary-600"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <HiOutlineX className="h-6 w-6" />
            ) : (
              <HiOutlineMenu className="h-6 w-6" />
            )}
          </button>

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="font-heading text-xl font-bold text-secondary-900 hidden sm:block">
              ShopHub
            </span>
          </Link>

          {/* Search bar - desktop */}
          <div className="hidden lg:block flex-1 max-w-xl mx-8">
            <SearchBar />
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Search mobile */}
            <Link
              to="/search"
              className="lg:hidden p-2 text-secondary-600 hover:text-primary-600 transition-colors"
            >
              <HiOutlineSearch className="h-6 w-6" />
            </Link>

            {isAuthenticated && (
              <>
                <Link
                  to="/wishlist"
                  className="p-2 text-secondary-600 hover:text-primary-600 transition-colors hidden sm:block"
                >
                  <HiOutlineHeart className="h-6 w-6" />
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin/notifications"
                    className="p-2 text-secondary-600 hover:text-primary-600 transition-colors"
                  >
                    <HiOutlineBell className="h-6 w-6" />
                  </Link>
                )}
              </>
            )}

            {/* Cart */}
            <button
              onClick={() => dispatch(setCartDrawerOpen(true))}
              className="p-2 text-secondary-600 hover:text-primary-600 transition-colors relative"
            >
              <HiOutlineShoppingCart className="h-6 w-6" />
              {cartItemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-accent-500 text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemCount > 99 ? '99+' : cartItemCount}
                </span>
              )}
            </button>

            {/* User menu */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-2 text-secondary-600 hover:text-primary-600 transition-colors"
                >
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <HiOutlineUser className="h-6 w-6" />
                  )}
                  <span className="hidden md:block text-sm font-medium">
                    {user?.name?.split(' ')[0]}
                  </span>
                </button>

                {userMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setUserMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-1 w-56 bg-white rounded-xl shadow-lg border border-secondary-200 py-2 z-20 animate-slide-down">
                      <div className="px-4 py-2 border-b border-secondary-100">
                        <p className="text-sm font-medium text-secondary-900">{user?.name}</p>
                        <p className="text-xs text-secondary-500">{user?.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-50"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        My Profile
                      </Link>
                      <Link
                        to="/orders"
                        className="block px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-50"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        My Orders
                      </Link>
                      <Link
                        to="/wishlist"
                        className="block px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-50"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        Wishlist
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          className="block px-4 py-2 text-sm text-primary-600 font-medium hover:bg-primary-50"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          Admin Dashboard
                        </Link>
                      )}
                      <hr className="my-1 border-secondary-100" />
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-danger-600 hover:bg-danger-50"
                      >
                        Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="btn-primary btn-sm"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Mobile search */}
        <div className="lg:hidden pb-3">
          <SearchBar />
        </div>
      </div>

      {/* Navigation bar */}
      <nav className="hidden lg:block bg-secondary-50 border-t border-secondary-200">
        <div className="section-container">
          <ul className="flex items-center gap-8 h-10">
            <li>
              <Link to="/" className="text-sm font-medium text-secondary-700 hover:text-primary-600 transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/products" className="text-sm font-medium text-secondary-700 hover:text-primary-600 transition-colors">
                All Products
              </Link>
            </li>
            <li>
              <Link to="/products?category=electronics" className="text-sm font-medium text-secondary-700 hover:text-primary-600 transition-colors">
                Electronics
              </Link>
            </li>
            <li>
              <Link to="/products?category=clothing" className="text-sm font-medium text-secondary-700 hover:text-primary-600 transition-colors">
                Clothing
              </Link>
            </li>
            <li>
              <Link to="/products?isFeatured=true" className="text-sm font-medium text-accent-600 hover:text-accent-700 transition-colors">
                Deals
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-secondary-200 animate-slide-down">
          <div className="section-container py-4 space-y-3">
            <Link to="/" className="block text-sm font-medium text-secondary-700 py-2" onClick={() => setMobileMenuOpen(false)}>
              Home
            </Link>
            <Link to="/products" className="block text-sm font-medium text-secondary-700 py-2" onClick={() => setMobileMenuOpen(false)}>
              All Products
            </Link>
            <Link to="/products?category=electronics" className="block text-sm font-medium text-secondary-700 py-2" onClick={() => setMobileMenuOpen(false)}>
              Electronics
            </Link>
            <Link to="/products?category=clothing" className="block text-sm font-medium text-secondary-700 py-2" onClick={() => setMobileMenuOpen(false)}>
              Clothing
            </Link>
            <Link to="/products?isFeatured=true" className="block text-sm font-medium text-accent-600 py-2" onClick={() => setMobileMenuOpen(false)}>
              Deals
            </Link>
            {isAuthenticated && (
              <>
                <hr className="border-secondary-200" />
                <Link to="/wishlist" className="block text-sm text-secondary-700 py-2" onClick={() => setMobileMenuOpen(false)}>
                  Wishlist
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
