import ProductCard from './ProductCard';

const ProductGrid = ({ products = [], isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-square bg-secondary-200 rounded-xl mb-3" />
            <div className="h-3 bg-secondary-200 rounded w-1/3 mb-2" />
            <div className="h-4 bg-secondary-200 rounded w-3/4 mb-2" />
            <div className="h-3 bg-secondary-200 rounded w-1/4 mb-2" />
            <div className="h-5 bg-secondary-200 rounded w-1/3" />
          </div>
        ))}
      </div>
    );
  }

  if (!products.length) {
    return null;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;
