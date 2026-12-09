import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AxiosError } from "axios";
import {
  UploadCloud,
  User as UserIcon,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  FileText,
  Headphones,
  Mail,
  MapPin,
  Home,
  Building2,
  Hash,
  ChevronDown,
  Camera,
  X,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sun,
  ZoomIn,
  ZoomOut,
  Globe,
} from "lucide-react";
import { authApi } from "../services/api/authApi";
import { useAuthStore } from "../store/authStore";
import { BRANDING } from "../constants/branding";
import { INDIAN_STATES } from "@shared/constants/indianStates";

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

const baseRegisterFields = {
  fullName: z.string().min(2, "Full name is too short"),
  fatherName: z.string().min(2, "Father's name is too short"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  village: z.string().min(2, "Enter your village/town"),
  policeStation: z.string().min(2, "Enter your police station"),
  postOffice: z.string().min(2, "Enter your post office"),
  district: z.string().min(2, "Enter your district"),
  state: z.string().min(1, "Select your state"),
  pincode: z.string().regex(/^\d{6}$/, "Pincode must be exactly 6 digits"),
};

const googleRegisterSchema = z.object({
  ...baseRegisterFields,
  password: z.string().optional(),
  confirmPassword: z.string().optional(),
});

const registerSchema = z
  .object({
    ...baseRegisterFields,
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterForm = z.infer<typeof registerSchema>;

const errClass = "mt-1.5 flex items-center gap-1 text-xs text-red-500";
const labelClass = "mb-1.5 block text-[13px] font-medium text-gray-700";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "100% Secure & Verified",
    desc: "Your data is protected with advanced security",
  },
  {
    icon: FileText,
    title: "Official Government Service",
    desc: "A trusted platform for property registration & land records",
  },
  {
    icon: Clock,
    title: "24x7 Access",
    desc: "Access our services anytime, anywhere",
  },
  {
    icon: Headphones,
    title: "Dedicated Support",
    desc: "We are here to help you at every step",
  },
];

const NAV_LINKS = [
  { label: "Home", icon: Home },
  { label: "Services", hasDropdown: true },
  { label: "Dashboard" },
  { label: "Resources", hasDropdown: true },
  { label: "Help & Support", hasDropdown: true },
  { label: "Contact Us" },
];

export function RegisterPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const googleToken = searchParams.get("googleToken");
  const fromLogin = searchParams.get("from") === "login";
  const [googleProfile, setGoogleProfile] = useState<{
    email: string;
    fullName: string;
    picture: string | null;
  } | null>(null);
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(Boolean(googleToken));
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);

  const isGoogleMode = Boolean(googleToken && googleProfile);
  const activeSchema = useMemo(
    () => (isGoogleMode ? googleRegisterSchema : registerSchema),
    [isGoogleMode]
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({ resolver: zodResolver(activeSchema as typeof registerSchema) });

  useEffect(() => {
    const errParam = searchParams.get("error");
    if (errParam) setServerError(errParam);
  }, [searchParams]);

  useEffect(() => {
    if (!googleToken) {
      setGoogleProfile(null);
      setIsLoadingGoogle(false);
      return;
    }

    let cancelled = false;
    setIsLoadingGoogle(true);
    authApi
      .getGoogleRegisterProfile(googleToken)
      .then((profile) => {
        if (cancelled) return;
        setGoogleProfile(profile);
        setValue("email", profile.email, { shouldValidate: false });
        setValue("fullName", profile.fullName, { shouldValidate: false });
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof AxiosError) {
          setServerError(
            err.response?.data?.message ??
              "Google registration session expired. Please try again."
          );
        } else {
          setServerError("Google registration session expired. Please try again.");
        }
        setGoogleProfile(null);
        setSearchParams({}, { replace: true });
      })
      .finally(() => {
        if (!cancelled) setIsLoadingGoogle(false);
      });

    return () => {
      cancelled = true;
    };
  }, [googleToken, setValue, setSearchParams]);

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setPhotoError(null);
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoError("Only JPG, PNG, or WEBP images are allowed");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError(
        `Photo must be under 2MB (this one is ${Math.ceil(file.size / 1024)}KB).`
      );
      return;
    }
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  function handleRemovePhoto() {
    setPhoto(null);
    setPhotoPreview(null);
    setPhotoError(null);
  }

  async function onSubmit(values: RegisterForm) {
    setServerError(null);
    try {
      if (isGoogleMode && googleToken) {
        const { accessToken, user } = await authApi.registerWithGoogle({
          googleToken,
          fullName: values.fullName,
          fatherName: values.fatherName,
          phone: values.phone,
          village: values.village,
          policeStation: values.policeStation,
          postOffice: values.postOffice,
          district: values.district,
          state: values.state,
          pincode: values.pincode,
          photo,
        });
        setSession(user, accessToken);
        navigate("/dashboard", { replace: true });
        return;
      }

      const { userId, email } = await authApi.register({ ...values, photo });
      navigate("/verify-otp", { state: { userId, email, purpose: "EMAIL_VERIFY" } });
    } catch (err) {
      if (err instanceof AxiosError) {
        setServerError(
          err.response?.data?.message ?? "Registration failed. Please try again."
        );
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    }
  }

  const inputBase =
    "h-[46px] w-full rounded-lg border border-gray-200 bg-white px-4 text-[13px] text-gray-900 placeholder:text-gray-400 transition-all duration-150 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 hover:border-gray-300";
  const inputWithIcon = `${inputBase} pl-10`;

  return (
    <div className="min-h-screen bg-[#f0f4ff] font-['Inter',sans-serif]">
      {/* ═══════════════════════════════════════
          TOP GOVERNMENT HEADER
      ═══════════════════════════════════════ */}
      <div className="bg-[#0a1628] px-4">
        <div className="mx-auto flex h-10 max-w-[1400px] items-center justify-between">
          {/* Left: Govt branding */}
          <div className="flex items-center gap-3">
            {/* Indian Flag inline SVG */}
            
            <span className="text-[11px] font-medium text-gray-300">भारत सरकार</span>
            <span className="text-gray-600">|</span>
            <span className="text-[11px] font-medium text-gray-300">Government of India</span>
          </div>

          {/* Right: Contact + Accessibility */}
          <div className="flex items-center gap-5">
            <a
              href={`tel:+91${BRANDING.phone}`}
              className="flex items-center gap-1.5 text-[11px] text-gray-300 transition hover:text-white"
            >
              <Phone className="h-3 w-3" />
              {BRANDING.phoneDisplay}
            </a>
            <a
              href={`mailto:${BRANDING.email}`}
              className="flex items-center gap-1.5 text-[11px] text-gray-300 transition hover:text-white"
            >
              <Mail className="h-3 w-3" />
              {BRANDING.email}
            </a>
            <div className="flex items-center gap-1 border-l border-gray-700 pl-4">
              <button className="flex h-6 w-6 items-center justify-center rounded text-[10px] font-semibold text-gray-400 transition hover:bg-gray-700 hover:text-white">
                A-
              </button>
              <button className="flex h-6 w-6 items-center justify-center rounded text-[11px] font-semibold text-gray-400 transition hover:bg-gray-700 hover:text-white">
                A
              </button>
              <button className="flex h-6 w-6 items-center justify-center rounded text-[12px] font-semibold text-gray-400 transition hover:bg-gray-700 hover:text-white">
                A+
              </button>
              <button className="ml-1 flex h-6 w-6 items-center justify-center rounded text-gray-400 transition hover:bg-gray-700 hover:text-white">
                <Sun className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════
          NAVBAR
      ═══════════════════════════════════════ */}
      
      {/* ═══════════════════════════════════════
          MAIN CONTENT
      ═══════════════════════════════════════ */}
      <div className="mx-auto flex max-w-[1400px] gap-0 px-4 py-8 xl:px-6">
        {/* ═══════════════════════════════════════
            LEFT PANEL
        ═══════════════════════════════════════ */}
        <div
          className="hidden w-[340px] shrink-0 flex-col rounded-l-2xl xl:flex"
          style={{
            background: "linear-gradient(160deg, #dce8ff 0%, #e8f0fe 40%, #c7d9ff 100%)",
          }}
        >
          <div className="flex flex-1 flex-col px-8 pb-0 pt-10">
            {/* Heading */}
            <div>
              <h1 className="text-[32px] font-bold leading-tight text-gray-900">
                Create your
                <br />
                <span className="text-blue-700">KANHAIYA</span> account
              </h1>
              {/* Yellow underline accent */}
              <div className="mt-3 h-1 w-10 rounded-full bg-yellow-400" />
            </div>

            {/* Subtitle */}
            <p className="mt-5 text-[13px] leading-relaxed text-gray-600">
              Register to access property registration services with ease and security
            </p>

            {/* Feature List */}
            <div className="mt-8 flex flex-col gap-5">
              {FEATURES.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-blue-200 bg-white shadow-sm">
                    <Icon className="h-4.5 w-4.5 text-blue-600" style={{ height: "18px", width: "18px" }} />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-blue-700">{title}</p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-gray-500">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Spacer before illustration */}
            <div className="flex-1" />
          </div>

          {/* Government Building Illustration */}
          <div className="relative mt-6 overflow-hidden rounded-bl-2xl">
            <svg
              viewBox="0 0 340 240"
              className="w-full"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Sky background */}
              <rect width="340" height="240" fill="url(#skyGrad)" />

              {/* Clouds */}
              <ellipse cx="60" cy="40" rx="30" ry="12" fill="white" fillOpacity="0.5" />
              <ellipse cx="85" cy="35" rx="20" ry="10" fill="white" fillOpacity="0.4" />
              <ellipse cx="270" cy="50" rx="25" ry="10" fill="white" fillOpacity="0.4" />

              {/* Small birds */}
              <path d="M200 30 Q204 26 208 30" stroke="#6B9FE4" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <path d="M215 22 Q219 18 223 22" stroke="#6B9FE4" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <path d="M230 35 Q234 31 238 35" stroke="#6B9FE4" strokeWidth="1.5" fill="none" strokeLinecap="round" />

              {/* Indian Flag pole */}
              <rect x="155" y="60" width="1.5" height="50" fill="#4B73B8" />
              {/* Flag */}
              <rect x="157" y="60" width="18" height="5" fill="#FF9933" />
              <rect x="157" y="65" width="18" height="5" fill="white" />
              <rect x="157" y="70" width="18" height="5" fill="#138808" />
              <circle cx="166" cy="65" r="2" fill="#000080" fillOpacity="0.6" />

              {/* Main dome building */}
              {/* Base steps */}
              <rect x="40" y="195" width="260" height="6" rx="1" fill="#B8CCE8" />
              <rect x="50" y="189" width="240" height="6" rx="1" fill="#BFCFE8" />
              <rect x="60" y="183" width="220" height="6" rx="1" fill="#C5D3EA" />

              {/* Main building body */}
              <rect x="70" y="140" width="200" height="48" fill="#C9D9EE" />

              {/* Columns */}
              {[85, 105, 125, 145, 175, 195, 215, 235].map((x) => (
                <rect key={x} x={x} y="145" width="6" height="43" rx="3" fill="#B0C4DE" />
              ))}

              {/* Arched windows */}
              {[92, 122, 162, 202, 222].map((x) => (
                <g key={x}>
                  <rect x={x} y="158" width="14" height="20" rx="7" fill="#8FADD4" fillOpacity="0.6" />
                </g>
              ))}

              {/* Center archway */}
              <rect x="148" y="158" width="44" height="30" rx="6" fill="#7A9DC4" fillOpacity="0.5" />

              {/* Dome base */}
              <rect x="100" y="120" width="140" height="22" rx="4" fill="#BFCFE8" />

              {/* Dome */}
              <ellipse cx="170" cy="110" rx="60" ry="40" fill="#C2D2EC" />
              <ellipse cx="170" cy="108" rx="52" ry="34" fill="#CCDAF0" />
              <ellipse cx="170" cy="106" rx="44" ry="28" fill="#D4E1F4" />

              {/* Dome top finial */}
              <rect x="168" y="72" width="4" height="18" fill="#B0C4DE" />
              <ellipse cx="170" cy="72" rx="5" ry="4" fill="#B0C4DE" />

              {/* Side wings */}
              <rect x="20" y="158" width="60" height="30" fill="#C0D0EA" />
              <rect x="260" y="158" width="60" height="30" fill="#C0D0EA" />

              {/* Side columns */}
              {[26, 38, 50].map((x) => (
                <rect key={x} x={x} y="162" width="5" height="26" rx="2.5" fill="#AABDDB" />
              ))}
              {[266, 278, 290, 302].map((x) => (
                <rect key={x} x={x} y="162" width="5" height="26" rx="2.5" fill="#AABDDB" />
              ))}

              {/* Trees */}
              <rect x="22" y="175" width="4" height="20" fill="#7A9DC4" fillOpacity="0.6" />
              <ellipse cx="24" cy="170" rx="10" ry="12" fill="#6B97BE" fillOpacity="0.5" />
              <rect x="308" y="175" width="4" height="20" fill="#7A9DC4" fillOpacity="0.6" />
              <ellipse cx="310" cy="170" rx="10" ry="12" fill="#6B97BE" fillOpacity="0.5" />

              {/* Ground */}
              <rect x="0" y="201" width="340" height="39" fill="#B8CCDF" fillOpacity="0.4" />

              <defs>
                <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D6E4F8" />
                  <stop offset="100%" stopColor="#C5D8F4" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* ═══════════════════════════════════════
            RIGHT PANEL — REGISTRATION FORM
        ═══════════════════════════════════════ */}
        <div className="flex-1 rounded-2xl bg-white shadow-xl shadow-blue-900/10 xl:rounded-l-none xl:rounded-r-2xl">
          <div className="px-6 py-8 sm:px-10 sm:py-10">
            {/* Server Error */}
            {serverError && (
              <div
                className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                role="alert"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                {serverError}
              </div>
            )}

            {/* Google Auth Banner / Button */}
            {isLoadingGoogle ? (
              <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
                Loading your Google account details…
              </div>
            ) : isGoogleMode && googleProfile ? (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
                <div className="flex items-start gap-2.5 text-sm text-green-800">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                  <div>
                    <p className="font-semibold">
                      Google Account Verified ({googleProfile.email})
                    </p>
                    <p className="text-xs text-green-700">
                      {fromLogin
                        ? "Your Google account isn't registered yet. Please complete the registration form below to create your account."
                        : "Please complete your personal and address details below to finish creating your account."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setGoogleProfile(null);
                    setValue("email", "");
                    setSearchParams({}, { replace: true });
                  }}
                  className="text-xs font-semibold text-green-700 underline hover:text-green-900"
                >
                  Use another email
                </button>
              </div>
            ) : (
              <div className="mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setServerError(null);
                    window.location.href = authApi.getGoogleAuthUrl("register");
                  }}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-gray-200 bg-white py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
                >
                  <svg viewBox="0 0 48 48" className="h-5 w-5" xmlns="http://www.w3.org/2000/svg">
                    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.1 8 3.1l5.7-5.7C34.6 6 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z" />
                    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.9 1.1 8 3.1l5.7-5.7C34.6 6 29.6 4 24 4c-7.4 0-13.9 4-17.4 10z" />
                    <path fill="#4CAF50" d="M24 44c5.5 0 10.4-1.9 14.2-5.1l-6.6-5.4C29.5 35 26.9 36 24 36c-5.3 0-9.7-3.4-11.3-8.1l-6.6 5.1C9.9 39.9 16.4 44 24 44z" />
                    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.5l6.6 5.4C41.5 35.9 44 30.4 44 24c0-1.2-.1-2.4-.4-3.5z" />
                  </svg>
                  Continue with Google (Fill Form to Register)
                </button>
                <div className="mt-4 flex items-center">
                  <div className="h-px flex-1 bg-gray-200" />
                  <span className="mx-3 text-xs text-gray-400">or register with email &amp; password</span>
                  <div className="h-px flex-1 bg-gray-200" />
                </div>
              </div>
            )}

            <form
              id="registerForm"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-0"
            >
              {/* ─────────────────────────────────────
                  SECTION 1: PERSONAL INFORMATION
              ───────────────────────────────────── */}
              <div className="mb-8">
                {/* Section Header */}
                <div className="mb-6 flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
                    <UserIcon className="h-4 w-4" />
                  </div>
                  <h2 className="text-[13px] font-bold uppercase tracking-widest text-blue-700">
                    Personal Information
                  </h2>
                </div>

                {/* Personal Info Grid + Photo Upload */}
                <div className="flex gap-6">
                  {/* Left: form fields */}
                  <div className="flex-1">
                    <div className="grid grid-cols-2 gap-4">
                      {/* Full Name */}
                      <div>
                        <label className={labelClass}>
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                          <input
                            {...register("fullName")}
                            placeholder="Enter your full name"
                            className={inputWithIcon}
                          />
                        </div>
                        {errors.fullName && (
                          <p className={errClass}>
                            <AlertCircle className="h-3 w-3 shrink-0" />
                            {errors.fullName.message}
                          </p>
                        )}
                      </div>

                      {/* Father's Name */}
                      <div>
                        <label className={labelClass}>
                          Father's Name <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                          <input
                            {...register("fatherName")}
                            placeholder="Enter your father's name"
                            className={inputWithIcon}
                          />
                        </div>
                        {errors.fatherName && (
                          <p className={errClass}>
                            <AlertCircle className="h-3 w-3 shrink-0" />
                            {errors.fatherName.message}
                          </p>
                        )}
                      </div>

                      {/* Email */}
                      <div>
                        <label className={labelClass}>
                          Email Address <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                          <input
                            type="email"
                            readOnly={isGoogleMode}
                            {...register("email")}
                            placeholder="Enter your email address"
                            className={`${inputWithIcon} ${isGoogleMode ? "cursor-not-allowed bg-gray-50 text-gray-600" : ""}`}
                          />
                        </div>
                        {errors.email && (
                          <p className={errClass}>
                            <AlertCircle className="h-3 w-3 shrink-0" />
                            {errors.email.message}
                          </p>
                        )}
                      </div>

                      {/* Phone */}
                      <div>
                        <label className={labelClass}>
                          Phone Number <span className="text-red-500">*</span>
                        </label>
                        <div className="flex gap-2">
                          {/* Country code */}
                          <div className="flex h-[46px] items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-[13px] font-medium text-gray-700 shadow-sm">
                            +91
                            <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                          </div>
                          <div className="relative flex-1">
                            <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                              {...register("phone")}
                              placeholder="Enter 10-digit mobile number"
                              className={inputWithIcon}
                            />
                          </div>
                        </div>
                        {errors.phone && (
                          <p className={errClass}>
                            <AlertCircle className="h-3 w-3 shrink-0" />
                            {errors.phone.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Photo Upload */}
                  <div className="w-[180px] shrink-0">
                    <label className={labelClass}>
                      Upload Photo{" "}
                      <span className="font-normal text-gray-400">(optional)</span>
                    </label>

                    <div className="relative">
                      <label
                        htmlFor="photo"
                        className="group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/40 p-4 text-center transition hover:border-blue-400 hover:bg-blue-50"
                        style={{ minHeight: "160px" }}
                      >
                        {photoPreview ? (
                          <>
                            <img
                              src={photoPreview}
                              alt="Profile preview"
                              className="mx-auto h-20 w-20 rounded-full object-cover shadow-md ring-2 ring-blue-200"
                            />
                            <span className="mt-2 text-[11px] font-medium text-blue-600">
                              Photo selected
                            </span>
                          </>
                        ) : (
                          <>
                            {/* Avatar placeholder circle */}
                            <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-100">
                              <UserIcon className="h-10 w-10 text-blue-300" />
                              {/* Camera badge */}
                              <div className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-blue-600 shadow">
                                <Camera className="h-3.5 w-3.5 text-white" />
                              </div>
                            </div>
                            <p className="mt-3 text-[12px] font-medium text-blue-600">
                              Click or drag to upload
                            </p>
                            <p className="mt-1 text-[11px] text-gray-400">
                              JPG, PNG, WEBP (Max. 2MB)
                            </p>
                          </>
                        )}
                      </label>

                      {/* Remove button */}
                      {photoPreview && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow transition hover:bg-red-600"
                          aria-label="Remove photo"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <input
                      id="photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                    {photoError && (
                      <p className={errClass + " mt-1.5"}>
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        {photoError}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* ─────────────────────────────────────
                  SECTION 2: ADDRESS INFORMATION
              ───────────────────────────────────── */}
              <div className="mb-8 border-t border-gray-100 pt-8">
                {/* Section Header */}
                <div className="mb-6 flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <h2 className="text-[13px] font-bold uppercase tracking-widest text-blue-700">
                    Address Information
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Village / Town */}
                  <div>
                    <label className={labelClass}>
                      Village / Town <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Home className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        {...register("village")}
                        placeholder="Enter village or town"
                        className={inputWithIcon}
                      />
                    </div>
                    {errors.village && (
                      <p className={errClass}>
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        {errors.village.message}
                      </p>
                    )}
                  </div>

                  {/* Police Station */}
                  <div>
                    <label className={labelClass}>
                      Police Station <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <ShieldCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        {...register("policeStation")}
                        placeholder="Enter police station"
                        className={inputWithIcon}
                      />
                    </div>
                    {errors.policeStation && (
                      <p className={errClass}>
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        {errors.policeStation.message}
                      </p>
                    )}
                  </div>

                  {/* Post Office */}
                  <div>
                    <label className={labelClass}>
                      Post Office <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        {...register("postOffice")}
                        placeholder="Enter post office"
                        className={inputWithIcon}
                      />
                    </div>
                    {errors.postOffice && (
                      <p className={errClass}>
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        {errors.postOffice.message}
                      </p>
                    )}
                  </div>

                  {/* District */}
                  <div>
                    <label className={labelClass}>
                      District <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        {...register("district")}
                        placeholder="Enter district"
                        className={inputWithIcon}
                      />
                    </div>
                    {errors.district && (
                      <p className={errClass}>
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        {errors.district.message}
                      </p>
                    )}
                  </div>

                  {/* State */}
                  <div>
                    <label className={labelClass}>
                      State <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <select
                        {...register("state")}
                        defaultValue=""
                        className={`${inputWithIcon} appearance-none pr-9`}
                      >
                        <option value="" disabled>
                          Select State
                        </option>
                        {INDIAN_STATES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    {errors.state && (
                      <p className={errClass}>
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        {errors.state.message}
                      </p>
                    )}
                  </div>

                  {/* Pincode */}
                  <div>
                    <label className={labelClass}>
                      Pincode <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        {...register("pincode")}
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="Enter pincode"
                        className={inputWithIcon}
                      />
                    </div>
                    {errors.pincode && (
                      <p className={errClass}>
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        {errors.pincode.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* ─────────────────────────────────────
                  SECTION 3: SECURITY INFORMATION
              ───────────────────────────────────── */}
              {!isGoogleMode && (
              <div className="mb-8 border-t border-gray-100 pt-8">
                {/* Section Header */}
                <div className="mb-6 flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
                    <Lock className="h-4 w-4" />
                  </div>
                  <h2 className="text-[13px] font-bold uppercase tracking-widest text-blue-700">
                    Security Information
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Password */}
                  <div>
                    <label className={labelClass}>
                      Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        {...register("password")}
                        placeholder="Create a strong password"
                        className={`${inputWithIcon} pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-600"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className={errClass}>
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        {errors.password.message}
                      </p>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className={labelClass}>
                      Confirm Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        {...register("confirmPassword")}
                        placeholder="Confirm your password"
                        className={`${inputWithIcon} pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-600"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className={errClass}>
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        {errors.confirmPassword.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Password hint */}
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                  <p className="text-[12px] text-green-700">
                    Password must be at least 8 characters long and include uppercase, lowercase,
                    number and special character.
                  </p>
                </div>
              </div>
              )}

              {/* Terms & Conditions */}
              <div className="mb-6">
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-[13px] text-gray-600">
                    I agree to the{" "}
                    <Link
                      to="/terms"
                      className="font-medium text-blue-600 hover:underline"
                    >
                      Terms & Conditions
                    </Link>{" "}
                    and{" "}
                    <Link
                      to="/privacy"
                      className="font-medium text-blue-600 hover:underline"
                    >
                      Privacy Policy
                    </Link>
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || Boolean(photoError)}
                className="flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-blue-600 text-[15px] font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/40 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="h-5 w-5 animate-spin text-white"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Creating account…
                  </>
                ) : (
                  <>
                    <UserIcon className="h-5 w-5" />
                    Create Account
                  </>
                )}
              </button>

              {/* Login link */}
              <p className="mt-5 text-center text-[13px] text-gray-500">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Login here
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════
          MOBILE: sticky submit bar
      ═══════════════════════════════════════ */}
      <div
        className="fixed inset-x-0 bottom-0 z-20 border-t border-gray-100 bg-white/95 px-4 pt-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur-sm xl:hidden"
        style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
      >
        <button
          type="submit"
          form="registerForm"
          disabled={isSubmitting || Boolean(photoError)}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <UserIcon className="h-4 w-4" />
          {isSubmitting ? "Creating account…" : "Create Account"}
        </button>
      </div>
    </div>
  );
}