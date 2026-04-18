import { Link } from 'react-router-dom';
import { HiOutlineHeart, HiHeart, HiOutlineShoppingCart } from 'react-icons/hi';
import { formatCurrency, truncateText } from '../../utils/helpers';
import Rating from '../common/Rating';
import { useAuth } from '../../hooks/useAuth';
import { useToggleWishlistItemMutation, useGetWishlistQuery } from '../../features/wishlist/wishlistApi';
import { useAddToCartMutation } from '../../features/cart/cartApi';
import toast from 'react-hot-toast';

const ProductCard = ({ product }) => {
  const { isAuthenticated } = useAuth();
  const { data: wishlistData } = useGetWishlistQuery(undefined, { skip: !isAuthenticated });
  const [toggleWishlist] = useToggleWishlistItemMutation();
  const [addToCart, { isLoading: addingToCart }] = useAddToCartMutation();

  const isInWishlist = wishlistData?.data?.wishlist?.products?.some(
    (p) => p._id === product._id
  );

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Please sign in to use wishlist');
      return;
    }
    try {
      await toggleWishlist(product._id).unwrap();
      toast.success(isInWishlist ? 'Removed from wishlist' : 'Added to wishlist');
    } catch (err) {
      toast.error('Failed to update wishlist');
    }
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Please sign in to add items to cart');
      return;
    }
    try {
      await addToCart({ product: product._id, quantity: 1 }).unwrap();
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to add to cart');
    }
  };

  const discountPercentage =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group card overflow-hidden flex flex-col"
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-secondary-100">
        <img
          src={product.images?.[0] || '/placeholder.png'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {discountPercentage > 0 && (
            <span className="px-2 py-0.5 bg-danger-500 text-white text-xs font-bold rounded">
              -{discountPercentage}%
            </span>
          )}
          {product.isFeatured && (
            <span className="px-2 py-0.5 bg-accent-500 text-white text-xs font-bold rounded">
              Featured
            </span>
          )}
        </div>

        {/* Actions overlay */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleWishlistToggle}
            className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-primary-50 transition-colors"
          >
            {isInWishlist ? (
              <HiHeart className="h-5 w-5 text-danger-500" />
            ) : (
              <HiOutlineHeart className="h-5 w-5 text-secondary-600" />
            )}
          </button>
        </div>

        {/* Quick add button */}
        <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0">
          <button
            onClick={handleAddToCart}
            disabled={addingToCart || product.stock === 0}
            className="w-full btn-primary btn-sm gap-1.5"
          >
            <HiOutlineShoppingCart className="h-4 w-4" />
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex-1 flex flex-col">
        <p className="text-xs text-secondary-500 mb-1 uppercase tracking-wide">
          {product.brand || product.category?.name || 'Product'}
        </p>
        <h3 className="text-sm font-medium text-secondary-900 line-clamp-2 mb-2 group-hover:text-primary-600 transition-colors">
          {product.name}
        </h3>

        <div className="mt-auto">
          <Rating value={product.averageRating} readOnly size="sm" showValue />
          <div className="flex items-center gap-2 mt-2">
            <span className="text-lg font-bold text-secondary-900">
              {formatCurrency(product.price)}
            </span>
            {product.compareAtPrice > product.price && (
              <span className="text-sm text-secondary-400 line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
