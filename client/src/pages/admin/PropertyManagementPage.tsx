import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { adminApi, type AdminPropertyRow } from "../../services/api/adminApi";
import { AdminTopbar } from "../../components/layout/AdminTopbar";
import { DataTable, type DataTableColumn } from "../../components/common/tables/DataTable";
import { StatusBadge } from "../../components/common/cards/StatusBadge";

const FILTERS = [
  { label: "All", value: undefined },
  { label: "Pending", value: "SUBMITTED" },
  { label: "Approved", value: "APPROVED" },
  { label: "Under Review", value: "UNDER_REVIEW" },
  { label: "Rejected", value: "REJECTED" },
];

export function PropertyManagementPage() {
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["admin", "properties", status, search],
    queryFn: () => adminApi.listProperties({ status, search: search || undefined }),
  });

  async function handleApprove(id: string) {
    await adminApi.approveApplication(id);
    queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
  }

  async function handleReject(id: string) {
    const reason = window.prompt("Reason for rejection:");
    if (!reason) return;
    await adminApi.rejectApplication(id, reason);
    queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
  }

  const columns: DataTableColumn<AdminPropertyRow>[] = [
    { key: "id", header: "Property ID", render: (r) => <span className="font-medium text-primary-600">{r.property.propertyCode}</span> },
    { key: "owner", header: "Owner", render: (r) => r.applicant.fullName },
    { key: "district", header: "District", render: (r) => r.property.district },
    { key: "type", header: "Type", render: (r) => <span className="capitalize">{r.property.propertyType.toLowerCase()}</span> },
    { key: "area", header: "Area (sq.ft)", render: (r) => Number(r.property.areaSqFt).toLocaleString("en-IN") },
    { key: "amount", header: "Amount", render: (r) => `₹${Number(r.property.propertyValue).toLocaleString("en-IN")}` },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    {
      key: "actions",
      header: "Actions",
      render: (r) =>
        ["SUBMITTED", "UNDER_REVIEW", "DOCUMENT_VERIFICATION"].includes(r.status) ? (
          <div className="flex gap-2">
            <button onClick={() => handleApprove(r.id)} className="rounded-md bg-success-600 px-3 py-1 text-xs font-semibold text-white hover:bg-success-600/90">Approve</button>
            <button onClick={() => handleReject(r.id)} className="rounded-md bg-danger-600 px-3 py-1 text-xs font-semibold text-white hover:bg-danger-600/90">Reject</button>
          </div>
        ) : null,
    },
  ];

  return (
    <div>
      <AdminTopbar title="Property Management" />
      <div className="p-8">
        <div className="card p-6">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600" aria-hidden="true" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search properties..."
                className="w-full rounded-lg border border-border-200 py-2.5 pl-9 pr-3 text-sm focus-visible:border-primary-600"
              />
            </div>
            {FILTERS.map((f) => (
              <button
                key={f.label}
                onClick={() => setStatus(f.value)}
                className={`rounded-lg px-4 py-2 text-sm font-medium ${
                  status === f.value ? "bg-primary-600 text-white" : "border border-border-200 text-ink-700 hover:bg-surface-50"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <DataTable columns={columns} rows={data ?? []} rowKey={(r) => r.id} />
        </div>
      </div>
    </div>
  );
}
