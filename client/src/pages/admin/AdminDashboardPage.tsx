import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Clock, TrendingUp, Users } from "lucide-react";
import { adminApi } from "../../services/api/adminApi";
import { AdminTopbar } from "../../components/layout/AdminTopbar";
import { StatusBadge } from "../../components/common/cards/StatusBadge";

export function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin", "dashboard"], queryFn: adminApi.dashboard });

  async function handleApprove(id: string) {
    await adminApi.approveApplication(id);
    queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  }

  async function handleReject(id: string) {
    const reason = window.prompt("Reason for rejection:");
    if (!reason) return;
    await adminApi.rejectApplication(id, reason);
    queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  }

  return (
    <div>
      <AdminTopbar title="Dashboard" />
      <div className="p-8">
        <div className="mb-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Kpi icon={Building2} label="Total Registrations" value={data?.totalRegistrations} color="bg-primary-50 text-primary-600" />
          <Kpi icon={Clock} label="Pending Approvals" value={data?.pendingApprovals} color="bg-warning-50 text-warning-600" />
          <Kpi icon={Users} label="Total Users" value={data?.totalUsers} color="bg-success-50 text-success-600" />
          <Kpi
            icon={TrendingUp}
            label="Revenue (This Month)"
            value={data ? `₹${Number(data.revenueThisMonth).toLocaleString("en-IN")}` : undefined}
            color="bg-purple-50 text-purple-600"
          />
        </div>

        <div className="card p-6">
          <h2 className="mb-4 font-semibold text-ink-900">Recent Property Applications</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border-200 text-xs font-semibold uppercase tracking-wide text-ink-600">
                  <th className="py-3 pr-6">Property ID</th>
                  <th className="py-3 pr-6">District</th>
                  <th className="py-3 pr-6">Type</th>
                  <th className="py-3 pr-6">Amount</th>
                  <th className="py-3 pr-6">Status</th>
                  <th className="py-3 pr-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-200">
                {data?.recentApplications.map((app) => (
                  <tr key={app.id} className="hover:bg-surface-50">
                    <td className="py-3.5 pr-6 font-medium text-primary-600">{app.property.propertyCode}</td>
                    <td className="py-3.5 pr-6">{app.property.district}</td>
                    <td className="py-3.5 pr-6 capitalize">{app.property.propertyType.toLowerCase()}</td>
                    <td className="py-3.5 pr-6">₹{Number(app.property.propertyValue).toLocaleString("en-IN")}</td>
                    <td className="py-3.5 pr-6"><StatusBadge status={app.status} /></td>
                    <td className="py-3.5 pr-6">
                      {["SUBMITTED", "UNDER_REVIEW", "DOCUMENT_VERIFICATION"].includes(app.status) && (
                        <div className="flex gap-2">
                          <button onClick={() => handleApprove(app.id)} className="rounded-md bg-success-600 px-3 py-1 text-xs font-semibold text-white hover:bg-success-600/90">
                            Approve
                          </button>
                          <button onClick={() => handleReject(app.id)} className="rounded-md bg-danger-600 px-3 py-1 text-xs font-semibold text-white hover:bg-danger-600/90">
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: typeof Building2;
  label: string;
  value: string | number | undefined;
  color: string;
}) {
  return (
    <div className="card p-5">
      <span className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${color}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="text-2xl font-bold text-ink-900">{value ?? "—"}</p>
      <p className="text-sm text-ink-600">{label}</p>
    </div>
  );
}
