import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck2,
  MessageSquare,
  TrendingUp,
  Users,
} from "lucide-react";
import { adminApi } from "../../services/api/adminApi";
import { AdminTopbar } from "../../components/layout/AdminTopbar";
import { StatusBadge } from "../../components/common/cards/StatusBadge";

const PIE_COLORS = ["#16a34a", "#f59e0b", "#64748b"];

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

  const barData = (data?.statusCounts ?? []).map((s) => ({
    name: s.status.replace(/_/g, " "),
    count: s.count,
  }));

  const verifiedDocs = data?.verifiedDocuments ?? 0;
  const pendingDocs = data?.pendingDocuments ?? 0;
  const otherDocs = Math.max(0, (data?.totalDocuments ?? 0) - verifiedDocs - pendingDocs);
  const docPieData = [
    { name: "Verified", value: verifiedDocs },
    { name: "Pending", value: pendingDocs },
    { name: "Rejected/Other", value: otherDocs },
  ].filter((d) => d.value > 0);

  return (
    <div className="min-h-screen bg-slate-50/70">
      <AdminTopbar title="Admin Dashboard" />
      <div className="space-y-6 p-6 lg:p-8">
        {/* KPI Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <Kpi
            icon={Building2}
            label="Total Properties"
            value={data?.totalRegistrations}
            color="bg-blue-600 text-white"
            bg="bg-blue-50/70 border-blue-100"
          />
          <Kpi
            icon={Clock}
            label="Pending Approvals"
            value={data?.pendingApprovals}
            color="bg-amber-500 text-white"
            bg="bg-amber-50/70 border-amber-100"
          />
          <Kpi
            icon={ClipboardList}
            label="Service Enquiries"
            value={
              data?.totalEnquiries !== undefined
                ? `${data.newEnquiries ?? 0} new / ${data.totalEnquiries}`
                : undefined
            }
            color="bg-rose-600 text-white"
            bg="bg-rose-50/70 border-rose-100"
          />
          <Kpi
            icon={FileCheck2}
            label="Pending Images"
            value={data?.pendingDocuments}
            color="bg-indigo-600 text-white"
            bg="bg-indigo-50/70 border-indigo-100"
          />
          <Kpi
            icon={Users}
            label="Total Users"
            value={data?.totalUsers}
            color="bg-emerald-600 text-white"
            bg="bg-emerald-50/70 border-emerald-100"
          />
          <Kpi
            icon={TrendingUp}
            label="Revenue"
            value={data ? `₹${Number(data.revenueThisMonth).toLocaleString("en-IN")}` : undefined}
            color="bg-purple-600 text-white"
            bg="bg-purple-50/70 border-purple-100"
          />
        </div>

        {/* Live Client Service Enquiries Queue (Connected to Home + Client Dashboard) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-primary-600" />
                Recent Client Service Enquiries (Home + Dashboard)
              </h2>
              <p className="text-xs text-slate-500">
                Real-time requests across Buying, Selling, Construction, Amin Survey, Documentation &amp; Districts
              </p>
            </div>
            <Link
              to="/admin/enquiries"
              className="rounded-xl bg-primary-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-700"
            >
              Manage All Enquiries &amp; Services ({data?.activeServicesCount ?? 14}) →
            </Link>
          </div>
          {!data?.recentEnquiries || data.recentEnquiries.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No client service enquiries yet.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {data.recentEnquiries.map((eq) => (
                <div key={eq.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900 truncate">{eq.fullName}</span>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                      {eq.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600">
                    {eq.serviceCategory || eq.enquiryType} · <strong>{eq.district}</strong>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2">{eq.requirementText}</p>
                  <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{eq.mobile}</span>
                    <Link to="/admin/enquiries" className="font-semibold text-primary-600 hover:underline">
                      Reply / Update →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900">Applications by Status</h2>
                <p className="text-xs text-slate-500">Live distribution across verification stages</p>
              </div>
              <Link
                to="/admin/properties"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline"
              >
                Review Queue <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="h-64 w-full">
              {barData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  No application chart data yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 8, right: 16, left: -16, bottom: 8 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#475569" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#475569" }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #e2e8f0",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" fill="#2563eb" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900">Document Images</h2>
                <p className="text-xs text-slate-500">Cloudinary verification ratio</p>
              </div>
              <Link
                to="/admin/documents"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline"
              >
                Verify <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="h-52 w-full">
              {docPieData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  No documents uploaded yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={docPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={4}
                    >
                      {docPieData.map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="mt-2 flex justify-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Verified ({verifiedDocs})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Pending ({pendingDocs})
              </span>
            </div>
          </div>
        </div>

        {/* Recent Applications */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">Recent Property Applications</h2>
              <p className="text-xs text-slate-500">Inspect full user data &amp; Cloudinary images in Property Management</p>
            </div>
            <Link
              to="/admin/properties"
              className="rounded-xl bg-primary-50 px-3.5 py-2 text-xs font-semibold text-primary-700 hover:bg-primary-100"
            >
              Open Full Review Panel →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="py-3 pr-5">Application</th>
                  <th className="py-3 pr-5">Applicant</th>
                  <th className="py-3 pr-5">District</th>
                  <th className="py-3 pr-5">Images</th>
                  <th className="py-3 pr-5">Amount</th>
                  <th className="py-3 pr-5">Status</th>
                  <th className="py-3 pr-5">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data?.recentApplications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 pr-5">
                      <p className="font-bold text-primary-700">{app.applicationCode}</p>
                      <p className="text-xs text-slate-500">{app.property.propertyCode}</p>
                    </td>
                    <td className="py-3.5 pr-5">
                      <p className="font-medium text-slate-900">{app.applicant?.fullName ?? "—"}</p>
                      <p className="text-xs text-slate-500">{app.applicant?.email ?? ""}</p>
                    </td>
                    <td className="py-3.5 pr-5 text-slate-700">{app.property.district}</td>
                    <td className="py-3.5 pr-5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        <CheckCircle2 className="h-3 w-3 text-primary-600" />
                        {app.property.documents?.length ?? 0}
                      </span>
                    </td>
                    <td className="py-3.5 pr-5 font-medium text-slate-900">
                      ₹{Number(app.property.propertyValue).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 pr-5">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="py-3.5 pr-5">
                      {["SUBMITTED", "UNDER_REVIEW", "DOCUMENT_VERIFICATION"].includes(app.status) ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApprove(app.id)}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(app.id)}
                            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <Link to="/admin/properties" className="text-xs font-semibold text-primary-600 hover:underline">
                          View
                        </Link>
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
  bg,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number | undefined;
  color: string;
  bg: string;
}) {
  return (
    <motion.div whileHover={{ y: -2 }} className={`rounded-2xl border p-5 shadow-sm ${bg}`}>
      <span className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl shadow-sm ${color}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="text-2xl font-extrabold text-slate-900">{value ?? "—"}</p>
      <p className="text-xs font-semibold text-slate-600">{label}</p>
    </motion.div>
  );
}
