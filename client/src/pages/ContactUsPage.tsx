import { useState } from "react";
import { AxiosError } from "axios";
import { motion } from "framer-motion";
import { Building2, Clock, Mail, MapPin, Phone, Send, UserCheck } from "lucide-react";
import { supportApi } from "../services/api/supportApi";
import { useCurrentUser } from "../store/authStore";
import { BRANDING } from "../constants/branding";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-primary-600 focus:outline-none focus:ring-4 focus:ring-primary-600/10";
const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

export function ContactUsPage() {
  const user = useCurrentUser();
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    setSubmitting(true);
    try {
      await supportApi.submitContact({ fullName, email, subject, message });
      setResult({ type: "ok", text: "Your message has been received. Our team will get back to you soon." });
      setSubject("");
      setMessage("");
    } catch (err) {
      const text =
        err instanceof AxiosError
          ? err.response?.data?.message ?? "Could not send your message"
          : "Could not send your message";
      setResult({ type: "err", text });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/70 py-10">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
              Official Support Desk
            </span>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Contact Us</h1>
            <p className="mt-1 text-sm text-slate-600">
              Have a question about property registration, land records, or documents? Reach out directly.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <img
              src={BRANDING.logoUrl}
              alt={BRANDING.portalName}
              className="h-11 w-11 rounded-xl object-contain"
            />
            <div>
              <p className="text-sm font-bold text-slate-900">{BRANDING.founderName}</p>
              <p className="text-xs font-medium text-primary-600">{BRANDING.founderRole} • KANHAIYA</p>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <motion.form
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            {result && (
              <div
                className={`rounded-xl px-4 py-3 text-sm font-medium ${
                  result.type === "ok"
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {result.text}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Full Name *</label>
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} required className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Email *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Subject *</label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
                placeholder="e.g. Document verification query"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Message *</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={6}
                placeholder="Write your question or application details..."
                className={inputClass}
              />
            </div>
            {!user && (
              <p className="text-xs text-slate-500">
                Note: Please use the email linked to your account (or register first) so we can track your ticket.
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {submitting ? "Sending…" : "Send Message"}
            </button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-slate-900">Official Contact Details</h2>
              <div className="space-y-4 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary-600">
                    <UserCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">{BRANDING.founderName}</p>
                    <p className="text-xs text-slate-500">{BRANDING.founderRole} • Owner</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <a href={`tel:+91${BRANDING.phone}`} className="font-semibold text-slate-900 hover:text-primary-600">
                      {BRANDING.phoneDisplay}
                    </a>
                    <p className="text-xs text-slate-500">{BRANDING.supportHours}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <a href={`mailto:${BRANDING.email}`} className="break-all font-semibold text-slate-900 hover:text-primary-600">
                      {BRANDING.email}
                    </a>
                    <p className="text-xs text-slate-500">24/7 Support Desk</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">{BRANDING.headOffice}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-primary-600">
                      <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {BRANDING.upcomingOffice}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-blue-950 p-6 text-white shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-300">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Quick Response
              </div>
              <p className="mt-2 text-sm text-slate-200">
                For urgent Bihar land record assistance, document review, or appointment help, call{" "}
                <strong className="text-white">{BRANDING.phone}</strong> directly.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
