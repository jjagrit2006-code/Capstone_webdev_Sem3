import { Bell, Check, CheckCheck } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { useNotifications } from '../hooks/useNotifications';
import { useToast } from '../hooks/useToast';
import { extractErrorMessage } from '../services/api';

export function NotificationsPage() {
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } =
    useNotifications();
  const { showToast } = useToast();

  const handleMarkRead = async (id) => {
    try {
      await markAsRead(id);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not mark notification as read.'), 'error');
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllAsRead();
      showToast('All notifications marked as read.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to mark notifications.'), 'error');
    }
  };

  return (
    <DashboardLayout
      title="Notifications"
      subtitle="Stay updated on application status changes and platform activity."
      actions={
        unreadCount > 0 ? (
          <button
            type="button"
            onClick={handleMarkAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <CheckCheck className="h-4 w-4 text-blue-600" />
            Mark all as read
          </button>
        ) : null
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="Updates about your job applications and company reviews will appear here."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => {
            const isUnread = !item.readAt;
            return (
              <div
                key={item._id}
                className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${
                  isUnread
                    ? 'border-blue-200 bg-blue-50/70'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    {isUnread ? (
                      <span className="h-2 w-2 rounded-full bg-blue-600" />
                    ) : null}
                    <p className="text-sm font-medium text-slate-900">{item.message}</p>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>

                {isUnread ? (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(item._id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Mark read
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">Read</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
