import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { HiOutlineHeart } from 'react-icons/hi';
import { useGetWishlistQuery } from '../features/wishlist/wishlistApi';
import ProductGrid from '../components/products/ProductGrid';
import { Loader, EmptyState } from '../components/common';

const WishlistPage = () => {
  const { data, isLoading } = useGetWishlistQuery();
  const products = data?.data?.wishlist?.products || [];

  if (isLoading) return <Loader />;

  return (
    <>
      <Helmet><title>My Wishlist | ShopHub</title></Helmet>
      <div className="page-container">
        <h1 className="text-2xl font-bold text-secondary-900 mb-8">
          My Wishlist ({products.length})
        </h1>

        {products.length === 0 ? (
          <EmptyState
            icon={HiOutlineHeart}
            title="Your wishlist is empty"
            description="Save products you love to your wishlist"
            action={<Link to="/products" className="btn-primary">Browse Products</Link>}
          />
        ) : (
          <ProductGrid products={products} />
        )}
      </div>
    </>
  );
};

export default WishlistPage;
