import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  HiOutlineTruck,
  HiOutlineShieldCheck,
  HiOutlineCreditCard,
  HiOutlineSupport,
} from 'react-icons/hi';
import { useGetFeaturedProductsQuery } from '../features/products/productApi';
import { useGetCategoriesQuery } from '../features/categories/categoryApi';
import ProductGrid from '../components/products/ProductGrid';
import { Loader } from '../components/common';

const features = [
  { icon: HiOutlineTruck, title: 'Free Shipping', desc: 'On orders over $50 / PKR 5,000' },
  { icon: HiOutlineShieldCheck, title: 'Secure Payment', desc: 'Stripe, JazzCash, Easypaisa' },
  { icon: HiOutlineCreditCard, title: 'Easy Returns', desc: '30-day return policy' },
  { icon: HiOutlineSupport, title: '24/7 Support', desc: 'Dedicated customer service' },
];

const HomePage = () => {
  const { data: featuredData, isLoading: featuredLoading } = useGetFeaturedProductsQuery(8);
  const { data: categoriesData } = useGetCategoriesQuery();

  const featuredProducts = featuredData?.data?.products || [];
  const categories = categoriesData?.data?.categories || [];

  return (
    <>
      <Helmet>
        <title>ShopHub - Your Favorite Online Store</title>
        <meta name="description" content="Shop the best products online. Electronics, clothing, and more with fast delivery across Pakistan and worldwide." />
      </Helmet>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="section-container relative z-10 py-16 sm:py-24 lg:py-32">
          <div className="max-w-2xl">
            <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-sm font-medium mb-4">
              New Arrivals 2024
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-extrabold leading-tight mb-6">
              Discover Amazing Products at{' '}
              <span className="text-accent-400">Best Prices</span>
            </h1>
            <p className="text-lg text-primary-100 mb-8 max-w-lg">
              From electronics to fashion, find everything you need. Pay with Stripe, JazzCash, 
              or Easypaisa — we make shopping easy.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/products" className="btn bg-white text-primary-700 hover:bg-primary-50 font-semibold px-8 py-3">
                Shop Now
              </Link>
              <Link to="/products?isFeatured=true" className="btn border-2 border-white text-white hover:bg-white/10 px-8 py-3">
                Featured Deals
              </Link>
            </div>
          </div>
        </div>
        {/* Decorative */}
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-primary-900/30 to-transparent hidden lg:block" />
      </section>

      {/* Features bar */}
      <section className="border-b border-secondary-200 bg-white">
        <div className="section-container py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center flex-shrink-0">
                  <feature.icon className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-secondary-900">{feature.title}</h3>
                  <p className="text-xs text-secondary-500">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="py-12 sm:py-16">
          <div className="section-container">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-secondary-900">Shop by Category</h2>
                <p className="text-secondary-500 mt-1">Browse our curated categories</p>
              </div>
              <Link to="/products" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {categories.slice(0, 5).map((category) => (
                <Link
                  key={category._id}
                  to={`/products?category=${category.slug}`}
                  className="group relative aspect-square rounded-xl overflow-hidden bg-secondary-100"
                >
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary-100 to-primary-200" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="text-white font-semibold text-sm">{category.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="py-12 sm:py-16 bg-secondary-50">
        <div className="section-container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-secondary-900">Featured Products</h2>
              <p className="text-secondary-500 mt-1">Handpicked deals just for you</p>
            </div>
            <Link to="/products?isFeatured=true" className="text-sm font-medium text-primary-600 hover:text-primary-700">
              View All →
            </Link>
          </div>
          <ProductGrid products={featuredProducts} isLoading={featuredLoading} />
        </div>
      </section>

      {/* Promo Banner */}
      <section className="py-12 sm:py-16">
        <div className="section-container">
          <div className="bg-gradient-to-r from-accent-500 to-accent-600 rounded-2xl p-8 sm:p-12 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-2">Pay with JazzCash or Easypaisa</h2>
              <p className="text-accent-100 max-w-lg">
                Shop in Pakistani Rupees with your favorite mobile wallets. Fast, secure, and convenient.
              </p>
            </div>
            <Link to="/products" className="btn bg-white text-accent-700 hover:bg-accent-50 font-semibold px-8 py-3 flex-shrink-0">
              Start Shopping
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-12 sm:py-16 bg-secondary-900 text-white">
        <div className="section-container text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">Stay in the Loop</h2>
          <p className="text-secondary-400 mb-6 max-w-md mx-auto">
            Subscribe to our newsletter for exclusive deals and the latest products.
          </p>
          <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg bg-secondary-800 border border-secondary-700 text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button type="submit" className="btn-primary px-6 py-3">Subscribe</button>
          </form>
        </div>
      </section>
    </>
  );
};

export default HomePage;
