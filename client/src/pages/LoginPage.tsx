import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Clock,
  FileText,
  LogIn,
} from "lucide-react";
import { authApi } from "../services/api/authApi";
import { useAuthStore } from "../store/authStore";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
type LoginForm = z.infer<typeof loginSchema>;

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Secure Access",
    description: "Your data is protected with advanced security",
  },
  {
    icon: Clock,
    title: "Quick & Easy",
    description: "Simple process to get started in minutes",
  },
  {
    icon: FileText,
    title: "All Services Access",
    description: "Access all property services in one place",
  },
];

function EmblemIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M24 3 5 9v10c0 12 8 20.5 19 26 11-5.5 19-14 19-26V9L24 3Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M24 30V17M24 17c-3.2 0-5.8-2.6-5.8-5.8 0 3.2 2.6 4.6 5.8 4.6s5.8-1.4 5.8-4.6c0 3.2-2.6 5.8-5.8 5.8Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M17 25c1.6 1.6 4.2 2.6 7 2.6s5.4-1 7-2.6M15.5 30c2 2.2 5.2 3.6 8.5 3.6s6.5-1.4 8.5-3.6"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.1 8 3.1l5.7-5.7C34.6 6 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.9 1.1 8 3.1l5.7-5.7C34.6 6 29.6 4 24 4c-7.4 0-13.9 4-17.4 10z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.5 0 10.4-1.9 14.2-5.1l-6.6-5.4C29.5 35 26.9 36 24 36c-5.3 0-9.7-3.4-11.3-8.1l-6.6 5.1C9.9 39.9 16.4 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.5l6.6 5.4C41.5 35.9 44 30.4 44 24c0-1.2-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

