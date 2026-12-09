import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  ExternalLink,
  Image as ImageIcon,
  MessageSquareText,
  X,
  XCircle,
} from "lucide-react";
import { AxiosError } from "axios";
import { apiClient } from "../services/api/apiClient";
import type { ApiResponse } from "@shared/types/api";
import { StatusBadge } from "../components/common/cards/StatusBadge";
import { paymentApi, appointmentApi, certificateApi } from "../services/api/transactionApi";

function extractErrorMessage(err: unknown, fallback: string) {
  if (err instanceof AxiosError) return err.response?.data?.message ?? fallback;
  return fallback;
}

interface ApplicationDocument {
  id: string;
  documentType: string;
  fileName: string;
  fileUrl: string;
  fileSizeKb: number;
  status: string;
  rejectionReason?: string | null;
}

interface ApplicationDetail {
  id: string;
  applicationCode: string;
  status: string;
  remarks?: string | null;
  property: {
    propertyCode: string;
    district: string;
    tehsil?: string | null;
    village?: string | null;
    propertyType: string;
    areaSqFt: string;
    propertyValue: string;
    fullAddress: string;
    documents?: ApplicationDocument[];
  };
  timeline: { id: string; status: string; remarks: string | null; officerName?: string | null; createdAt: string }[];
}

const OFFICES = ["Lakhisarai Registration Office", "Patna Registration Office", "Gaya Registration Office", "Muzaffarpur Registration Office"];
const TIME_SLOTS = ["10:00 AM - 11:00 AM", "11:00 AM - 12:00 PM", "2:00 PM - 3:00 PM", "3:00 PM - 4:00 PM"];

