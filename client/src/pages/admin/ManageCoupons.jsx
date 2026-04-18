import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { useGetCouponsQuery, useCreateCouponMutation, useUpdateCouponMutation, useDeleteCouponMutation } from '../../features/coupons/couponApi';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { Loader, Button, Input, Modal, Badge, ConfirmDialog } from '../../components/common';

const ManageCoupons = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editCoupon, setEditCoupon] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const { data, isLoading } = useGetCouponsQuery();
  const [createCoupon, { isLoading: creating }] = useCreateCouponMutation();
  const [updateCoupon, { isLoading: updating }] = useUpdateCouponMutation();
  const [deleteCoupon, { isLoading: deleting }] = useDeleteCouponMutation();

  const coupons = data?.data?.coupons || [];

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const openCreate = () => {
    setEditCoupon(null);
    reset({ code: '', type: 'percentage', value: '', minPurchase: '', maxDiscount: '', usageLimit: '', validFrom: '', validUntil: '' });
    setModalOpen(true);
  };

  const openEdit = (coupon) => {
    setEditCoupon(coupon);
    reset({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minPurchase: coupon.minPurchase || '',
      maxDiscount: coupon.maxDiscount || '',
      usageLimit: coupon.usageLimit || '',
      validFrom: coupon.validFrom?.slice(0, 10) || '',
      validUntil: coupon.validUntil?.slice(0, 10) || '',
    });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, value: Number(data.value) };
      if (data.minPurchase) payload.minPurchase = Number(data.minPurchase);
      if (data.maxDiscount) payload.maxDiscount = Number(data.maxDiscount);
      if (data.usageLimit) payload.usageLimit = Number(data.usageLimit);

      if (editCoupon) {
        await updateCoupon({ id: editCoupon._id, ...payload }).unwrap();
        toast.success('Coupon updated');
      } else {
        await createCoupon(payload).unwrap();
        toast.success('Coupon created');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteCoupon(deleteId).unwrap();
      toast.success('Coupon deleted');
      setDeleteId(null);
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  if (isLoading) return <Loader />;

  return (
    <>
      <Helmet><title>Manage Coupons | Admin</title></Helmet>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-secondary-900">Coupons</h1>
        <Button onClick={openCreate}><HiOutlinePlus className="h-5 w-5" /> Add Coupon</Button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary-50">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Code</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Type</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Value</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Usage</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Valid Until</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Status</th>
                <th className="text-right py-3 px-4 font-medium text-secondary-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon._id} className="border-b border-secondary-100 hover:bg-secondary-50">
                  <td className="py-3 px-4 font-mono font-bold">{coupon.code}</td>
                  <td className="py-3 px-4 capitalize">{coupon.type}</td>
                  <td className="py-3 px-4">{coupon.type === 'percentage' ? `${coupon.value}%` : formatCurrency(coupon.value)}</td>
                  <td className="py-3 px-4">{coupon.usedCount}/{coupon.usageLimit || '∞'}</td>
                  <td className="py-3 px-4 text-secondary-500">{coupon.validUntil ? formatDate(coupon.validUntil) : 'No expiry'}</td>
                  <td className="py-3 px-4">
                    <Badge variant={coupon.isActive ? 'success' : 'default'}>{coupon.isActive ? 'Active' : 'Inactive'}</Badge>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => openEdit(coupon)} className="p-2 text-secondary-500 hover:text-primary-600"><HiOutlinePencil className="h-4 w-4" /></button>
                    <button onClick={() => setDeleteId(coupon._id)} className="p-2 text-secondary-500 hover:text-danger-600"><HiOutlineTrash className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editCoupon ? 'Edit Coupon' : 'New Coupon'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Code" placeholder="SUMMER20" error={errors.code?.message}
            {...register('code', { required: 'Required' })} />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Type</label>
              <select className="input" {...register('type')}>
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed Amount</option>
              </select>
            </div>
            <Input label="Value" type="number" error={errors.value?.message}
              {...register('value', { required: 'Required', min: { value: 1, message: 'Min 1' } })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Min Purchase" type="number" {...register('minPurchase')} />
            <Input label="Max Discount" type="number" {...register('maxDiscount')} />
          </div>
          <Input label="Usage Limit" type="number" {...register('usageLimit')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Valid From" type="date" {...register('validFrom')} />
            <Input label="Valid Until" type="date" {...register('validUntil')} />
          </div>
          <Button type="submit" isLoading={creating || updating} className="w-full">
            {editCoupon ? 'Update' : 'Create'} Coupon
          </Button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Coupon"
        message="Are you sure?"
        confirmText="Delete"
        isLoading={deleting}
      />
    </>
  );
};

export default ManageCoupons;
