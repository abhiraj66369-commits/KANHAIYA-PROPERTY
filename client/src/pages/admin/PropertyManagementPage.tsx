import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Eye, Image as ImageIcon, Search, X, XCircle } from "lucide-react";
import { adminApi, type AdminPropertyRow } from "../../services/api/adminApi";
import { AdminTopbar } from "../../components/layout/AdminTopbar";
import { DataTable, type DataTableColumn } from "../../components/common/tables/DataTable";
import { StatusBadge } from "../../components/common/cards/StatusBadge";

const FILTERS = [
  { label: "All", value: undefined },
  { label: "Pending", value: "SUBMITTED" },
  { label: "Under Review", value: "UNDER_REVIEW" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
];

export function PropertyManagementPage() {
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<AdminPropertyRow | null>(null);
  const [remarks, setRemarks] = useState("");
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["admin", "properties", status, search],
    queryFn: () => adminApi.listProperties({ status, search: search || undefined }),
  });

  function invalidateAll() {
    queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "documents"] });
  }

  async function handleApprove(id: string, customRemarks?: string) {
    setBusy(true);
    try {
      await adminApi.approveApplication(id, customRemarks);
      invalidateAll();
      setSelected(null);
      setRemarks("");
    } finally {
      setBusy(false);
    }
  }

  async function handleReject(id: string, reasonInput?: string) {
    const reason = (reasonInput ?? window.prompt("Reason for rejection:"))?.trim();
    if (!reason || reason.length < 3) return;
    setBusy(true);
    try {
      await adminApi.rejectApplication(id, reason);
      invalidateAll();
      setSelected(null);
      setRemarks("");
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkUnderReview(id: string) {
    setBusy(true);
    try {
      await adminApi.updateApplicationStatus(id, "UNDER_REVIEW", remarks || "Under officer review");
      invalidateAll();
      setSelected(null);
      setRemarks("");
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyDoc(docId: string) {
    setBusy(true);
    try {
      await adminApi.verifyDocument(docId);
      invalidateAll();
      if (selected) {
        setSelected({
          ...selected,
          property: {
            ...selected.property,
            documents: selected.property.documents.map((d) =>
              d.id === docId ? { ...d, status: "VERIFIED", rejectionReason: null } : d
            ),
          },
        });
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleRejectDoc(docId: string) {
    const reason = window.prompt("Reason for rejecting this document image:");
    if (!reason || reason.trim().length < 3) return;
    setBusy(true);
    try {
      await adminApi.rejectDocument(docId, reason.trim());
      invalidateAll();
      if (selected) {
        setSelected({
          ...selected,
          property: {
            ...selected.property,
            documents: selected.property.documents.map((d) =>
              d.id === docId ? { ...d, status: "REJECTED", rejectionReason: reason.trim() } : d
            ),
          },
        });
      }
    } finally {
      setBusy(false);
    }
  }

  const columns: DataTableColumn<AdminPropertyRow>[] = [
    {
      key: "id",
      header: "Application / Property",
      render: (r) => (
        <div>
          <p className="font-bold text-primary-700">{r.applicationCode}</p>
          <p className="text-xs text-slate-500">{r.property.propertyCode}</p>
        </div>
      ),
    },
    {
      key: "owner",
      header: "Applicant",
      render: (r) => (
        <div>
          <p className="font-medium text-slate-900">{r.applicant.fullName}</p>
          <p className="text-xs text-slate-500">{r.applicant.phone ?? r.applicant.email}</p>
        </div>
      ),
    },
    { key: "district", header: "District", render: (r) => r.property.district },
    {
      key: "type",
      header: "Type",
      render: (r) => <span className="capitalize">{r.property.propertyType.toLowerCase().replace("_", " ")}</span>,
    },
    { key: "amount", header: "Value", render: (r) => `₹${Number(r.property.propertyValue).toLocaleString("en-IN")}` },
    {
      key: "docs",
      header: "Images",
      render: (r) => (
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
          <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
          {r.property.documents?.length ?? 0}
        </span>
      ),
    },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    {
      key: "actions",
      header: "Review",
      render: (r) => (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setSelected(r);
              setRemarks(r.remarks ?? "");
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Inspect
          </button>
          {["SUBMITTED", "UNDER_REVIEW", "DOCUMENT_VERIFICATION"].includes(r.status) && (
            <button
              onClick={() => handleApprove(r.id)}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Approve
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70">
      <AdminTopbar title="Property & Application Review" />
      <div className="p-6 lg:p-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by property code, application code, or applicant..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm focus:border-primary-600 focus:outline-none"
              />
            </div>
            {FILTERS.map((f) => (
              <button
                key={f.label}
                onClick={() => setStatus(f.value)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  status === f.value
                    ? "bg-primary-600 text-white shadow-sm"
                    : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <DataTable columns={columns} rows={data ?? []} rowKey={(r) => r.id} />
        </div>
      </div>

      {/* Full Application + Cloudinary Images Inspect Modal */}
      {selected && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-slate-900">{selected.applicationCode}</h2>
                  <StatusBadge status={selected.status} />
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  Property {selected.property.propertyCode} • Submitted {new Date(selected.createdAt).toLocaleString("en-IN")}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close review modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Applicant + Property Details Grid */}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm">
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Applicant &amp; Seller</h3>
                <p><strong className="text-slate-900">Buyer:</strong> {selected.applicant.fullName}</p>
                <p><strong className="text-slate-900">Email:</strong> {selected.applicant.email}</p>
                <p><strong className="text-slate-900">Phone:</strong> {selected.applicant.phone ?? "—"}</p>
                <p className="mt-2"><strong className="text-slate-900">Seller:</strong> {selected.property.sellerFullName ?? "—"}</p>
                <p><strong className="text-slate-900">Seller Phone:</strong> {selected.property.sellerPhone ?? "—"}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm">
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Property Form Details</h3>
                <p>
                  <strong className="text-slate-900">Location:</strong> {selected.property.district}
                  {selected.property.tehsil ? `, ${selected.property.tehsil}` : ""}
                  {selected.property.village ? `, ${selected.property.village}` : ""}
                </p>
                <p>
                  <strong className="text-slate-900">Type &amp; Area:</strong> {selected.property.propertyType} •{" "}
                  {Number(selected.property.areaSqFt).toLocaleString("en-IN")} sq.ft
                </p>
                <p>
                  <strong className="text-slate-900">Value:</strong> ₹
                  {Number(selected.property.propertyValue).toLocaleString("en-IN")}
                </p>
                <p>
                  <strong className="text-slate-900">Khata / Khasra:</strong> {selected.property.khataNumber || "—"} /{" "}
                  {selected.property.khasraNumber || "—"}
                </p>
                <p className="mt-1 text-xs text-slate-600">{selected.property.fullAddress}</p>
              </div>
            </div>

            {/* Uploaded Cloudinary Images */}
            <div className="mt-6">
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">
                Uploaded Document Images ({selected.property.documents?.length ?? 0})
              </h3>
              {(!selected.property.documents || selected.property.documents.length === 0) ? (
                <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-sm text-slate-500">
                  No document images uploaded for this property yet.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {selected.property.documents.map((doc) => (
                    <div key={doc.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                      <button
                        type="button"
                        onClick={() => setLightboxUrl(doc.fileUrl)}
                        className="block h-36 w-full bg-slate-100"
                      >
                        <img src={doc.fileUrl} alt={doc.fileName} className="h-full w-full object-cover hover:opacity-90" />
                      </button>
                      <div className="p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-bold text-slate-800">
                            {doc.documentType.replace(/_/g, " ")}
                          </span>
                          <StatusBadge status={doc.status} />
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500">{doc.fileName}</p>
                        {doc.rejectionReason && (
                          <p className="mt-1.5 rounded bg-red-50 px-2 py-1 text-[11px] text-red-700">
                            {doc.rejectionReason}
                          </p>
                        )}
                        <div className="mt-2.5 flex gap-2">
                          <button
                            disabled={busy}
                            onClick={() => handleVerifyDoc(doc.id)}
                            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-600 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                          </button>
                          <button
                            disabled={busy}
                            onClick={() => handleRejectDoc(doc.id)}
                            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-red-600 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Admin Decision / Response to User */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Admin Response / Remarks (Visible to User in Response Tracker)
              </label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                rows={2}
                placeholder="Write approval notes, next steps, or rejection reason..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-primary-600 focus:outline-none"
              />
              <div className="mt-3 flex flex-wrap gap-2.5">
                <button
                  disabled={busy}
                  onClick={() => handleApprove(selected.id, remarks)}
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  Approve Application
                </button>
                <button
                  disabled={busy}
                  onClick={() => handleMarkUnderReview(selected.id)}
                  className="rounded-xl bg-amber-500 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-60"
                >
                  Mark Under Review
                </button>
                <button
                  disabled={busy}
                  onClick={() => handleReject(selected.id, remarks || undefined)}
                  className="rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  Reject Application
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full-size Image Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="Close image"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={lightboxUrl}
            alt="Document full view"
            className="max-h-[90vh] max-w-[90vw] rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
