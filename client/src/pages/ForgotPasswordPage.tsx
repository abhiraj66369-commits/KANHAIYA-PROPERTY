import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import { authApi } from "../services/api/authApi";

function extractErrorMessage(err: unknown, fallback: string) {
  if (err instanceof AxiosError) return err.response?.data?.message ?? fallback;
  return fallback;
}

const inputClass = "w-full rounded-lg border border-border-200 px-3 py-2.5 text-sm focus-visible:border-primary-600";

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleRequest(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await authApi.forgotPassword(email);
      setInfo(
        "If an account exists with this email, a reset code has been generated. In local dev, check the server terminal for it."
      );
      setStep("reset");
    } catch (err) {
      setError(extractErrorMessage(err, "Something went wrong"));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setSubmitting(true);
    try {
      await authApi.resetPassword(email, code, newPassword);
      navigate("/login", { replace: true, state: { justReset: true } });
    } catch (err) {
      setError(extractErrorMessage(err, "Could not reset password"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container flex min-h-[80vh] items-center justify-center py-12">
      <div className="w-full max-w-md card p-8">
        <h1 className="text-xl font-bold text-ink-900">Forgot your password?</h1>
        <p className="mb-6 text-sm text-ink-600">
          {step === "request" ? "Enter your account email to get a reset code." : `Enter the code sent for ${email}.`}
        </p>

        {error && <div className="mb-4 rounded-lg bg-danger-50 px-4 py-3 text-sm text-danger-600" role="alert">{error}</div>}
        {info && <div className="mb-4 rounded-lg bg-primary-50 px-4 py-3 text-sm text-primary-700" role="status">{info}</div>}

        {step === "request" ? (
          <form onSubmit={handleRequest} className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className={inputClass}
            />
            <button type="submit" disabled={submitting} className="w-full rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60">
              {submitting ? "Sending…" : "Send reset code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit code"
              className={`${inputClass} text-center text-xl tracking-[0.4em]`}
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password"
              required
              className={inputClass}
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              required
              className={inputClass}
            />
            <button type="submit" disabled={submitting || code.length !== 6} className="w-full rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60">
              {submitting ? "Resetting…" : "Reset Password"}
            </button>
            <button type="button" onClick={() => setStep("request")} className="w-full text-xs font-medium text-primary-600 hover:underline">
              Use a different email
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-ink-600">
          Remembered your password? <Link to="/login" className="font-medium text-primary-600 hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}
