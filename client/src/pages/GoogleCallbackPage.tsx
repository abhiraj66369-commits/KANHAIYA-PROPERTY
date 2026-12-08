import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AxiosError } from "axios";
import { AlertCircle, Loader2 } from "lucide-react";
import { authApi } from "../services/api/authApi";
import { useAuthStore } from "../store/authStore";

export function GoogleCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const [error, setError] = useState<string | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const code = searchParams.get("code");
    const errParam = searchParams.get("error");

    if (errParam) {
      setError(errParam);
      return;
    }

    if (!code) {
      setError("Google login session is missing or expired. Please try again.");
      return;
    }

    authApi
      .exchangeGoogleCode(code)
      .then(({ accessToken, user }) => {
        setSession(user, accessToken);
        navigate("/dashboard", { replace: true });
      })
      .catch((err) => {
        if (err instanceof AxiosError) {
          setError(err.response?.data?.message ?? "Google login failed. Please try again.");
        } else {
          setError("Something went wrong during Google sign-in.");
        }
      });
  }, [searchParams, setSession, navigate]);

  return (
    <div className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        {error ? (
          <>
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h1 className="text-lg font-bold text-slate-900">Google Sign-In Failed</h1>
            <p className="mt-2 text-sm text-slate-600">{error}</p>
            <Link
              to="/login"
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Back to Login
            </Link>
          </>
        ) : (
          <>
            <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-blue-600" />
            <h1 className="text-lg font-bold text-slate-900">Signing you in with Google…</h1>
            <p className="mt-2 text-sm text-slate-500">
              Please wait a moment while we complete your authentication.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

