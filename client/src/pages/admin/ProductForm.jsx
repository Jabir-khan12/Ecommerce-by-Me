import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { HiOutlineUpload, HiOutlineX } from 'react-icons/hi';
import toast from 'react-hot-toast';
import {
  useGetProductByIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
} from '../../features/products/productApi';
import { useGetCategoriesQuery } from '../../features/categories/categoryApi';
import { Loader, Button, Input } from '../../components/common';

const ProductForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { data: productData, isLoading: loadingProduct } = useGetProductByIdQuery(id, { skip: !isEdit });
  const { data: categoriesData } = useGetCategoriesQuery();
  const [createProduct, { isLoading: creating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: updating }] = useUpdateProductMutation();

  const categories = categoriesData?.data?.categories || [];
  const product = productData?.data?.product;

  const [images, setImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        description: product.description,
        price: product.price,
        compareAtPrice: product.compareAtPrice || '',
        category: product.category?._id || '',
        stock: product.stock,
        sku: product.sku || '',
        brand: product.brand || '',
        tags: product.tags?.join(', ') || '',
        isFeatured: product.isFeatured || false,
      });
      setExistingImages(product.images || []);
    }
  }, [product, reset]);

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length + existingImages.length > 8) {
      toast.error('Max 8 images');
      return;
    }
    setImages((prev) => [...prev, ...files]);
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('description', data.description);
      formData.append('price', data.price);
      if (data.compareAtPrice) formData.append('compareAtPrice', data.compareAtPrice);
      formData.append('category', data.category);
      formData.append('stock', data.stock);
      if (data.sku) formData.append('sku', data.sku);
      if (data.brand) formData.append('brand', data.brand);
      if (data.tags) formData.append('tags', data.tags);
      formData.append('isFeatured', data.isFeatured);

      if (isEdit) {
        formData.append('existingImages', JSON.stringify(existingImages));
      }

      images.forEach((img) => formData.append('images', img));

      if (isEdit) {
        await updateProduct({ id, formData }).unwrap();
        toast.success('Product updated');
      } else {
        await createProduct(formData).unwrap();
        toast.success('Product created');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed');
    }
  };

  if (isEdit && loadingProduct) return <Loader />;

  return (
    <>
      <Helmet><title>{isEdit ? 'Edit' : 'Add'} Product | Admin</title></Helmet>
      <h1 className="text-2xl font-bold text-secondary-900 mb-6">{isEdit ? 'Edit' : 'New'} Product</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-3xl space-y-6">
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-secondary-900">Basic Info</h2>
          <Input label="Product Name" error={errors.name?.message}
            {...register('name', { required: 'Required' })} />
          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none" rows={4}
              {...register('description', { required: 'Required' })} />
            {errors.description && <p className="text-sm text-danger-500 mt-1">{errors.description.message}</p>}
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" {...register('category', { required: 'Required' })}>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            {errors.category && <p className="text-sm text-danger-500 mt-1">{errors.category.message}</p>}
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-secondary-900">Pricing & Inventory</h2>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Price" type="number" step="0.01" error={errors.price?.message}
              {...register('price', { required: 'Required', min: { value: 0.01, message: 'Invalid' } })} />
            <Input label="Compare At Price" type="number" step="0.01" {...register('compareAtPrice')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Stock" type="number" error={errors.stock?.message}
              {...register('stock', { required: 'Required', min: { value: 0, message: 'Invalid' } })} />
            <Input label="SKU" {...register('sku')} />
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-secondary-900">Additional</h2>
          <Input label="Brand" {...register('brand')} />
          <Input label="Tags" placeholder="Comma separated" {...register('tags')} />
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" {...register('isFeatured')} className="w-4 h-4 rounded border-secondary-300" />
            <span className="text-sm font-medium">Featured Product</span>
          </label>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-secondary-900">Images</h2>
          <div className="flex flex-wrap gap-3">
            {existingImages.map((url, i) => (
              <div key={url} className="relative w-24 h-24 rounded-xl overflow-hidden group">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeExistingImage(i)}
                  className="absolute top-1 right-1 bg-white rounded-full p-0.5 shadow opacity-0 group-hover:opacity-100 transition-opacity">
                  <HiOutlineX className="h-3 w-3" />
                </button>
              </div>
            ))}
            {images.map((file, i) => (
              <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden group">
                <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 bg-white rounded-full p-0.5 shadow opacity-0 group-hover:opacity-100 transition-opacity">
                  <HiOutlineX className="h-3 w-3" />
                </button>
              </div>
            ))}
            <label className="w-24 h-24 rounded-xl border-2 border-dashed border-secondary-300 flex flex-col items-center justify-center cursor-pointer hover:border-primary-400 transition-colors">
              <HiOutlineUpload className="h-5 w-5 text-secondary-400" />
              <span className="text-xs text-secondary-400 mt-1">Upload</span>
              <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => navigate('/admin/products')}>Cancel</Button>
          <Button type="submit" isLoading={creating || updating}>{isEdit ? 'Update' : 'Create'} Product</Button>
        </div>
      </form>
    </>
  );
};

export default ProductForm;
