import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

const NotFoundPage = () => {
  return (
    <>
      <Helmet><title>404 - Page Not Found | ShopHub</title></Helmet>
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-8xl font-heading font-extrabold text-primary-600 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-secondary-900 mb-2">Page Not Found</h2>
        <p className="text-secondary-500 mb-8 max-w-md">
          Sorry, the page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <Link to="/" className="btn-primary">
          Back to Home
        </Link>
      </div>
    </>
  );
};

export default NotFoundPage;
