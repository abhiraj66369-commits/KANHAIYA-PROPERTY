import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import { authApi } from "../services/api/authApi";
import {
  Phone,
  Mail,
  Sun,
  ShieldCheck,
  Clock,
  LayoutDashboard,
  FileText,
  Calculator,
  BookOpen,
  Map,
  Globe,
  HelpCircle,
  MessageSquare,
  UserCircle,
  ChevronDown,
  RefreshCw,
  Facebook,
  Twitter,
  Youtube,
  Linkedin,
} from "lucide-react";
import { Link } from "react-router-dom";

interface LocationState {
  userId: string;
  email: string;
  purpose: "EMAIL_VERIFY" | "LOGIN" | "PASSWORD_RESET";
}

function extractErrorMessage(err: unknown, fallback: string) {
  if (err instanceof AxiosError) return err.response?.data?.message ?? fallback;
  return fallback;
}

// ─── Countdown hook (purely UI, no logic change) ───────────────────────────
function useCountdown(initialSeconds: number) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current!);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current!);
  }, []);

  function reset(s = initialSeconds) {
    clearInterval(intervalRef.current!);
    setSeconds(s);
    intervalRef.current = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return { seconds, formatted: `${mm}:${ss}`, reset };
}

const NAV_LINKS = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Property Registration", icon: FileText },
  { label: "Rate Calculator", icon: Calculator },
  { label: "Blog", icon: BookOpen },
  { label: "Land Records", icon: Map },
  { label: "E-Services", icon: Globe, hasDropdown: true },
  { label: "Help", icon: HelpCircle, hasDropdown: true },
  { label: "Contact Us", icon: MessageSquare },
];

const FOOTER_BADGES = [
  { icon: ShieldCheck, title: "Secure", sub: "SSL Encrypted" },
  { icon: Clock, title: "Reliable", sub: "99.9% Uptime" },
  { icon: Globe, title: "Official", sub: "Govt. of Bihar" },
  { icon: ShieldCheck, title: "Trusted", sub: "By Millions" },
];

