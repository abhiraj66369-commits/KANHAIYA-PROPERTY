import { useQuery } from "@tanstack/react-query";
import { ActivityLogItem } from "../cards/ActivityLogItem";
import type { LogEntry } from "../../../services/api/adminApi";

interface ActivityLogFeedProps {
  queryKey: string;
  fetcher: () => Promise<LogEntry[]>;
}

function formatTimestamp(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function ActivityLogFeed({ queryKey, fetcher }: ActivityLogFeedProps) {
  const { data, isLoading } = useQuery({ queryKey: [queryKey], queryFn: fetcher });

  if (isLoading) return <p className="py-10 text-center text-sm text-ink-600">Loading…</p>;
  if (!data || data.length === 0) return <p className="py-10 text-center text-sm text-ink-600">No activity yet.</p>;

  return (
    <ul className="space-y-3">
      {data.map((entry) => (
        <ActivityLogItem
          key={entry.id}
          title={entry.title}
          timestamp={formatTimestamp(entry.timestamp)}
          ipAddress={entry.ipAddress ?? undefined}
          requestId={`#${entry.requestId}`}
          severity={entry.severity}
        />
      ))}
    </ul>
  );
}
