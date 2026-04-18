import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { useGetCategoriesQuery, useCreateCategoryMutation, useUpdateCategoryMutation, useDeleteCategoryMutation } from '../../features/categories/categoryApi';
import { Loader, Button, Input, Modal, Badge, ConfirmDialog } from '../../components/common';

const ManageCategories = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editCategory, setEditCategory] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const { data, isLoading } = useGetCategoriesQuery();
  const [createCategory, { isLoading: creating }] = useCreateCategoryMutation();
  const [updateCategory, { isLoading: updating }] = useUpdateCategoryMutation();
  const [deleteCategory, { isLoading: deleting }] = useDeleteCategoryMutation();

  const categories = data?.data?.categories || [];

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const openCreate = () => {
    setEditCategory(null);
    reset({ name: '', description: '' });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditCategory(cat);
    reset({ name: cat.name, description: cat.description || '' });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editCategory) {
        await updateCategory({ id: editCategory._id, formData: data }).unwrap();
        toast.success('Category updated');
      } else {
        await createCategory(data).unwrap();
        toast.success('Category created');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteCategory(deleteId).unwrap();
      toast.success('Category deleted');
      setDeleteId(null);
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  if (isLoading) return <Loader />;

  return (
    <>
      <Helmet><title>Manage Categories | Admin</title></Helmet>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-secondary-900">Categories</h1>
        <Button onClick={openCreate}><HiOutlinePlus className="h-5 w-5" /> Add Category</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div key={cat._id} className="card p-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-secondary-900">{cat.name}</h3>
                <p className="text-sm text-secondary-500 mt-1">{cat.description || 'No description'}</p>
                <Badge variant={cat.isActive ? 'success' : 'default'} className="mt-2">
                  {cat.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(cat)} className="p-1.5 text-secondary-400 hover:text-primary-600">
                  <HiOutlinePencil className="h-4 w-4" />
                </button>
                <button onClick={() => setDeleteId(cat._id)} className="p-1.5 text-secondary-400 hover:text-danger-600">
                  <HiOutlineTrash className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editCategory ? 'Edit Category' : 'New Category'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Name" error={errors.name?.message} {...register('name', { required: 'Required' })} />
          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none" rows={3} {...register('description')} />
          </div>
          <Button type="submit" isLoading={creating || updating} className="w-full">
            {editCategory ? 'Update' : 'Create'} Category
          </Button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Category"
        message="Are you sure?"
        confirmText="Delete"
        isLoading={deleting}
      />
    </>
  );
};

export default ManageCategories;
