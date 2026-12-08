import { AdminTopbar } from "../../components/layout/AdminTopbar";
import { ActivityLogFeed } from "../../components/common/cards/ActivityLogFeed";
import { adminApi } from "../../services/api/adminApi";

export function AuditLogsPage() {
  return (
    <div>
      <AdminTopbar title="Audit Logs" />
      <div className="p-8">
        <div className="card p-6">
          <h2 className="mb-4 font-semibold text-ink-900">Audit Logs</h2>
          <ActivityLogFeed queryKey="admin-audit-logs" fetcher={adminApi.auditLogs} />
        </div>
      </div>
    </div>
  );
}
