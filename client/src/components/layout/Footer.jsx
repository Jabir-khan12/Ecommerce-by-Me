import { Link } from 'react-router-dom';
import {
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineLocationMarker,
} from 'react-icons/hi';
import { FaFacebookF, FaTwitter, FaInstagram, FaYoutube } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-secondary-900 text-secondary-300">
      {/* Main footer */}
      <div className="section-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">S</span>
              </div>
              <span className="font-heading text-xl font-bold text-white">ShopHub</span>
            </div>
            <p className="text-sm leading-relaxed mb-4">
              Your favorite online store for quality products. We offer the best deals 
              with fast delivery across Pakistan and worldwide.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="w-9 h-9 rounded-full bg-secondary-800 flex items-center justify-center hover:bg-primary-600 transition-colors">
                <FaFacebookF className="h-4 w-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-secondary-800 flex items-center justify-center hover:bg-primary-600 transition-colors">
                <FaTwitter className="h-4 w-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-secondary-800 flex items-center justify-center hover:bg-primary-600 transition-colors">
                <FaInstagram className="h-4 w-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-secondary-800 flex items-center justify-center hover:bg-primary-600 transition-colors">
                <FaYoutube className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/products" className="text-sm hover:text-white transition-colors">All Products</Link></li>
              <li><Link to="/products?isFeatured=true" className="text-sm hover:text-white transition-colors">Featured Products</Link></li>
              <li><Link to="/products?category=electronics" className="text-sm hover:text-white transition-colors">Electronics</Link></li>
              <li><Link to="/products?category=clothing" className="text-sm hover:text-white transition-colors">Clothing</Link></li>
              <li><Link to="/products?sort=-sold" className="text-sm hover:text-white transition-colors">Best Sellers</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-white font-semibold mb-4">Customer Service</h3>
            <ul className="space-y-2">
              <li><Link to="/orders" className="text-sm hover:text-white transition-colors">Track Order</Link></li>
              <li><Link to="/profile" className="text-sm hover:text-white transition-colors">My Account</Link></li>
              <li><a href="#" className="text-sm hover:text-white transition-colors">Shipping Policy</a></li>
              <li><a href="#" className="text-sm hover:text-white transition-colors">Return Policy</a></li>
              <li><a href="#" className="text-sm hover:text-white transition-colors">FAQ</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <HiOutlineLocationMarker className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <span className="text-sm">123 Main Street, Lahore, Pakistan</span>
              </li>
              <li className="flex items-center gap-3">
                <HiOutlinePhone className="h-5 w-5 flex-shrink-0" />
                <span className="text-sm">+92-300-1234567</span>
              </li>
              <li className="flex items-center gap-3">
                <HiOutlineMail className="h-5 w-5 flex-shrink-0" />
                <span className="text-sm">support@shophub.pk</span>
              </li>
            </ul>

            {/* Payment methods */}
            <div className="mt-4">
              <p className="text-xs text-secondary-400 mb-2">We Accept</p>
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2 py-1 bg-secondary-800 rounded">Visa</span>
                <span className="px-2 py-1 bg-secondary-800 rounded">Mastercard</span>
                <span className="px-2 py-1 bg-secondary-800 rounded">JazzCash</span>
                <span className="px-2 py-1 bg-secondary-800 rounded">Easypaisa</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-secondary-800">
        <div className="section-container py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-secondary-400">
            &copy; {new Date().getFullYear()} ShopHub. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-secondary-400">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