const PROGRESS_STEPS = [
  { key: "SUBMITTED", label: "Submitted" },
  { key: "DOCUMENT_VERIFICATION", label: "Doc Review" },
  { key: "APPROVED", label: "Admin Approved" },
  { key: "PAYMENT_COMPLETED", label: "Fee Paid" },
  { key: "COMPLETED", label: "Completed" },
];

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data: application } = useQuery({
    queryKey: ["application", id],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<ApplicationDetail>>(`/applications/${id}`);
      return data.data!;
    },
    enabled: Boolean(id),
  });

  useEffect(() => {
    if (application?.applicationCode) {
      document.title = `${application.applicationCode} Response Tracker — KANHAIYA`;
    }
  }, [application?.applicationCode]);

  const { data: payments } = useQuery({ queryKey: ["payments"], queryFn: paymentApi.myPayments });
  const { data: appointments } = useQuery({ queryKey: ["appointments"], queryFn: appointmentApi.myAppointments });
  const { data: certificates } = useQuery({ queryKey: ["certificates"], queryFn: certificateApi.myCertificates });

  const payment = payments?.find((p) => p.applicationId === id);
  const appointment = appointments?.find((a) => a.applicationId === id);
  const certificate = certificates?.find((c) => c.applicationId === id);

  const [officeName, setOfficeName] = useState(OFFICES[0]);
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  function refresh() {
    queryClient.invalidateQueries({ queryKey: ["application", id] });
    queryClient.invalidateQueries({ queryKey: ["payments"] });
    queryClient.invalidateQueries({ queryKey: ["appointments"] });
    queryClient.invalidateQueries({ queryKey: ["certificates"] });
  }

  async function handlePay() {
    if (!id) return;
    setError(null);
    setBusy(true);
    try {
      const initiated = await paymentApi.initiate(id);
      await paymentApi.confirm(initiated.id, `MOCK-REF-${Date.now()}`);
      refresh();
    } catch (e) {
      setError(extractErrorMessage(e, "Payment failed"));
    } finally {
      setBusy(false);
    }
  }

  async function handleBookAppointment() {
    if (!id || !date) return;
    setError(null);
    setBusy(true);
    try {
      await appointmentApi.book({ applicationId: id, officeName, appointmentDate: date, timeSlot });
      refresh();
    } catch (e) {
      setError(extractErrorMessage(e, "Booking failed"));
    } finally {
      setBusy(false);
    }
  }

  async function handleGenerateCertificate() {
    if (!id) return;
    setError(null);
    setBusy(true);
    try {
      await certificateApi.generate(id);
      refresh();
    } catch (e) {
      setError(extractErrorMessage(e, "Certificate generation failed"));
    } finally {
      setBusy(false);
    }
  }

  if (!application) {
    return <div className="container py-16 text-center text-sm text-slate-600">Loading response tracker…</div>;
  }

  const isApproved = ["APPROVED", "PAYMENT_COMPLETED", "CERTIFICATE_GENERATED", "COMPLETED"].includes(
    application.status
  );
  const isRejected = application.status === "REJECTED";
  const currentStepIdx = PROGRESS_STEPS.findIndex((s) => s.key === application.status);
  const docs = application.property.documents ?? [];

  return (
    <div className="min-h-screen bg-slate-50/70 py-8">
      <div className="container space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/dashboard" className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{application.applicationCode}</h1>
            <p className="text-sm text-slate-600">
              {application.property.propertyCode} • {application.property.district}
              {application.property.tehsil ? `, ${application.property.tehsil}` : ""} • ₹
              {Number(application.property.propertyValue).toLocaleString("en-IN")}
            </p>
          </div>
          <StatusBadge status={application.status} />
        </div>

        {/* Visual Response Progress Tracker */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500">
            User Response Tracker
          </h2>
          {isRejected ? (
            <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
              <div>
                <p className="font-bold">Application Rejected by Admin</p>
                <p className="mt-1 text-sm">{application.remarks || "Please review rejected documents or contact support."}</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {PROGRESS_STEPS.map((step, i) => {
                const done = currentStepIdx >= i || (application.status === "CERTIFICATE_GENERATED" && i <= 3);
                return (
                  <div
                    key={step.key}
                    className={`rounded-xl border p-3 text-center transition ${
                      done
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 bg-slate-50 text-slate-500"
                    }`}
                  >
                    <div className="mb-1 flex justify-center">
                      {done ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-300" aria-hidden="true" />
                      )}
                    </div>
                    <p className="text-xs font-semibold">{step.label}</p>
                  </div>
                );
              })}
            </div>
          )}

          {application.remarks && !isRejected && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
              <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
              <div>
                <span className="font-semibold">Latest Admin Response: </span>
                {application.remarks}
              </div>
            </div>
          )}
        </div>

        {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            {/* Uploaded Cloudinary Document Images & Verification Status */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
                <ImageIcon className="h-5 w-5 text-primary-600" aria-hidden="true" />
                Submitted Document Images ({docs.length})
              </h2>
              {docs.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">No document images uploaded yet.</p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {docs.map((doc) => (
                    <div
                      key={doc.id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/50 transition hover:shadow-md"
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxUrl(doc.fileUrl)}
                        className="group relative block h-40 w-full overflow-hidden bg-slate-100"
                      >
                        <img
                          src={doc.fileUrl}
                          alt={doc.fileName}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-black/65 px-2 py-1 text-[11px] font-medium text-white">
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          View
                        </span>
                      </button>
                      <div className="p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-bold uppercase tracking-wide text-slate-800">
                            {doc.documentType.replace(/_/g, " ")}
                          </p>
                          <StatusBadge status={doc.status} />
                        </div>
                        <p className="mt-1 truncate text-xs text-slate-500">{doc.fileName}</p>
                        {doc.rejectionReason && (
                          <p className="mt-2 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700">
                            Admin Remark: {doc.rejectionReason}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Application Timeline */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 font-bold text-slate-900">Application Response Timeline</h2>
              <ol className="space-y-4">
                {application.timeline.map((t, i) => (
                  <li key={t.id} className="flex gap-3">
                    {i === application.timeline.length - 1 ? (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{t.status.replace(/_/g, " ")}</p>
                      {t.remarks && <p className="text-sm text-slate-600">{t.remarks}</p>}
                      <p className="text-xs text-slate-400">
                        {new Date(t.createdAt).toLocaleString("en-IN")}
                        {t.officerName ? ` • ${t.officerName}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="space-y-6">
            {/* Payment */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="mb-3 font-bold text-slate-900">Payment</h3>
              {payment?.status === "SUCCESS" ? (
                <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                  Paid ₹{Number(payment.totalAmount).toLocaleString("en-IN")} • {payment.invoiceNumber}
                </div>
              ) : (
                <button
                  onClick={handlePay}
                  disabled={busy}
                  className="w-full rounded-xl bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
                >
                  Pay Registration Fee
                </button>
              )}
            </div>

            {/* Appointment */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="mb-3 font-bold text-slate-900">Appointment</h3>
              {appointment ? (
                <div className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-primary-800">
                  Token <strong>{appointment.tokenNumber}</strong>
                  <br />
                  {appointment.officeName} • {new Date(appointment.appointmentDate).toLocaleDateString("en-IN")} •{" "}
                  {appointment.timeSlot}
                </div>
              ) : (
                <div className="space-y-3">
                  <select value={officeName} onChange={(e) => setOfficeName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                    {OFFICES.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                    {TIME_SLOTS.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  <button
                    onClick={handleBookAppointment}
                    disabled={busy || !date}
                    className="w-full rounded-xl bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
                  >
                    Book Appointment
                  </button>
                </div>
              )}
            </div>

            {/* Certificate */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="mb-3 font-bold text-slate-900">Certificate</h3>
              {certificate ? (
                <a
                  href={certificate.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-xl bg-emerald-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Download Certificate ({certificate.certificateNumber})
                </a>
              ) : isApproved ? (
                <button
                  onClick={handleGenerateCertificate}
                  disabled={busy}
                  className="w-full rounded-xl bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
                >
                  Generate Certificate
                </button>
              ) : (
                <p className="text-sm text-slate-500">Available once your application is approved by admin and payment is complete.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Image Preview Modal */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label="Close preview"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={lightboxUrl}
            alt="Document preview"
            className="max-h-[90vh] max-w-[90vw] rounded-2xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
