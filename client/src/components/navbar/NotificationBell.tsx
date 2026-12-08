import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { notificationApi } from "../../services/api/aiApi";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ["notifications"], queryFn: notificationApi.list, refetchInterval: 30_000 });

  async function handleMarkAllRead() {
    await notificationApi.markAllRead();
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }

  return (
    <div className="relative" onMouseLeave={() => setOpen(false)}>
      <button
        aria-label="Notifications"
        onClick={() => setOpen((v) => !v)}
        className="relative text-ink-600 hover:text-primary-600"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {Boolean(data?.unreadCount) && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-danger-600 text-[10px] font-semibold text-white">
            {data!.unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 w-80 rounded-xl border border-border-200 bg-surface-0 py-2 shadow-card-hover">
          <div className="flex items-center justify-between border-b border-border-200 px-4 py-3">
            <p className="font-semibold text-ink-900">Notifications</p>
            <button onClick={handleMarkAllRead} className="text-xs font-medium text-primary-600 hover:underline">
              Mark all read
            </button>
          </div>
          {(!data || data.notifications.length === 0) && (
            <p className="px-4 py-6 text-center text-sm text-ink-600">You're all caught up.</p>
          )}
          <div className="max-h-80 overflow-y-auto">
            {data?.notifications.map((n) => (
              <div key={n.id} className={`px-4 py-3 ${!n.readAt ? "bg-primary-50/50" : ""}`}>
                <p className="text-sm font-medium text-ink-900">{n.title}</p>
                <p className="text-sm text-ink-600">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
