
import { useEffect, useState } from "react";
import { Bell, CheckCheck, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "./notificationService";

const NotificationBell = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const data = await getNotifications();

      setNotifications((data.notifications || []).slice(0, 5));
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      console.error("Notification fetch error:", error);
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
          item._id === id ? { ...item, isRead: true } : item
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (error) {
      console.error("Mark notification read error:", error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Mark all notifications read error:", error);
    }
  };

  const handleViewAll = () => {
    setOpen(false);
    navigate("/notifications");
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          const nextOpen = !open;
          setOpen(nextOpen);

          if (nextOpen) {
            fetchNotifications();
          }
        }}
        className="relative rounded-lg p-2 text-gray-600 transition hover:bg-gray-100"
        aria-label="Open notifications"
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />

          <div className="absolute right-0 z-50 mt-3 w-[340px] max-w-[90vw] overflow-hidden rounded-xl border bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-4">
              <div>
                <h3 className="font-semibold text-gray-900">
                  Notifications
                </h3>
                <p className="text-xs text-gray-500">
                  {unreadCount} unread messages
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            {unreadCount > 0 && (
              <div className="border-b px-4 py-2 text-right">
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                >
                  <CheckCheck size={14} />
                  Mark all as read
                </button>
              </div>
            )}

            <div className="max-h-80 overflow-y-auto">
              {loading ? (
                <p className="p-6 text-center text-sm text-gray-500">
                  Loading notifications...
                </p>
              ) : notifications.length === 0 ? (
                <p className="p-6 text-center text-sm text-gray-500">
                  No notifications yet.
                </p>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item._id}
                    className={`border-b p-4 last:border-b-0 ${
                      item.isRead ? "bg-white" : "bg-blue-50/60"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-800">
                          {item.title}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-gray-600">
                          {item.message}
                        </p>

                        <p className="mt-2 text-[11px] text-gray-400">
                          {new Date(item.createdAt).toLocaleString("en-IN")}
                        </p>
                      </div>

                      {!item.isRead && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(item._id)}
                          title="Mark as read"
                          className="shrink-0 rounded p-1 text-blue-600 hover:bg-blue-100"
                        >
                          <CheckCheck size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={handleViewAll}
              className="w-full bg-gray-50 p-3 text-center text-sm font-semibold text-blue-600 hover:bg-gray-100"
            >
              View all notifications
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;
