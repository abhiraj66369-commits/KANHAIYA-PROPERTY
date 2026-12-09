import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ExternalLink, Image as ImageIcon, X, XCircle } from "lucide-react";
import { adminApi } from "../../services/api/adminApi";
import { AdminTopbar } from "../../components/layout/AdminTopbar";
import { StatusBadge } from "../../components/common/cards/StatusBadge";

const DOC_FILTERS = ["ALL", "PENDING", "VERIFIED", "REJECTED"] as const;

export function DocumentVerificationPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<(typeof DOC_FILTERS)[number]>("ALL");
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [rejectDocId, setRejectDocId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [busy, setBusy] = useState(false);

  const { data } = useQuery({ queryKey: ["admin", "documents"], queryFn: adminApi.documentQueue });

  const filtered = (data ?? []).filter((d) => (filter === "ALL" ? true : d.status === filter));

  async function handleVerify(id: string) {
    setBusy(true);
    try {
      await adminApi.verifyDocument(id);
      queryClient.invalidateQueries({ queryKey: ["admin", "documents"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    } finally {
      setBusy(false);
    }
  }

  async function submitReject() {
    if (!rejectDocId || rejectReason.trim().length < 3) return;
    setBusy(true);
    try {
      await adminApi.rejectDocument(rejectDocId, rejectReason.trim());
      queryClient.invalidateQueries({ queryKey: ["admin", "documents"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      setRejectDocId(null);
      setRejectReason("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/70">
      <AdminTopbar title="Document Image Verification" />
      <div className="p-6 lg:p-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Cloudinary Document Queue</h2>
              <p className="text-xs text-slate-500">Click any document image to inspect full size, then approve or reject.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {DOC_FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                    filter === f
                      ? "bg-primary-600 text-white"
                      : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 py-14 text-center text-sm text-slate-500">
              No documents found in this filter.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxUrl(doc.fileUrl)}
                    className="group relative h-44 w-full overflow-hidden bg-slate-100"
                  >
                    {doc.fileUrl ? (
                      <img
                        src={doc.fileUrl}
                        alt={doc.fileName}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-400">
                        <ImageIcon className="h-10 w-10" />
                      </div>
                    )}
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">
                      <ExternalLink className="h-3 w-3" /> Zoom
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold uppercase tracking-wide text-primary-700">
                        {doc.documentType.replace(/_/g, " ")}
                      </span>
                      <StatusBadge status={doc.status} />
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-slate-900">{doc.fileName}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      By <strong>{doc.uploadedBy.fullName}</strong>
                      {doc.property ? ` • ${doc.property.propertyCode} (${doc.property.district})` : ""}
                    </p>
                    <p className="text-[11px] text-slate-400">{doc.fileSizeKb} KB • Stored on Cloudinary</p>

                    {doc.rejectionReason && (
                      <p className="mt-2 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs text-red-700">
                        Reason: {doc.rejectionReason}
                      </p>
                    )}

                    <div className="mt-auto flex gap-2 pt-4">
                      <button
                        disabled={busy || doc.status === "VERIFIED"}
                        onClick={() => handleVerify(doc.id)}
                        className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => {
                          setRejectDocId(doc.id);
                          setRejectReason("");
                        }}
                        className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-red-600 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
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
      </div>

      {/* Reject Reason Modal */}
      {rejectDocId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Reject Document Image</h3>
            <p className="mt-1 text-xs text-slate-500">
              This reason will be visible to the user in their Response Tracker.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              placeholder="e.g. Image is blurry or text is cropped. Please re-upload."
              className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-600 focus:outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setRejectDocId(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                disabled={busy || rejectReason.trim().length < 3}
                onClick={submitReject}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="Close preview"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={lightboxUrl}
            alt="Full document preview"
            className="max-h-[90vh] max-w-[90vw] rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
