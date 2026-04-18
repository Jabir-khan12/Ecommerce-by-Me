import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  HiOutlineShoppingCart,
  HiOutlineHeart,
  HiHeart,
  HiOutlineTruck,
  HiOutlineShieldCheck,
  HiMinus,
  HiPlus,
  HiOutlineShare,
} from 'react-icons/hi';
import toast from 'react-hot-toast';
import { useGetProductBySlugQuery, useGetRelatedProductsQuery } from '../../features/products/productApi';
import { useAddToCartMutation } from '../../features/cart/cartApi';
import { useToggleWishlistItemMutation, useGetWishlistQuery } from '../../features/wishlist/wishlistApi';
import { useGetProductReviewsQuery, useCreateReviewMutation } from '../../features/reviews/reviewApi';
import { useAuth } from '../../hooks/useAuth';
import { formatCurrency } from '../../utils/helpers';
import ProductImageGallery from '../../components/products/ProductImageGallery';
import ProductGrid from '../../components/products/ProductGrid';
import { Rating, Loader, ErrorMessage, Badge, Button } from '../../components/common';

const ProductDetailPage = () => {
  const { slug } = useParams();
  const { isAuthenticated } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [activeTab, setActiveTab] = useState('description');

  const { data, isLoading, error } = useGetProductBySlugQuery(slug);
  const product = data?.data?.product;

  const { data: relatedData } = useGetRelatedProductsQuery(
    { productId: product?._id, limit: 4 },
    { skip: !product?._id }
  );

  const { data: reviewsData } = useGetProductReviewsQuery(
    { productId: product?._id },
    { skip: !product?._id }
  );

  const { data: wishlistData } = useGetWishlistQuery(undefined, { skip: !isAuthenticated });
  const [addToCart, { isLoading: addingToCart }] = useAddToCartMutation();
  const [toggleWishlist] = useToggleWishlistItemMutation();
  const [createReview, { isLoading: submittingReview }] = useCreateReviewMutation();

  const relatedProducts = relatedData?.data?.products || [];
  const reviews = reviewsData?.data?.reviews || [];
  const isInWishlist = wishlistData?.data?.wishlist?.products?.some((p) => p._id === product?._id);

  if (isLoading) return <Loader fullScreen />;
  if (error) return <ErrorMessage message="Product not found" />;
  if (!product) return null;

  const discountPercentage =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to add items to cart');
      return;
    }
    try {
      await addToCart({
        product: product._id,
        quantity,
        variant: selectedVariant,
      }).unwrap();
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to add to cart');
    }
  };

  const handleWishlistToggle = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to use wishlist');
      return;
    }
    try {
      await toggleWishlist(product._id).unwrap();
      toast.success(isInWishlist ? 'Removed from wishlist' : 'Added to wishlist');
    } catch {
      toast.error('Failed to update wishlist');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    try {
      await createReview({
        product: product._id,
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      }).unwrap();
      toast.success('Review submitted!');
      setReviewTitle('');
      setReviewComment('');
      setReviewRating(5);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to submit review');
    }
  };

  return (
    <>
      <Helmet>
        <title>{product.name} | ShopHub</title>
        <meta name="description" content={product.description?.substring(0, 160)} />
      </Helmet>

      <div className="page-container">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-secondary-500 mb-6">
          <Link to="/" className="hover:text-primary-600">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-primary-600">Products</Link>
          <span>/</span>
          <span className="text-secondary-900 truncate">{product.name}</span>
        </nav>

        {/* Product Detail */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-16">
          {/* Images */}
          <ProductImageGallery images={product.images} />

          {/* Info */}
          <div>
            {product.brand && (
              <p className="text-sm font-medium text-primary-600 mb-1">{product.brand}</p>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900 mb-3">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mb-4">
              <Rating value={product.averageRating} readOnly showValue />
              <span className="text-sm text-secondary-500">({product.numReviews} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl font-bold text-secondary-900">
                {formatCurrency(product.price)}
              </span>
              {discountPercentage > 0 && (
                <>
                  <span className="text-lg text-secondary-400 line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                  <Badge variant="danger">-{discountPercentage}%</Badge>
                </>
              )}
            </div>

            <p className="text-secondary-600 mb-6 leading-relaxed">{product.description}</p>

            {/* Variants */}
            {product.variants?.length > 0 && (
              <div className="mb-6">
                {product.variants.map((variant) => (
                  <div key={variant.name} className="mb-4">
                    <p className="text-sm font-medium text-secondary-700 mb-2">
                      {variant.name}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {variant.options.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setSelectedVariant(`${variant.name}:${option.value}`)}
                          className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                            selectedVariant === `${variant.name}:${option.value}`
                              ? 'border-primary-600 bg-primary-50 text-primary-700'
                              : 'border-secondary-300 text-secondary-700 hover:border-secondary-400'
                          }`}
                        >
                          {option.value}
                          {option.priceModifier > 0 && (
                            <span className="text-xs ml-1">(+{formatCurrency(option.priceModifier)})</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm font-medium text-secondary-700">Quantity</span>
              <div className="flex items-center border border-secondary-300 rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2.5 text-secondary-600 hover:text-primary-600"
                >
                  <HiMinus className="h-4 w-4" />
                </button>
                <span className="px-5 text-sm font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2.5 text-secondary-600 hover:text-primary-600"
                >
                  <HiPlus className="h-4 w-4" />
                </button>
              </div>
              <span className="text-sm text-secondary-500">
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mb-8">
              <Button
                onClick={handleAddToCart}
                isLoading={addingToCart}
                disabled={product.stock === 0}
                className="flex-1"
                size="lg"
              >
                <HiOutlineShoppingCart className="h-5 w-5" />
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </Button>
              <button
                onClick={handleWishlistToggle}
                className="btn btn-outline btn-lg"
              >
                {isInWishlist ? (
                  <HiHeart className="h-5 w-5 text-danger-500" />
                ) : (
                  <HiOutlineHeart className="h-5 w-5" />
                )}
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success('Link copied!');
                }}
                className="btn btn-outline btn-lg"
              >
                <HiOutlineShare className="h-5 w-5" />
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-2 gap-3 border-t border-secondary-200 pt-6">
              <div className="flex items-center gap-2 text-sm text-secondary-600">
                <HiOutlineTruck className="h-5 w-5 text-primary-600" />
                Free Shipping
              </div>
              <div className="flex items-center gap-2 text-sm text-secondary-600">
                <HiOutlineShieldCheck className="h-5 w-5 text-primary-600" />
                Secure Payment
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-secondary-200 mb-8">
          <div className="flex gap-8">
            {['description', 'reviews', 'specifications'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-sm font-medium capitalize border-b-2 transition-colors ${
                  activeTab === tab
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-secondary-500 hover:text-secondary-700'
                }`}
              >
                {tab} {tab === 'reviews' && `(${product.numReviews})`}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div className="mb-16">
          {activeTab === 'description' && (
            <div className="prose max-w-none text-secondary-600">
              <p>{product.richDescription || product.description}</p>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Reviews list */}
              <div className="lg:col-span-2 space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-secondary-500">No reviews yet. Be the first to review!</p>
                ) : (
                  reviews.map((review) => (
                    <div key={review._id} className="border-b border-secondary-100 pb-4">
                      <div className="flex items-center gap-3 mb-2">
                        <Rating value={review.rating} readOnly size="sm" />
                        <span className="text-sm font-medium text-secondary-900">{review.title}</span>
                      </div>
                      <p className="text-sm text-secondary-600 mb-2">{review.comment}</p>
                      <p className="text-xs text-secondary-400">
                        By {review.user?.name} • {new Date(review.createdAt).toLocaleDateString()}
                        {review.isVerifiedPurchase && (
                          <Badge variant="success" className="ml-2">Verified Purchase</Badge>
                        )}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Write review */}
              {isAuthenticated && (
                <div className="card p-6">
                  <h3 className="font-semibold text-secondary-900 mb-4">Write a Review</h3>
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <label className="label">Rating</label>
                      <Rating value={reviewRating} onChange={setReviewRating} size="lg" />
                    </div>
                    <div>
                      <label className="label">Title</label>
                      <input
                        type="text"
                        value={reviewTitle}
                        onChange={(e) => setReviewTitle(e.target.value)}
                        className="input"
                        placeholder="Summary of your review"
                        required
                      />
                    </div>
                    <div>
                      <label className="label">Comment</label>
                      <textarea
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        className="input resize-none"
                        rows={4}
                        placeholder="Share your experience..."
                        required
                      />
                    </div>
                    <Button type="submit" isLoading={submittingReview} className="w-full">
                      Submit Review
                    </Button>
                  </form>
                </div>
              )}
            </div>
          )}

          {activeTab === 'specifications' && (
            <div className="max-w-lg">
              {product.specifications && Object.entries(product.specifications).length > 0 ? (
                <dl className="divide-y divide-secondary-200">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="flex py-3">
                      <dt className="w-1/3 text-sm font-medium text-secondary-700">{key}</dt>
                      <dd className="flex-1 text-sm text-secondary-600">{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-secondary-500">No specifications available.</p>
              )}
            </div>
          )}
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-secondary-900 mb-6">You May Also Like</h2>
            <ProductGrid products={relatedProducts} />
          </section>
        )}
      </div>
    </>
  );
};

export default ProductDetailPage;
