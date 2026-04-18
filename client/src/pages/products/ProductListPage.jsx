import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { HiOutlineAdjustments } from 'react-icons/hi';
import { useGetProductsQuery } from '../../features/products/productApi';
import { useGetCategoriesQuery } from '../../features/categories/categoryApi';
import ProductGrid from '../../components/products/ProductGrid';
import ProductFilters from '../../components/products/ProductFilters';
import { Pagination, EmptyState } from '../../components/common';
import { PRODUCT_SORT_OPTIONS, ITEMS_PER_PAGE } from '../../utils/constants';
import { HiOutlineShoppingBag } from 'react-icons/hi';

const ProductListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const filters = {
    page: parseInt(searchParams.get('page')) || 1,
    limit: ITEMS_PER_PAGE,
    sort: searchParams.get('sort') || '-createdAt',
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    rating: searchParams.get('rating') || '',
    isFeatured: searchParams.get('isFeatured') || '',
  };

  const { data, isLoading, isFetching } = useGetProductsQuery(filters);
  const { data: categoriesData } = useGetCategoriesQuery();

  const products = data?.data?.products || [];
  const pagination = data?.data?.pagination || {};
  const categories = categoriesData?.data?.categories || [];

  const updateFilters = (newFilters) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value && key !== 'limit') {
        params.set(key, value);
      }
    });
    setSearchParams(params);
  };

  const handlePageChange = (page) => {
    updateFilters({ ...filters, page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Helmet>
        <title>
          {filters.search ? `Search: ${filters.search}` : 'All Products'} | ShopHub
        </title>
      </Helmet>

      <div className="page-container">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-secondary-900">
              {filters.search ? `Results for "${filters.search}"` : 'All Products'}
            </h1>
            {pagination.totalDocs !== undefined && (
              <p className="text-sm text-secondary-500 mt-1">
                {pagination.totalDocs} product{pagination.totalDocs !== 1 ? 's' : ''} found
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Sort - desktop */}
            <select
              value={filters.sort}
              onChange={(e) => updateFilters({ ...filters, sort: e.target.value, page: 1 })}
              className="input w-auto hidden lg:block"
            >
              {PRODUCT_SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>

            {/* Mobile filter toggle */}
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="lg:hidden btn btn-secondary btn-sm"
            >
              <HiOutlineAdjustments className="h-4 w-4" />
              Filters
            </button>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar filters - desktop */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-32">
              <ProductFilters
                filters={filters}
                onChange={updateFilters}
                categories={categories}
              />
            </div>
          </aside>

          {/* Mobile filters */}
          {showMobileFilters && (
            <div className="lg:hidden fixed inset-0 z-50 bg-black/50">
              <div className="absolute right-0 top-0 h-full w-80 bg-white p-6 overflow-y-auto animate-slide-in-right">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-semibold text-lg">Filters</h2>
                  <button onClick={() => setShowMobileFilters(false)} className="text-secondary-400">
                    ✕
                  </button>
                </div>
                <ProductFilters
                  filters={filters}
                  onChange={(f) => { updateFilters(f); setShowMobileFilters(false); }}
                  categories={categories}
                />
              </div>
            </div>
          )}

          {/* Products */}
          <div className="flex-1">
            {products.length === 0 && !isLoading ? (
              <EmptyState
                icon={HiOutlineShoppingBag}
                title="No products found"
                description="Try adjusting your search or filter criteria"
              />
            ) : (
              <>
                <ProductGrid products={products} isLoading={isLoading || isFetching} />
                <Pagination
                  currentPage={pagination.page || 1}
                  totalPages={pagination.totalPages || 1}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductListPage;
