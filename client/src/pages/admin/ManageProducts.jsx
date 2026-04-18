import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { useGetProductsQuery, useDeleteProductMutation } from '../../features/products/productApi';
import { formatCurrency } from '../../utils/helpers';
import { Loader, Pagination, Button, ConfirmDialog, Badge } from '../../components/common';
import { ADMIN_ITEMS_PER_PAGE } from '../../utils/constants';

const ManageProducts = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const { data, isLoading } = useGetProductsQuery({ page, limit: ADMIN_ITEMS_PER_PAGE, search });
  const [deleteProduct, { isLoading: deleting }] = useDeleteProductMutation();

  const products = data?.data?.products || [];
  const pagination = data?.data?.pagination || {};

  const handleDelete = async () => {
    try {
      await deleteProduct(deleteId).unwrap();
      toast.success('Product deleted');
      setDeleteId(null);
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  if (isLoading) return <Loader />;

  return (
    <>
      <Helmet><title>Manage Products | Admin</title></Helmet>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-secondary-900">Products</h1>
        <Link to="/admin/products/new" className="btn-primary">
          <HiOutlinePlus className="h-5 w-5" /> Add Product
        </Link>
      </div>

      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search products..."
          className="input max-w-sm"
        />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary-50">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Product</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Price</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Stock</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Status</th>
                <th className="text-right py-3 px-4 font-medium text-secondary-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id} className="border-b border-secondary-100 hover:bg-secondary-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.images?.[0] || '/placeholder.png'}
                        alt={product.name}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-medium text-secondary-900 line-clamp-1">{product.name}</p>
                        <p className="text-xs text-secondary-500">{product.category?.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-medium">{formatCurrency(product.price)}</td>
                  <td className="py-3 px-4">
                    <Badge variant={product.stock > 0 ? 'success' : 'danger'}>
                      {product.stock > 0 ? product.stock : 'Out'}
                    </Badge>
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={product.isActive ? 'success' : 'default'}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        to={`/admin/products/${product._id}/edit`}
                        className="p-2 text-secondary-500 hover:text-primary-600 transition-colors"
                      >
                        <HiOutlinePencil className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => setDeleteId(product._id)}
                        className="p-2 text-secondary-500 hover:text-danger-600 transition-colors"
                      >
                        <HiOutlineTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination currentPage={page} totalPages={pagination.totalPages || 1} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Product"
        message="Are you sure? This action cannot be undone."
        confirmText="Delete"
        isLoading={deleting}
      />
    </>
  );
};

export default ManageProducts;
