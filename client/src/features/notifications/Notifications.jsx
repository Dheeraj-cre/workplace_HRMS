
import { useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  CalendarDays,
  Wallet,
  ClipboardCheck,
  Megaphone,
  Clock,
  RefreshCw,
} from "lucide-react";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "./notificationService";

const getNotificationIcon = (type) => {
  const icons = {
    LEAVE: CalendarDays,
    ATTENDANCE: Clock,
    PAYROLL: Wallet,
    PERFORMANCE: ClipboardCheck,
    ANNOUNCEMENT: Megaphone,
  };

  return icons[type] || Bell;
};

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getNotifications();

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationAsRead(id);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (err) {
      alert(err.response?.data?.message || "Could not mark as read.");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
    } catch (err) {
      alert(err.response?.data?.message || "Could not update notifications.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id);

      const deleted = notifications.find((item) => item._id === id);

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (deleted && !deleted.isRead) {
        setUnreadCount((count) => Math.max(0, count - 1));
      }
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete notification.");
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Stay updated with your HR activities.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
            {unreadCount} unread
          </span>

          <button
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
            className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCheck size={17} />
            Mark all read
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            onClick={fetchNotifications}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl bg-white p-12 text-gray-500">
          <RefreshCw className="animate-spin" size={20} />
          Loading notifications...
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-white p-12 text-center">
          <Bell className="mx-auto mb-3 text-gray-400" size={36} />
          <h3 className="font-semibold text-gray-800">
            No notifications yet
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            New updates will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-white">
          {notifications.map((item) => {
            const Icon = getNotificationIcon(item.type);

            return (
              <div
                key={item._id}
                className={`flex flex-col gap-4 border-b p-5 last:border-b-0 sm:flex-row sm:items-start ${
                  item.isRead ? "bg-white" : "bg-blue-50/50"
                }`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-700">
                  <Icon size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-gray-900">
                      {item.title}
                    </h3>

                    {!item.isRead && (
                      <span className="h-2 w-2 rounded-full bg-blue-600" />
                    )}
                  </div>

                  <p className="mt-1 text-sm leading-6 text-gray-600">
                    {item.message}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    {formatDate(item.createdAt)}
                  </p>

                  {item.link && (
                    <a
                      href={item.link}
                      className="mt-2 inline-block text-sm font-medium text-blue-600 hover:underline"
                    >
                      View details
                    </a>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {!item.isRead && (
                    <button
                      onClick={() => handleMarkRead(item._id)}
                      title="Mark as read"
                      className="rounded-lg p-2 text-gray-500 hover:bg-green-50 hover:text-green-600"
                    >
                      <CheckCheck size={18} />
                    </button>
                  )}

                  <button
                    onClick={() => handleDelete(item._id)}
                    title="Delete notification"
                    className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Notifications;
