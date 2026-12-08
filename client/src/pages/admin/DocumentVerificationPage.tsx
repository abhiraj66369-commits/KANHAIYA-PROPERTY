import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText } from "lucide-react";
import { adminApi } from "../../services/api/adminApi";
import { AdminTopbar } from "../../components/layout/AdminTopbar";
import { StatusBadge } from "../../components/common/cards/StatusBadge";

export function DocumentVerificationPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin", "documents"], queryFn: adminApi.documentQueue });

  async function handleVerify(id: string) {
    await adminApi.verifyDocument(id);
    queryClient.invalidateQueries({ queryKey: ["admin", "documents"] });
  }

  async function handleReject(id: string) {
    const reason = window.prompt("Reason for rejection:");
    if (!reason) return;
    await adminApi.rejectDocument(id, reason);
    queryClient.invalidateQueries({ queryKey: ["admin", "documents"] });
  }

  return (
    <div>
      <AdminTopbar title="Document Verification" />
      <div className="p-8">
        <div className="card p-6">
          <h2 className="mb-4 font-semibold text-ink-900">Document Verification Queue</h2>
          {(!data || data.length === 0) && <p className="py-10 text-center text-sm text-ink-600">No documents in the queue.</p>}
          <div className="space-y-3">
            {data?.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between rounded-xl border border-border-200 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-medium text-ink-900">{doc.fileName}</p>
                    <p className="text-sm text-ink-600">
                      {doc.documentType} • {doc.uploadedBy.fullName} • {(doc.fileSizeKb / 1024).toFixed(1)} MB
                    </p>
                  </div>
                </div>
                {doc.status === "PENDING" ? (
                  <div className="flex items-center gap-2">
                    <StatusBadge status={doc.status} />
                    <button onClick={() => handleVerify(doc.id)} className="rounded-md bg-success-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-success-600/90">Verify</button>
                    <button onClick={() => handleReject(doc.id)} className="rounded-md bg-danger-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-danger-600/90">Reject</button>
                  </div>
                ) : (
                  <StatusBadge status={doc.status} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
