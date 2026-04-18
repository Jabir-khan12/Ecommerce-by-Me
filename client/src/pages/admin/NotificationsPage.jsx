import { Helmet } from 'react-helmet-async';
import { HiOutlineBell, HiOutlineCheck, HiOutlineCheckCircle } from 'react-icons/hi';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} from '../../features/admin/adminApi';
import { Loader, Button, EmptyState } from '../../components/common';

dayjs.extend(relativeTime);

const NotificationsPage = () => {
  const { data, isLoading } = useGetNotificationsQuery();
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead, { isLoading: markingAll }] = useMarkAllNotificationsReadMutation();

  const notifications = data?.data?.notifications || [];

  const handleMarkRead = async (id) => {
    try {
      await markRead(id).unwrap();
    } catch (err) {
      toast.error('Failed');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllRead().unwrap();
      toast.success('All marked as read');
    } catch (err) {
      toast.error('Failed');
    }
  };

  if (isLoading) return <Loader />;

  return (
    <>
      <Helmet><title>Notifications | Admin</title></Helmet>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-secondary-900">Notifications</h1>
        {notifications.some((n) => !n.isRead) && (
          <Button variant="secondary" onClick={handleMarkAllRead} isLoading={markingAll}>
            <HiOutlineCheckCircle className="h-4 w-4" /> Mark All Read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon={HiOutlineBell} title="No Notifications" message="You're all caught up!" />
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
            <div
              key={notification._id}
              className={`card p-4 flex items-start gap-3 transition-colors ${
                !notification.isRead ? 'bg-primary-50/50 border-primary-200' : ''
              }`}
            >
              <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${!notification.isRead ? 'bg-primary-500' : 'bg-secondary-300'}`} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-secondary-900">{notification.title}</p>
                <p className="text-sm text-secondary-600 mt-0.5">{notification.message}</p>
                <p className="text-xs text-secondary-400 mt-1">{dayjs(notification.createdAt).fromNow()}</p>
              </div>
              {!notification.isRead && (
                <button
                  onClick={() => handleMarkRead(notification._id)}
                  className="p-1.5 text-secondary-400 hover:text-primary-600 flex-shrink-0"
                  title="Mark as read"
                >
                  <HiOutlineCheck className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default NotificationsPage;
