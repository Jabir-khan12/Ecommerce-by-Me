import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { useGetAllUsersQuery, useUpdateUserRoleMutation, useToggleUserActiveMutation } from '../../features/admin/adminApi';
import { formatDate } from '../../utils/helpers';
import { Loader, Pagination, Badge, ConfirmDialog } from '../../components/common';
import { ADMIN_ITEMS_PER_PAGE } from '../../utils/constants';

const ManageUsers = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [toggleUserId, setToggleUserId] = useState(null);

  const { data, isLoading } = useGetAllUsersQuery({ page, limit: ADMIN_ITEMS_PER_PAGE, search });
  const [updateRole] = useUpdateUserRoleMutation();
  const [toggleActive, { isLoading: toggling }] = useToggleUserActiveMutation();

  const users = data?.data?.users || [];
  const pagination = data?.data?.pagination || {};

  const handleRoleChange = async (userId, role) => {
    try {
      await updateRole({ id: userId, role }).unwrap();
      toast.success('Role updated');
    } catch (err) {
      toast.error('Failed to update role');
    }
  };

  const handleToggle = async () => {
    try {
      await toggleActive(toggleUserId).unwrap();
      toast.success('User status updated');
      setToggleUserId(null);
    } catch (err) {
      toast.error('Failed to update');
    }
  };

  if (isLoading) return <Loader />;

  return (
    <>
      <Helmet><title>Manage Users | Admin</title></Helmet>
      <h1 className="text-2xl font-bold text-secondary-900 mb-6">Users</h1>

      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search users..."
          className="input max-w-sm"
        />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary-50">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">User</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Email</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Role</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Joined</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-500">Status</th>
                <th className="text-right py-3 px-4 font-medium text-secondary-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-b border-secondary-100 hover:bg-secondary-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-600">
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-secondary-600">{user.email}</td>
                  <td className="py-3 px-4">
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user._id, e.target.value)}
                      className="text-xs font-medium bg-secondary-100 rounded-lg px-2 py-1 border-0"
                    >
                      <option value="customer">Customer</option>
                      <option value="seller">Seller</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-secondary-500">{formatDate(user.createdAt)}</td>
                  <td className="py-3 px-4">
                    <Badge variant={user.isActive ? 'success' : 'danger'}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => setToggleUserId(user._id)}
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                      {user.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination currentPage={page} totalPages={pagination.totalPages || 1} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={!!toggleUserId}
        onClose={() => setToggleUserId(null)}
        onConfirm={handleToggle}
        title="Toggle User Status"
        message="Are you sure you want to change this user's status?"
        confirmText="Confirm"
        isLoading={toggling}
      />
    </>
  );
};

export default ManageUsers;