export function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialState = location.state as LocationState | null;

  // ── All existing state preserved exactly ──────────────────────────────────
  const [userId, setUserId] = useState(initialState?.userId ?? null);
  const [email, setEmail] = useState(initialState?.email ?? "");
  const purpose = initialState?.purpose ?? "EMAIL_VERIFY";

  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(
    initialState ? null : "Enter your email to get a fresh verification code."
  );
  const [submitting, setSubmitting] = useState(false);

  // ── OTP box refs for auto-focus ───────────────────────────────────────────
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);

  // Keep `code` in sync with individual digit boxes
  useEffect(() => {
    setCode(otpDigits.join(""));
  }, [otpDigits]);

  // ── Countdown timer (UI only) ─────────────────────────────────────────────
  const { seconds, formatted, reset: resetTimer } = useCountdown(295);

  // ── Existing handlers preserved exactly ───────────────────────────────────
  async function handleResend(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      const result = await authApi.resendOtp(email, purpose);
      setUserId(result.userId);
      setInfo(
        "A new code was generated. In local development it's not emailed — check the terminal where `npm run dev` is running for a line like \"OTP for you@email.com: 123456\"."
      );
      resetTimer(295);
      setOtpDigits(["", "", "", "", "", ""]);
      otpRefs.current[0]?.focus();
    } catch (err) {
      setError(extractErrorMessage(err, "Could not find that account"));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setError(null);
    setSubmitting(true);
    try {
      await authApi.verifyOtp(userId, code, purpose);
      navigate("/login", { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, "Invalid OTP"));
    } finally {
      setSubmitting(false);
    }
  }

  // ── OTP box key handlers (UI enhancement, code value unchanged) ──────────
  function handleOtpChange(idx: number, val: string) {
    const digit = val.replace(/\D/g, "").slice(-1);
    const next = [...otpDigits];
    next[idx] = digit;
    setOtpDigits(next);
    if (digit && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  }

  function handleOtpKeyDown(idx: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otpDigits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  }

  function handleOtpPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const next = [...otpDigits];
    pasted.split("").forEach((ch, i) => { next[i] = ch; });
    setOtpDigits(next);
    const focusIdx = Math.min(pasted.length, 5);
    otpRefs.current[focusIdx]?.focus();
  }

  return (
    <div
      className="flex min-h-screen flex-col font-['Inter',sans-serif]"
      style={{ background: "#f0f4ff" }}
    >
      {/* ════════════════════════════════════════════
          TOP GOVERNMENT HEADER
      ════════════════════════════════════════════ */}
      <div className="bg-[#0a1628]">
        <div className="mx-auto flex h-10 max-w-[1400px] items-center justify-between px-6">
          {/* Left */}
          <div className="flex items-center gap-3">
            <div className="flex h-5 w-8 flex-col overflow-hidden rounded-[2px] shadow-sm">
              <div className="flex-1 bg-orange-500" />
              <div className="flex-1 bg-white" />
              <div className="flex-1 bg-green-600" />
            </div>
            <span className="text-[11px] font-medium text-gray-300">भारत सरकार</span>
            <span className="text-gray-600">|</span>
            <span className="text-[11px] font-medium text-gray-300">Government of India</span>
          </div>
          {/* Right */}
          <div className="flex items-center gap-5">
            <a
              href="tel:18001234567"
              className="flex items-center gap-1.5 text-[11px] text-gray-300 transition hover:text-white"
            >
              <Phone className="h-3 w-3" />
              Helpline: 1800-123-4567
            </a>
            <a
              href="mailto:support@kanhaiya.gov.in"
              className="flex items-center gap-1.5 text-[11px] text-gray-300 transition hover:text-white"
            >
              <Mail className="h-3 w-3" />
              support@kanhaiya.gov.in
            </a>
            <div className="flex items-center gap-1 border-l border-gray-700 pl-4">
              {["A-", "A", "A+"].map((t) => (
                <button
                  key={t}
                  className="flex h-6 w-6 items-center justify-center rounded text-[10px] font-semibold text-gray-400 transition hover:bg-gray-700 hover:text-white"
                >
                  {t}
                </button>
              ))}
              <button className="ml-1 flex h-6 w-6 items-center justify-center rounded text-gray-400 transition hover:bg-gray-700 hover:text-white">
                <Sun className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════
          NAVBAR
      ════════════════════════════════════════════ */}
      

      {/* ════════════════════════════════════════════
          MAIN BODY — Background + Card
      ════════════════════════════════════════════ */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden py-12">
        {/* Government Building Background SVG */}
        <div className="pointer-events-none absolute inset-0 select-none" aria-hidden="true">
          <svg
            viewBox="0 0 1440 600"
            className="h-full w-full"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Soft gradient sky */}
            <rect width="1440" height="600" fill="url(#bgGrad)" />

            {/* Soft clouds */}
            <ellipse cx="200" cy="100" rx="90" ry="30" fill="white" fillOpacity="0.55" />
            <ellipse cx="270" cy="88" rx="60" ry="24" fill="white" fillOpacity="0.45" />
            <ellipse cx="1180" cy="120" rx="80" ry="28" fill="white" fillOpacity="0.45" />
            <ellipse cx="1260" cy="108" rx="55" ry="22" fill="white" fillOpacity="0.38" />
            <ellipse cx="700" cy="70" rx="70" ry="22" fill="white" fillOpacity="0.3" />

            {/* Indian Flag (left side) */}
            <rect x="178" y="200" width="2" height="90" fill="#7B9FD4" />
            <rect x="180" y="200" width="28" height="8" fill="#FF9933" />
            <rect x="180" y="208" width="28" height="8" fill="white" />
            <rect x="180" y="216" width="28" height="8" fill="#138808" />
            <circle cx="194" cy="208" r="3" fill="#000080" fillOpacity="0.5" />

            {/* ── Main Government Building (center-left) ── */}
            {/* Steps / base */}
            <rect x="60" y="490" width="560" height="8" rx="1" fill="#B8CCE8" fillOpacity="0.6" />
            <rect x="80" y="482" width="520" height="8" rx="1" fill="#BFCFE8" fillOpacity="0.55" />
            <rect x="100" y="474" width="480" height="8" rx="1" fill="#C5D3EA" fillOpacity="0.5" />

            {/* Main building body */}
            <rect x="120" y="370" width="440" height="110" fill="#C9D9EE" fillOpacity="0.45" />

            {/* Columns */}
            {[135, 160, 185, 210, 300, 330, 360, 390, 420, 450, 475, 500].map((x) => (
              <rect key={x} x={x} y="375" width="8" height="105" rx="4" fill="#A8C0DC" fillOpacity="0.5" />
            ))}

            {/* Arched windows */}
            {[148, 198, 248, 310, 360, 410, 460].map((x) => (
              <rect key={x} x={x} y="400" width="20" height="35" rx="10" fill="#8FADD4" fillOpacity="0.35" />
            ))}

            {/* Center archway */}
            <rect x="258" y="395" width="70" height="85" rx="10" fill="#7A9DC4" fillOpacity="0.3" />

            {/* Dome base */}
            <rect x="180" y="345" width="280" height="30" rx="4" fill="#BFCFE8" fillOpacity="0.5" />

            {/* Dome */}
            <ellipse cx="320" cy="320" rx="110" ry="75" fill="#C2D2EC" fillOpacity="0.45" />
            <ellipse cx="320" cy="315" rx="94" ry="64" fill="#CCDAF0" fillOpacity="0.4" />
            <ellipse cx="320" cy="310" rx="78" ry="52" fill="#D4E1F4" fillOpacity="0.38" />

            {/* Dome finial */}
            <rect x="318" y="240" width="4" height="35" fill="#B0C4DE" fillOpacity="0.6" />
            <ellipse cx="320" cy="240" rx="7" ry="6" fill="#B0C4DE" fillOpacity="0.6" />

            {/* Side wings */}
            <rect x="60" y="415" width="80" height="65" fill="#C0D0EA" fillOpacity="0.4" />
            <rect x="540" y="415" width="80" height="65" fill="#C0D0EA" fillOpacity="0.4" />

            {/* Side wing columns */}
            {[68, 84, 100].map((x) => (
              <rect key={x} x={x} y="420" width="7" height="60" rx="3.5" fill="#AABDDB" fillOpacity="0.45" />
            ))}
            {[548, 564, 580, 596].map((x) => (
              <rect key={x} x={x} y="420" width="7" height="60" rx="3.5" fill="#AABDDB" fillOpacity="0.45" />
            ))}

            {/* Trees */}
            <rect x="50" y="450" width="6" height="45" fill="#7A9DC4" fillOpacity="0.4" />
            <ellipse cx="53" cy="445" rx="18" ry="22" fill="#6B97BE" fillOpacity="0.35" />
            <rect x="620" y="450" width="6" height="45" fill="#7A9DC4" fillOpacity="0.4" />
            <ellipse cx="623" cy="445" rx="18" ry="22" fill="#6B97BE" fillOpacity="0.35" />

            {/* Right side building (faint) */}
            <rect x="1050" y="400" width="320" height="100" fill="#C9D9EE" fillOpacity="0.25" />
            <ellipse cx="1210" cy="360" rx="90" ry="60" fill="#C2D2EC" fillOpacity="0.22" />
            <rect x="1120" y="360" width="180" height="20" rx="3" fill="#BFCFE8" fillOpacity="0.25" />
            {[1060, 1085, 1110, 1290, 1315, 1340].map((x) => (
              <rect key={x} x={x} y="405" width="6" height="95" rx="3" fill="#A8C0DC" fillOpacity="0.22" />
            ))}

            <defs>
              <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e8effc" />
                <stop offset="100%" stopColor="#d8e6fa" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* ════════════════════════════════════════
            OTP CARD
        ════════════════════════════════════════ */}
        <div className="relative z-10 w-full max-w-[480px] px-4">
          <div className="rounded-[24px] bg-white/96 px-10 py-10 shadow-2xl shadow-blue-900/10 backdrop-blur-sm">

            {/* ── Top Envelope + Shield Icon ── */}
            <div className="mb-6 flex justify-center">
              <div className="relative flex h-24 w-24 items-center justify-center">
                {/* Outer glow ring */}
                <div className="absolute inset-0 rounded-full bg-blue-100/80" />
                {/* Sparkle dots */}
                <div className="absolute -right-1 top-2 h-2 w-2 rounded-full bg-blue-300/70" />
                <div className="absolute -left-1 top-6 h-1.5 w-1.5 rounded-full bg-blue-200/70" />
                <div className="absolute bottom-3 -right-2 h-1.5 w-1.5 rounded-full bg-blue-300/60" />
                {/* Envelope */}
                <div className="relative flex h-14 w-18 items-center justify-center">
                  <svg
                    viewBox="0 0 72 56"
                    className="h-14 w-auto drop-shadow-sm"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    {/* Envelope body */}
                    <rect x="2" y="8" width="68" height="46" rx="6" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="2" />
                    {/* Envelope flap */}
                    <path d="M2 14 L36 34 L70 14" stroke="#93C5FD" strokeWidth="2" fill="none" />
                    {/* Left fold */}
                    <path d="M2 54 L26 34" stroke="#BFDBFE" strokeWidth="1.5" fill="none" />
                    {/* Right fold */}
                    <path d="M70 54 L46 34" stroke="#BFDBFE" strokeWidth="1.5" fill="none" />
                    {/* Inner envelope highlight */}
                    <rect x="8" y="14" width="56" height="34" rx="3" fill="#DBEAFE" fillOpacity="0.5" />
                  </svg>

                  {/* Shield badge overlay */}
                  <div className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 shadow-md shadow-blue-600/40">
                    <ShieldCheck className="h-4 w-4 text-white" />
                  </div>
                </div>
              </div>
            </div>

            {/* ── Heading ── */}
            <h1 className="mb-2 text-center text-[26px] font-bold text-gray-900">
              Verify your email
            </h1>

            {!userId ? (
              /* ════════ EMAIL LOOKUP STATE ════════ */
              <>
                <p className="mb-6 text-center text-[13.5px] leading-relaxed text-gray-500">
                  Enter the email you registered with and we'll generate a fresh code.
                </p>

                {error && (
                  <div
                    className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-600"
                    role="alert"
                  >
                    {error}
                  </div>
                )}
                {info && (
                  <div
                    className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-center text-sm text-blue-700"
                    role="status"
                  >
                    {info}
                  </div>
                )}

                <form onSubmit={handleResend} className="space-y-4">
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="h-[48px] w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-[13.5px] text-gray-900 placeholder:text-gray-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-[14px] font-semibold text-white shadow-md shadow-blue-600/30 transition hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Sending…
                      </>
                    ) : (
                      <>
                        <Mail className="h-4 w-4" />
                        Send verification code
                      </>
                    )}
                  </button>
                </form>
              </>
            ) : (
              /* ════════ OTP ENTRY STATE ════════ */
              <>
                <p className="mb-1 text-center text-[13.5px] text-gray-500">
                  Enter the 6-digit code sent to
                </p>
                <p className="mb-7 text-center text-[14px] font-bold text-gray-900">
                  {email}
                </p>

                {error && (
                  <div
                    className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-600"
                    role="alert"
                  >
                    {error}
                  </div>
                )}
                {info && (
                  <div
                    className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-center text-sm text-blue-700"
                    role="status"
                  >
                    {info}
                  </div>
                )}

                <form onSubmit={handleVerify} className="space-y-5">
                  {/* ── 6 Individual OTP Boxes ── */}
                  <div className="flex justify-center gap-3">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => { otpRefs.current[idx] = el; }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        onPaste={idx === 0 ? handleOtpPaste : undefined}
                        autoFocus={idx === 0}
                        aria-label={`OTP digit ${idx + 1}`}
                        className={`
                          h-[60px] w-[60px] rounded-xl border-2 text-center text-[22px] font-bold
                          text-gray-900 outline-none transition-all duration-150
                          ${digit
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-gray-200 bg-white text-gray-900 hover:border-blue-300"
                          }
                          focus:border-blue-500 focus:bg-blue-50/50 focus:ring-2 focus:ring-blue-100
                        `}
                      />
                    ))}
                  </div>

                  {/* ── Verify Button ── */}
                  <button
                    type="submit"
                    disabled={submitting || code.length !== 6}
                    className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-[15px] font-semibold text-white shadow-md shadow-blue-600/30 transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/40 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Verifying…
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4" />
                        Verify Email
                      </>
                    )}
                  </button>
                </form>

                {/* ── Countdown Timer ── */}
                <div className="mt-4 flex items-center justify-center gap-1.5 text-[13px] text-gray-500">
                  <Clock className="h-4 w-4 text-gray-400" />
                  Code expires in{" "}
                  <span className="font-semibold text-blue-600">{formatted}</span>
                </div>

                {/* ── Divider ── */}
                <div className="my-5 flex items-center gap-3">
                  <div className="flex-1 border-t border-gray-200" />
                  <span className="text-[12px] font-medium text-gray-400">or</span>
                  <div className="flex-1 border-t border-gray-200" />
                </div>

                {/* ── Resend OTP ── */}
                <p className="text-center text-[13.5px] text-gray-500">
                  Didn't get a code?{" "}
                  <button
                    type="button"
                    onClick={() => setUserId(null)}
                    disabled={seconds > 0}
                    className={`font-semibold transition ${
                      seconds > 0
                        ? "cursor-not-allowed text-gray-400"
                        : "text-blue-600 hover:underline"
                    }`}
                  >
                    Resend code
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════
          FOOTER
      ════════════════════════════════════════════ */}
      <footer className="bg-[#0d1f3c]">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-6 py-8 md:flex-row md:items-center md:justify-between md:gap-0">
          {/* Left: Branding */}
          <div className="flex items-center gap-4">
            {/* Ashoka Pillar */}
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-gray-600 bg-gray-800 p-2">
              <svg viewBox="0 0 48 56" className="h-10 w-auto" fill="none">
                <rect x="20" y="2" width="8" height="30" rx="4" fill="#93C5FD" />
                <rect x="14" y="28" width="20" height="4" rx="2" fill="#93C5FD" />
                <rect x="10" y="32" width="28" height="3" rx="1.5" fill="#93C5FD" />
                <rect x="6" y="35" width="36" height="3" rx="1.5" fill="#93C5FD" />
                <rect x="4" y="38" width="40" height="2.5" rx="1.25" fill="#93C5FD" />
                <circle cx="24" cy="8" r="6" fill="#93C5FD" />
                <circle cx="24" cy="8" r="3.5" fill="#1e3a6e" />
              </svg>
            </div>
            <div>
              <p className="text-[14px] font-bold text-white">
                Official Property Registration Portal
              </p>
              <p className="text-[13px] font-semibold text-blue-400">Government of Bihar</p>
              <p className="text-[11px] text-gray-400">Department of Land Records & Survey</p>
            </div>
          </div>

          {/* Center: Trust Badges */}
          <div className="flex flex-wrap gap-6">
            {FOOTER_BADGES.map(({ icon: Icon, title, sub }) => (
              <div key={title} className="flex items-center gap-2">
                <Icon className="h-5 w-5 text-blue-400" />
                <div>
                  <p className="text-[12px] font-semibold text-white">{title}</p>
                  <p className="text-[11px] text-gray-400">{sub}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Accessibility + Social */}
          <div className="flex flex-col items-end gap-3">
            <div className="flex items-center gap-4 text-[12px] text-gray-400">
              <button className="transition hover:text-white">Accessibility</button>
              <span className="text-gray-600">|</span>
              <button className="transition hover:text-white">Screen Reader</button>
              <span className="text-gray-600">|</span>
              <button className="transition hover:text-white">Skip to Content</button>
            </div>
            <div className="flex items-center gap-2">
              {[
                { Icon: Facebook, label: "Facebook" },
                { Icon: Twitter, label: "Twitter" },
                { Icon: Youtube, label: "YouTube" },
                { Icon: Linkedin, label: "LinkedIn" },
              ].map(({ Icon, label }) => (
                <button
                  key={label}
                  aria-label={label}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-700 bg-gray-800 text-gray-400 transition hover:border-blue-500 hover:bg-blue-600 hover:text-white"
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}