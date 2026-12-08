import { AdminTopbar } from "../../components/layout/AdminTopbar";
import { ActivityLogFeed } from "../../components/common/cards/ActivityLogFeed";
import { adminApi } from "../../services/api/adminApi";

export function LandRecordsAdminPage() {
  return (
    <div>
      <AdminTopbar title="Land Records" />
      <div className="p-8">
        <div className="card p-6">
          <h2 className="mb-4 font-semibold text-ink-900">Land Records Management</h2>
          <ActivityLogFeed queryKey="admin-land-record-logs" fetcher={adminApi.landRecordLogs} />
        </div>
      </div>
    </div>
  );
}
