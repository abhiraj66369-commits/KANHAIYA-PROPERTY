import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { adminApi, type AdminUser } from "../../services/api/adminApi";
import { AdminTopbar } from "../../components/layout/AdminTopbar";
import { DataTable, type DataTableColumn } from "../../components/common/tables/DataTable";

export function UserManagementPage() {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin", "users", search], queryFn: () => adminApi.listUsers(search) });

  async function toggleActive(user: AdminUser) {
    await adminApi.setUserActive(user.id, !user.isActive);
    queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
  }

  const columns: DataTableColumn<AdminUser>[] = [
    {
      key: "name",
      header: "Name",
      render: (u) => (
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-700">
            {u.fullName?.charAt(0) ?? "?"}
          </span>
          {u.fullName}
        </div>
      ),
    },
    { key: "email", header: "Email", render: (u) => u.email },
    {
      key: "role",
      header: "Role",
      render: (u) => <span className="badge-review capitalize">{u.role.name.toLowerCase().replace("_", " ")}</span>,
    },
    { key: "properties", header: "Properties", render: (u) => u._count.properties },
    {
      key: "status",
      header: "Status",
      render: (u) => (
        <span className={u.isActive ? "badge-approved" : "bg-surface-50 text-ink-600 rounded-full px-3 py-1 text-xs font-medium"}>
          {u.isActive ? "active" : "inactive"}
        </span>
      ),
    },
    { key: "joined", header: "Joined", render: (u) => new Date(u.createdAt).toLocaleDateString("en-IN") },
    {
      key: "actions",
      header: "Actions",
      render: (u) => (
        <button
          onClick={() => toggleActive(u)}
          className="rounded-md border border-border-200 px-3 py-1 text-xs font-medium text-ink-700 hover:bg-surface-50"
        >
          {u.isActive ? "Deactivate" : "Activate"}
        </button>
      ),
    },
  ];

  return (
    <div>
      <AdminTopbar title="User Management" />
      <div className="p-8">
        <div className="card p-6">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600" aria-hidden="true" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="w-full rounded-lg border border-border-200 py-2.5 pl-9 pr-3 text-sm focus-visible:border-primary-600"
            />
          </div>
          <DataTable columns={columns} rows={data ?? []} rowKey={(u) => u.id} />
        </div>
      </div>
    </div>
  );
}