export function LoginPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((s) => s.setSession);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginForm) {
    setServerError(null);
    try {
      const { accessToken, user } = await authApi.login(
        values.email,
        values.password
      );
      setSession(user, accessToken);
      const redirectTo =
        (location.state as { from?: Location })?.from?.pathname ?? "/dashboard";
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err instanceof AxiosError) {
        setServerError(
          err.response?.data?.message ?? "Login failed. Please try again."
        );
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    }
  }

  async function handleGoogleLogin() {
    setServerError(null);
    setIsGoogleLoading(true);
    try {
      const { accessToken, user } = await authApi.loginWithGoogle();
      setSession(user, accessToken);
      const redirectTo =
        (location.state as { from?: Location })?.from?.pathname ?? "/dashboard";
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err instanceof AxiosError) {
        setServerError(
          err.response?.data?.message ??
            "Google sign-in failed. Please try again."
        );
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    } finally {
      setIsGoogleLoading(false);
    }
  }

  return (
    /* ── Outer wrapper: full viewport height minus navbar (72px) ── */
    <div
      className="relative isolate w-full overflow-hidden"
      style={{ height: "calc(100vh - 72px)", minHeight: "680px" }}
    >
      {/* ── Background image – covers the entire hero, no crop, no zoom ── */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "url('https://res.cloudinary.com/xk4jdoao/image/upload/v1784773574/ChatGPT_Image_Jul_23_2026_07_55_59_AM_qgpfx9.png')",
          backgroundSize: "cover",
          backgroundPosition: "center top",
          backgroundRepeat: "no-repeat",
        }}
      />

      {/* ── White gradient overlay – only behind left content, very soft ── */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "",
        }}
      />

      {/* ── Content grid ── */}
      <div className="relative z-10 h-full w-full">
        {/* ============================================================
            LEFT PANEL
        ============================================================ */}
        <div className="flex h-full flex-col justify-center px-12 pb-10 pt-10 lg:w-[58%] xl:pl-44 xl:pr-20">
          {/* Logo / Branding */}
          <div className="flex items-center gap-3">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-blue-700 bg-white"
              style={{ padding: "6px" }}
            >
              <EmblemIcon className="h-full w-full text-blue-700" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold leading-none tracking-wide text-blue-700">
                KANHAIYA
              </h2>
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-900">
                Property Registration Portal
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-800">
                बिहार सरकार{" "}
                <span className="mx-1 text-slate-500">|</span>{" "}
                Govenment of Bihar
              </p>
            </div>
          </div>

          {/* Welcome heading */}
          <div className="mt-10">
            <h1 className="text-[56px] font-black leading-[1.05] tracking-tight text-slate-900">
              Welcome Back!
            </h1>
            <p className="mt-3 max-w-[420px] text-[15px] leading-relaxed text-slate-800">
              Login to your account to access property registration,
              <br />
              land records, rate calculator and more services.
            </p>
          </div>

          {/* Feature cards */}
          <div className="mt-8 flex flex-wrap gap-3">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="flex items-start gap-2.5 rounded-2xl bg-white/80 px-3 py-3 shadow-sm backdrop-blur-sm"
                style={{ width: "178px" }}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100">
                  <Icon className="h-[18px] w-[18px] text-blue-600" />
                </div>
                <div>
                  <p className="text-[13px] font-bold leading-snug text-slate-900">
                    {title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ============================================================
            RIGHT PANEL – Login Card
            Absolutely positioned to right edge, vertically centered
        ============================================================ */}
        <div
          className="absolute right-8 top-1/2 -translate-y-1/2"
          style={{ width: "440px" }}
        >
          <div
            className="w-full rounded-3xl bg-white shadow-2xl"
            style={{ padding: "0px 36px 11px" }}
          >
            {/* Avatar icon */}
            <div className="flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                <User className="h-7 w-7 text-blue-500" />
              </div>
            </div>

            {/* Title */}
            <h1 className="mt-4 text-center text-[22px] font-bold leading-tight text-slate-900">
              Login to your account
            </h1>
            <p className="mt-1 text-center text-sm text-slate-400">
              Enter your credentials to continue
            </p>

            {/* Secure Login banner */}
            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-green-50 px-4 py-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100">
                <ShieldCheck className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-green-800">Secure Login</p>
                <p className="text-xs text-green-700">
                  Your information is safe with us
                </p>
              </div>
            </div>

            {/* Server error */}
            {serverError && (
              <div
                className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
                role="alert"
              >
                {serverError}
              </div>
            )}

            {/* Form */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-5 space-y-4"
              noValidate
            >
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Email Address / Mobile Number{" "}
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                    <User className="h-[15px] w-[15px]" />
                  </span>
                  <input
                    id="email"
                    type="text"
                    autoComplete="email"
                    placeholder="Enter email address or mobile number"
                    {...register("email")}
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                    aria-invalid={Boolean(errors.email)}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                    <Lock className="h-[15px] w-[15px]" />
                  </span>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter password"
                    {...register("password")}
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                    aria-invalid={Boolean(errors.password)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.password.message}
                  </p>
                )}

                {/* Forgot password – right-aligned */}
                <div className="mt-2 flex justify-end">
                  <Link
                    to="/forgot-password"
                    className="text-sm font-medium text-blue-600 hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>
              </div>

              {/* Remember me */}
              <div className="flex items-center gap-2">
                <input
                  id="rememberMe"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                />
                <label
                  htmlFor="rememberMe"
                  className="text-sm text-slate-700"
                >
                  Remember me
                </label>
              </div>

              {/* Login button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" />
                {isSubmitting ? "Signing in…" : "Login"}
              </button>
            </form>

            {/* Divider */}
            <div className="mt-5 flex items-center">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="mx-3 text-xs text-slate-400">
                or continue with
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Google button */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isGoogleLoading}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
            >
              <GoogleIcon className="h-5 w-5" />
              {isGoogleLoading ? "Connecting…" : "Continue with Google"}
            </button>

            {/* Register link */}
            <p className="mt-5 text-center text-sm text-slate-600">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-blue-600 hover:underline"
              >
                Register Now
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
