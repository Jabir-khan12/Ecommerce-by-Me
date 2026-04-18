import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
  HiOutlineChartBar,
  HiOutlineShoppingBag,
  HiOutlineClipboardList,
  HiOutlineUsers,
  HiOutlineTag,
  HiOutlineCog,
  HiOutlineBell,
  HiOutlineMenu,
  HiOutlineX,
  HiOutlineHome,
} from 'react-icons/hi';
import { clsx } from 'clsx';

const sidebarLinks = [
  { to: '/admin', icon: HiOutlineChartBar, label: 'Dashboard', exact: true },
  { to: '/admin/products', icon: HiOutlineShoppingBag, label: 'Products' },
  { to: '/admin/orders', icon: HiOutlineClipboardList, label: 'Orders' },
  { to: '/admin/users', icon: HiOutlineUsers, label: 'Users' },
  { to: '/admin/categories', icon: HiOutlineTag, label: 'Categories' },
  { to: '/admin/coupons', icon: HiOutlineTag, label: 'Coupons' },
  { to: '/admin/notifications', icon: HiOutlineBell, label: 'Notifications' },
];

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const isActiveLink = (link) => {
    if (link.exact) return location.pathname === link.to;
    return location.pathname.startsWith(link.to);
  };

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-secondary-200 transform transition-transform duration-300 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-secondary-200">
          <Link to="/admin" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="font-heading text-lg font-bold text-secondary-900">Admin</span>
          </Link>
          <button
            className="lg:hidden p-1.5 text-secondary-400 hover:text-secondary-600"
            onClick={() => setSidebarOpen(false)}
          >
            <HiOutlineX className="h-6 w-6" />
          </button>
        </div>

        <nav className="p-4 space-y-1">
          {sidebarLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setSidebarOpen(false)}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActiveLink(link)
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900'
              )}
            >
              <link.icon className="h-5 w-5" />
              {link.label}
            </Link>
          ))}

          <hr className="my-4 border-secondary-200" />

          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900 transition-colors"
          >
            <HiOutlineHome className="h-5 w-5" />
            Back to Store
          </Link>
        </nav>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-secondary-200 h-16 flex items-center px-4 sm:px-6">
          <button
            className="lg:hidden p-2 -ml-2 text-secondary-600"
            onClick={() => setSidebarOpen(true)}
          >
            <HiOutlineMenu className="h-6 w-6" />
          </button>
          <div className="flex-1" />
          <Link
            to="/admin/notifications"
            className="p-2 text-secondary-600 hover:text-primary-600 transition-colors"
          >
            <HiOutlineBell className="h-6 w-6" />
          </Link>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
