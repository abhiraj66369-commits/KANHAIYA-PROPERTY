import { useState } from "react";
import { AxiosError } from "axios";
import { Mail, MapPin, Phone } from "lucide-react";
import { supportApi } from "../services/api/supportApi";
import { useCurrentUser } from "../store/authStore";

const inputClass = "w-full rounded-lg border border-border-200 px-3 py-2.5 text-sm focus-visible:border-primary-600";
const labelClass = "mb-1 block text-sm font-medium text-ink-700";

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
      const text = err instanceof AxiosError ? err.response?.data?.message ?? "Could not send your message" : "Could not send your message";
      setResult({ type: "err", text });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold text-ink-900">Contact Us</h1>
      <p className="mb-6 text-sm text-ink-600">Have a question or issue? Send us a message.</p>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <form onSubmit={handleSubmit} className="card space-y-4 p-6">
          {result && (
            <div className={`rounded-lg px-4 py-3 text-sm ${result.type === "ok" ? "bg-success-50 text-success-600" : "bg-danger-50 text-danger-600"}`}>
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
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Subject *</label>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} required className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Message *</label>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} required rows={6} className={inputClass} />
          </div>
          {!user && (
            <p className="text-xs text-ink-600">
              Note: you'll need an account with this email (login or register) for us to follow up with you.
            </p>
          )}
          <button type="submit" disabled={submitting} className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60">
            {submitting ? "Sending…" : "Send Message"}
          </button>
        </form>

        <div className="card space-y-4 p-6">
          <h2 className="font-semibold text-ink-900">Get in touch</h2>
          <div className="flex items-start gap-3 text-sm text-ink-600">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
            <span>1800-XXX-XXXX<br />Toll Free (9 AM – 6 PM)</span>
          </div>
          <div className="flex items-start gap-3 text-sm text-ink-600">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
            <span>help@kanhaiya.gov.in<br />24/7 Support</span>
          </div>
          <div className="flex items-start gap-3 text-sm text-ink-600">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
            <span>Registration Bhavan<br />Patna, Bihar</span>
          </div>
        </div>
      </div>
    </div>
  );
}
