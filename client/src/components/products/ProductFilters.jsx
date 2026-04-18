import { useState } from 'react';
import { HiChevronDown, HiChevronUp, HiX } from 'react-icons/hi';
import { PRODUCT_SORT_OPTIONS } from '../../utils/constants';

const ProductFilters = ({ filters, onChange, categories = [] }) => {
  const [openSections, setOpenSections] = useState({
    category: true,
    price: true,
    rating: false,
  });

  const toggleSection = (section) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const updateFilter = (key, value) => {
    onChange({ ...filters, [key]: value, page: 1 });
  };

  const clearFilters = () => {
    onChange({ page: 1, sort: '-createdAt' });
  };

  const hasActiveFilters = filters.category || filters.minPrice || filters.maxPrice || filters.rating;

  return (
    <div className="space-y-4">
      {/* Sort - mobile */}
      <div className="lg:hidden">
        <select
          value={filters.sort || '-createdAt'}
          onChange={(e) => updateFilter('sort', e.target.value)}
          className="input"
        >
          {PRODUCT_SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {/* Clear filters */}
      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          <HiX className="h-4 w-4" />
          Clear All Filters
        </button>
      )}

      {/* Category */}
      <div className="border-b border-secondary-200 pb-4">
        <button
          onClick={() => toggleSection('category')}
          className="flex items-center justify-between w-full text-sm font-semibold text-secondary-900 mb-3"
        >
          Category
          {openSections.category ? (
            <HiChevronUp className="h-4 w-4" />
          ) : (
            <HiChevronDown className="h-4 w-4" />
          )}
        </button>
        {openSections.category && (
          <div className="space-y-2">
            <button
              onClick={() => updateFilter('category', '')}
              className={`block text-sm ${
                !filters.category ? 'text-primary-600 font-medium' : 'text-secondary-600 hover:text-secondary-900'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => updateFilter('category', cat.slug)}
                className={`block text-sm ${
                  filters.category === cat.slug
                    ? 'text-primary-600 font-medium'
                    : 'text-secondary-600 hover:text-secondary-900'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Price Range */}
      <div className="border-b border-secondary-200 pb-4">
        <button
          onClick={() => toggleSection('price')}
          className="flex items-center justify-between w-full text-sm font-semibold text-secondary-900 mb-3"
        >
          Price Range
          {openSections.price ? (
            <HiChevronUp className="h-4 w-4" />
          ) : (
            <HiChevronDown className="h-4 w-4" />
          )}
        </button>
        {openSections.price && (
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min"
              value={filters.minPrice || ''}
              onChange={(e) => updateFilter('minPrice', e.target.value)}
              className="input text-sm"
              min="0"
            />
            <span className="text-secondary-400">-</span>
            <input
              type="number"
              placeholder="Max"
              value={filters.maxPrice || ''}
              onChange={(e) => updateFilter('maxPrice', e.target.value)}
              className="input text-sm"
              min="0"
            />
          </div>
        )}
      </div>

      {/* Rating */}
      <div className="pb-4">
        <button
          onClick={() => toggleSection('rating')}
          className="flex items-center justify-between w-full text-sm font-semibold text-secondary-900 mb-3"
        >
          Rating
          {openSections.rating ? (
            <HiChevronUp className="h-4 w-4" />
          ) : (
            <HiChevronDown className="h-4 w-4" />
          )}
        </button>
        {openSections.rating && (
          <div className="space-y-2">
            {[4, 3, 2, 1].map((star) => (
              <button
                key={star}
                onClick={() => updateFilter('rating', star)}
                className={`flex items-center gap-2 text-sm ${
                  filters.rating === star
                    ? 'text-primary-600 font-medium'
                    : 'text-secondary-600 hover:text-secondary-900'
                }`}
              >
                {'★'.repeat(star)}{'☆'.repeat(5 - star)}
                <span>& up</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductFilters;
