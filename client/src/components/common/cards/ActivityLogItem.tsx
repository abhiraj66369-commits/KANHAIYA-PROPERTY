import { clsx } from "clsx";

export type ActivityLogSeverity = "info" | "create" | "update" | "critical";

export interface ActivityLogItemProps {
  title: string;
  timestamp: string; // pre-formatted, e.g. "12/7/2026, 12:18:54 pm"
  ipAddress?: string;
  requestId: string;
  severity?: ActivityLogSeverity;
}

const DOT_COLOR: Record<ActivityLogSeverity, string> = {
  info: "bg-success-600", // logins, views — matches green dots in screenshots
  create: "bg-primary-600", // submissions — blue dots
  update: "bg-warning-600", // verifications/updates — amber dots
  critical: "bg-danger-600", // status changes to approved/rejected — red dots
};

/**
 * One row = one audit-trail event. This exact component backs three
 * separate admin pages (Audit Logs, AI Chat Logs, Land Records Management) —
 * only the data feed and page heading differ. Never fork this into
 * three separate list components.
 */
export function ActivityLogItem({
  title,
  timestamp,
  ipAddress,
  requestId,
  severity = "info",
}: ActivityLogItemProps) {
  return (
    <li className="flex items-center justify-between rounded-xl bg-surface-50 px-6 py-4">
      <div className="flex items-start gap-3">
        <span
          className={clsx("mt-1.5 h-2 w-2 shrink-0 rounded-full", DOT_COLOR[severity])}
          aria-hidden="true"
        />
        <div>
          <p className="font-medium text-ink-900">{title}</p>
          <p className="text-sm text-ink-600">
            {timestamp}
            {ipAddress ? ` • IP: ${ipAddress}` : null}
          </p>
        </div>
      </div>
      <span className="font-mono text-sm text-ink-600 tabular-nums">{requestId}</span>
    </li>
  );
}
