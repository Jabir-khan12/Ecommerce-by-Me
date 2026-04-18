import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { HiOutlineUser, HiOutlineMail, HiOutlinePhone, HiOutlineCamera } from 'react-icons/hi';
import { useGetProfileQuery, useUpdateProfileMutation, useChangePasswordMutation } from '../features/users/userApi';
import { updateUser } from '../features/auth/authSlice';
import { useAuth } from '../hooks/useAuth';
import { Button, Input, Loader } from '../components/common';

const ProfilePage = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState('profile');
  const { data, isLoading } = useGetProfileQuery();
  const [updateProfile, { isLoading: updating }] = useUpdateProfileMutation();
  const [changePassword, { isLoading: changingPw }] = useChangePasswordMutation();

  const profile = data?.data?.user || user;

  const { register: registerProfile, handleSubmit: handleProfileSubmit, formState: { errors: profileErrors } } = useForm({
    values: { name: profile?.name || '', email: profile?.email || '', phone: profile?.phone || '' },
  });

  const { register: registerPw, handleSubmit: handlePwSubmit, reset: resetPw, formState: { errors: pwErrors }, watch } = useForm();
  const newPassword = watch('newPassword');

  const handleProfileUpdate = async (data) => {
    try {
      const res = await updateProfile(data).unwrap();
      dispatch(updateUser(res.data.user));
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err?.data?.message || 'Update failed');
    }
  };

  const handlePasswordChange = async (data) => {
    try {
      await changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      }).unwrap();
      toast.success('Password changed!');
      resetPw();
    } catch (err) {
      toast.error(err?.data?.message || 'Password change failed');
    }
  };

  if (isLoading) return <Loader />;

  return (
    <>
      <Helmet><title>My Profile | ShopHub</title></Helmet>
      <div className="page-container">
        <h1 className="text-2xl font-bold text-secondary-900 mb-8">My Profile</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="card p-6 h-fit">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="relative mb-3">
                {profile?.avatar ? (
                  <img src={profile.avatar} alt={profile.name} className="w-20 h-20 rounded-full object-cover" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center">
                    <HiOutlineUser className="h-8 w-8 text-primary-600" />
                  </div>
                )}
              </div>
              <h2 className="font-semibold text-secondary-900">{profile?.name}</h2>
              <p className="text-sm text-secondary-500">{profile?.email}</p>
            </div>
            <nav className="space-y-1">
              {[
                { id: 'profile', label: 'Edit Profile' },
                { id: 'password', label: 'Change Password' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id ? 'bg-primary-50 text-primary-700' : 'text-secondary-600 hover:bg-secondary-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Content */}
          <div className="lg:col-span-3 card p-6">
            {activeTab === 'profile' && (
              <>
                <h2 className="text-lg font-semibold text-secondary-900 mb-6">Edit Profile</h2>
                <form onSubmit={handleProfileSubmit(handleProfileUpdate)} className="space-y-4 max-w-lg">
                  <Input label="Full Name" error={profileErrors.name?.message}
                    {...registerProfile('name', { required: 'Name is required' })} />
                  <Input label="Email" type="email" disabled error={profileErrors.email?.message}
                    {...registerProfile('email')} />
                  <Input label="Phone" type="tel" error={profileErrors.phone?.message}
                    {...registerProfile('phone')} />
                  <Button type="submit" isLoading={updating}>Save Changes</Button>
                </form>
              </>
            )}

            {activeTab === 'password' && (
              <>
                <h2 className="text-lg font-semibold text-secondary-900 mb-6">Change Password</h2>
                <form onSubmit={handlePwSubmit(handlePasswordChange)} className="space-y-4 max-w-lg">
                  <Input label="Current Password" type="password" error={pwErrors.currentPassword?.message}
                    {...registerPw('currentPassword', { required: 'Required' })} />
                  <Input label="New Password" type="password" error={pwErrors.newPassword?.message}
                    {...registerPw('newPassword', {
                      required: 'Required',
                      minLength: { value: 8, message: 'At least 8 characters' },
                    })} />
                  <Input label="Confirm New Password" type="password" error={pwErrors.confirmNewPassword?.message}
                    {...registerPw('confirmNewPassword', {
                      required: 'Required',
                      validate: (v) => v === newPassword || 'Passwords do not match',
                    })} />
                  <Button type="submit" isLoading={changingPw}>Change Password</Button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfilePage;
