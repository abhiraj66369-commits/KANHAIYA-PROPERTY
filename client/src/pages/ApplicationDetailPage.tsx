import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Circle } from "lucide-react";
import { AxiosError } from "axios";
import { apiClient } from "../services/api/apiClient";
import type { ApiResponse } from "@shared/types/api";
import { StatusBadge } from "../components/common/cards/StatusBadge";
import { paymentApi, appointmentApi, certificateApi } from "../services/api/transactionApi";

function extractErrorMessage(err: unknown, fallback: string) {
  if (err instanceof AxiosError) return err.response?.data?.message ?? fallback;
  return fallback;
}

interface ApplicationDetail {
  id: string;
  applicationCode: string;
  status: string;
  property: { propertyCode: string; district: string; propertyType: string; propertyValue: string };
  timeline: { id: string; status: string; remarks: string | null; createdAt: string }[];
}

const OFFICES = ["Patna Registration Office", "Gaya Registration Office", "Muzaffarpur Registration Office"];
const TIME_SLOTS = ["10:00 AM - 11:00 AM", "11:00 AM - 12:00 PM", "2:00 PM - 3:00 PM", "3:00 PM - 4:00 PM"];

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
      // Mock confirmation — a real gateway would redirect here and post back a signed reference.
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
    return <div className="container py-16 text-center text-sm text-ink-600">Loading application…</div>;
  }

  const isApproved = application.status === "APPROVED" || application.status === "CERTIFICATE_GENERATED" || application.status === "COMPLETED";

  return (
    <div className="container py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">{application.applicationCode}</h1>
          <p className="text-sm text-ink-600">{application.property.propertyCode} • {application.property.district}</p>
        </div>
        <StatusBadge status={application.status} />
      </div>

      {error && <div className="mb-4 rounded-lg bg-danger-50 px-4 py-3 text-sm text-danger-600">{error}</div>}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card p-6">
          <h2 className="mb-4 font-semibold text-ink-900">Application Timeline</h2>
          <ol className="space-y-4">
            {application.timeline.map((t, i) => (
              <li key={t.id} className="flex gap-3">
                {i === application.timeline.length - 1 ? (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success-600" aria-hidden="true" />
                )}
                <div>
                  <p className="text-sm font-medium text-ink-900">{t.status.replace(/_/g, " ")}</p>
                  {t.remarks && <p className="text-sm text-ink-600">{t.remarks}</p>}
                  <p className="text-xs text-ink-600">{new Date(t.createdAt).toLocaleString("en-IN")}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-6">
          {/* Payment */}
          <div className="card p-6">
            <h3 className="mb-3 font-semibold text-ink-900">Payment</h3>
            {payment?.status === "SUCCESS" ? (
              <div className="rounded-lg bg-success-50 px-4 py-3 text-sm text-success-600">
                Paid ₹{Number(payment.totalAmount).toLocaleString("en-IN")} • {payment.invoiceNumber}
              </div>
            ) : (
              <button onClick={handlePay} disabled={busy} className="w-full rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60">
                Pay Registration Fee
              </button>
            )}
          </div>

          {/* Appointment */}
          <div className="card p-6">
            <h3 className="mb-3 font-semibold text-ink-900">Appointment</h3>
            {appointment ? (
              <div className="rounded-lg bg-primary-50 px-4 py-3 text-sm text-primary-700">
                Token <strong>{appointment.tokenNumber}</strong><br />
                {appointment.officeName} • {new Date(appointment.appointmentDate).toLocaleDateString("en-IN")} • {appointment.timeSlot}
              </div>
            ) : (
              <div className="space-y-3">
                <select value={officeName} onChange={(e) => setOfficeName(e.target.value)} className="w-full rounded-lg border border-border-200 px-3 py-2 text-sm">
                  {OFFICES.map((o) => <option key={o}>{o}</option>)}
                </select>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().split("T")[0]} className="w-full rounded-lg border border-border-200 px-3 py-2 text-sm" />
                <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} className="w-full rounded-lg border border-border-200 px-3 py-2 text-sm">
                  {TIME_SLOTS.map((t) => <option key={t}>{t}</option>)}
                </select>
                <button onClick={handleBookAppointment} disabled={busy || !date} className="w-full rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60">
                  Book Appointment
                </button>
              </div>
            )}
          </div>

          {/* Certificate */}
          <div className="card p-6">
            <h3 className="mb-3 font-semibold text-ink-900">Certificate</h3>
            {certificate ? (
              <a href={certificate.pdfUrl} className="block rounded-lg bg-success-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-success-600/90">
                Download Certificate ({certificate.certificateNumber})
              </a>
            ) : isApproved ? (
              <button onClick={handleGenerateCertificate} disabled={busy} className="w-full rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60">
                Generate Certificate
              </button>
            ) : (
              <p className="text-sm text-ink-600">Available once your application is approved and payment is complete.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
