import { useMemo, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { AxiosError } from "axios";
import {
  Activity,
  ArrowRight,
  Bell,
  Briefcase,
  Building2,
  Calculator,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  Download,
  Eye,
  FileEdit,
  FileText,
  Globe,
  Hammer,
  History,
  Landmark,
  Layers,
  Map as MapIcon,
  MessageSquareText,
  Plus,
  RefreshCw,
  RotateCw,
  Ruler,
  Scale,
  Search,
  UserPlus,
  X,
  Zap,
} from "lucide-react";
import { dashboardApi } from "../services/api/dashboardApi";
import {
  landingApi,
  type EnquiryType,
  type PropertyEnquiryRecord,
  type ServiceOffering,
} from "../services/api/landingApi";
import { StatusBadge } from "../components/common/cards/StatusBadge";
import { useCurrentUser } from "../store/authStore";
import { FALLBACK_LANDING_SERVICES } from "../constants/landingDefaults";
import { BIHAR_DISTRICTS } from "../constants/biharDistricts";
import { AvailabilityBadge } from "../components/landing/LandingSolutionsAndDiscovery";

const ENQUIRY_STATUS_COLORS: Record<string, string> = {
  NEW: "bg-blue-50 text-blue-700 border-blue-200",
  CONTACTED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  UNDER_REVIEW: "bg-amber-50 text-amber-800 border-amber-200",
  IN_PROGRESS: "bg-purple-50 text-purple-700 border-purple-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CLOSED: "bg-slate-100 text-slate-600 border-slate-200",
};

function inferEnquiryType(service: ServiceOffering): EnquiryType {
  if (service.category === "construction" || service.slug.includes("construction")) {
    return "CONSTRUCTION";
  }
  if (service.slug.includes("survey")) return "SURVEY_AMIN";
  if (service.slug.includes("registration")) return "DOCUMENTATION";
  if (service.slug.includes("buying") || service.slug.includes("real-estate")) {
    return "BUY_SELL_RENT";
  }
  return "GENERAL_CONSULTATION";
}

export function DashboardPage() {
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  const { data: userStats } = useQuery({
    queryKey: ["dashboard", "me"],
    queryFn: dashboardApi.me,
  });

  const [activeTab, setActiveTab] = useState<"services" | "history" | "applications">(
    "services",
  );
  const [serviceFilter, setServiceFilter] = useState<"all" | "solutions" | "construction">(
    "all",
  );

  // Authenticated Service Request Modal State
  const [modalService, setModalService] = useState<ServiceOffering | null>(null);
  const userProfile = userStats?.userProfile;
  const [reqDistrict, setReqDistrict] = useState(
    userProfile?.district || "Lakhisarai",
  );
  const [reqLocality, setReqLocality] = useState("");
  const [reqMobile, setReqMobile] = useState(
    (userProfile?.phone || "").replace(/[\s-]/g, "").replace(/^(\+91|91)/, ""),
  );
  const [reqPropertyType, setReqPropertyType] = useState("Residential plot");
  const [reqBudget, setReqBudget] = useState("₹10 Lakh – ₹25 Lakh");
  const [reqPreferredContact, setReqPreferredContact] = useState<
    "Call" | "WhatsApp" | "Email"
  >("Call");
  const [reqDetails, setReqDetails] = useState("");
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqFeedback, setReqFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const applications = userStats?.recentApplications ?? [];
  const enquiries = userStats?.enquiries ?? [];
  const activityLogs = userStats?.activityLogs ?? [];
  const landSearches = userStats?.landRecordSearches ?? [];
  const supportTickets = userStats?.supportTickets ?? [];
  const notifications = userStats?.notifications ?? [];
  const services =
    userStats?.services && userStats.services.length > 0
      ? userStats.services
      : FALLBACK_LANDING_SERVICES;

  const filteredServices = useMemo(() => {
    if (serviceFilter === "all") return services;
    return services.filter((s) => s.category === serviceFilter);
  }, [services, serviceFilter]);

  const approvedCount = applications.filter((a) =>
    ["APPROVED", "CERTIFICATE_GENERATED", "COMPLETED"].includes(a.status),
  ).length;
  const activeEnquiryCount = enquiries.filter(
    (e) => !["COMPLETED", "CLOSED"].includes(e.status),
  ).length;
  const totalHistoryCount =
    enquiries.length + applications.length + activityLogs.length + landSearches.length + supportTickets.length;

  const now = new Date();
  const formattedDate = `${now.toLocaleDateString("en-GB", { day: "2-digit" })} ${now.toLocaleDateString(
    "en-US",
    { month: "long" },
  )} ${now.getFullYear()}, ${now.toLocaleDateString("en-US", { weekday: "long" })}`;

  const openRequestModal = (svc?: ServiceOffering) => {
    setReqFeedback(null);
    setReqDistrict(userProfile?.district || "Lakhisarai");
    setReqMobile(
      (userProfile?.phone || "").replace(/[\s-]/g, "").replace(/^(\+91|91)/, ""),
    );
    setModalService(svc ?? services[0]);
  };

  async function handleSubmitServiceRequest(e: FormEvent) {
    e.preventDefault();
    if (!modalService || !user) return;
    setReqSubmitting(true);
    setReqFeedback(null);
    try {
      const resp = await landingApi.submitEnquiry({
        enquiryType: inferEnquiryType(modalService),
        fullName: user.fullName,
        mobile: reqMobile,
        email: user.email,
        district: reqDistrict,
        locality: reqLocality || undefined,
        propertyType: reqPropertyType,
        budgetRange: reqBudget,
        serviceCategory: modalService.title,
        preferredContact: reqPreferredContact,
        requirementText: reqDetails,
        consentAccepted: true,
      });
      setReqFeedback({
        type: "ok",
        text:
          resp.message ||
          "Request saved to your Client History and routed to Admin Desk!",
      });
      setReqDetails("");
      setReqLocality("");
      queryClient.invalidateQueries({ queryKey: ["dashboard", "me"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["admin-landing-cms"] });
    } catch (err) {
      setReqFeedback({
        type: "err",
        text:
          err instanceof AxiosError
            ? err.response?.data?.message ?? "Could not submit service request."
            : "Could not submit service request.",
      });
    } finally {
      setReqSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Hero Welcome Banner */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#1E40AF] p-6 text-white shadow-lg sm:p-8"
        >
          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-200 backdrop-blur">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {formattedDate}
                {userProfile?.district ? ` · ${userProfile.district}, Bihar` : ""}
              </div>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Welcome back, {user?.fullName}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-200">
                Access every KANHAIYA PROPERTY service after login, submit requirements directly to our Admin Desk, and track your full application & enquiry history in real time.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openRequestModal(services[0])}
                className="inline-flex items-center gap-2 rounded-xl bg-[#C9A66B] px-5 py-2.5 text-sm font-bold text-[#0F172A] shadow-md transition hover:bg-[#d8b882] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Request Any Service
              </button>
              <Link
                to="/property-registration"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#0F172A] shadow-md transition hover:bg-blue-50"
              >
                <FileText className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                Register Property
              </Link>
              <Link
                to="/e-services/track-application"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                <RotateCw className="h-4 w-4" aria-hidden="true" />
                Response Tracker
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Genuine Client Account Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Briefcase}
            label="Property Services Available"
            sublabel="All Home services unlocked"
            value={services.length}
            tone="blue"
            onClick={() => setActiveTab("services")}
          />
          <StatCard
            icon={ClipboardList}
            label="My Service Enquiries"
            sublabel={`${activeEnquiryCount} active · ${enquiries.length} total`}
            value={enquiries.length}
            tone="indigo"
            onClick={() => setActiveTab("history")}
          />
          <StatCard
            icon={FileText}
            label="Property Registrations"
            sublabel={`${approvedCount} approved filings`}
            value={applications.length}
            tone="emerald"
            onClick={() => setActiveTab("applications")}
          />
          <StatCard
            icon={History}
            label="Recorded History Events"
            sublabel="Enquiries, searches & alerts"
            value={totalHistoryCount}
            tone="amber"
            onClick={() => setActiveTab("history")}
          />
        </div>

        {/* Workspace Tab Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("services")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === "services"
                  ? "bg-[#2563EB] text-white shadow-xs"
                  : "bg-white border border-[#E2E8F0] text-[#0F172A] hover:border-[#2563EB]"
              }`}
            >
              <Layers className="h-4 w-4" />
              <span>All Property Services ({services.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("history")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === "history"
                  ? "bg-[#2563EB] text-white shadow-xs"
                  : "bg-white border border-[#E2E8F0] text-[#0F172A] hover:border-[#2563EB]"
              }`}
            >
              <History className="h-4 w-4" />
              <span>My Enquiries &amp; History ({enquiries.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("applications")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === "applications"
                  ? "bg-[#2563EB] text-white shadow-xs"
                  : "bg-white border border-[#E2E8F0] text-[#0F172A] hover:border-[#2563EB]"
              }`}
            >
              <FileText className="h-4 w-4" />
              <span>Property Filings ({applications.length})</span>
            </button>
          </div>

          <Link
            to="/profile"
            className="text-xs font-bold text-[#2563EB] hover:underline"
          >
            Update My Profile &amp; District →
          </Link>
        </div>

        {/* TAB 1: ALL HOME PAGE SERVICES PROVIDED INSIDE CLIENT DASHBOARD */}
        {activeTab === "services" && (
          <div className="space-y-6">
            {/* Digital Portal Tools Quick Strip */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-amber-600" />
                  <h2 className="text-base font-bold text-[#0F172A]">
                    Direct Portal Workflows &amp; Smart Calculators
                  </h2>
                </div>
                <span className="text-xs text-[#64748B]">
                  Instant online tools linked to your account
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
                <QuickAction
                  to="/property-registration"
                  icon={UserPlus}
                  title="Register Property"
                  subtitle="Kewala & Cloudinary docs"
                  theme="blue"
                />
                <QuickAction
                  to="/rate-calculator"
                  icon={Calculator}
                  title="Stamp Duty Rate"
                  subtitle="Circle rate / MVR calc"
                  theme="orange"
                />
                <QuickAction
                  to="/land-records"
                  icon={Search}
                  title="Land Records"
                  subtitle="Jamabandi, Khata & LPC"
                  theme="green"
                />
                <QuickAction
                  to="/e-services/mutation"
                  icon={FileEdit}
                  title="Dakhil-Kharij"
                  subtitle="Bihar mutation guide"
                  theme="indigo"
                />
                <QuickAction
                  to="/e-services/certificates"
                  icon={Download}
                  title="Certificates"
                  subtitle="Track & download"
                  theme="green"
                />
                <QuickAction
                  to="/blog"
                  icon={Compass}
                  title="Knowledge Centre"
                  subtitle="20 bilingual guides"
                  theme="blue"
                />
              </div>
            </div>

            {/* Complete Property Solutions + Construction Catalog */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-[#0F172A]">
                    Request Any Property, Survey, Construction, or Legal Service
                  </h2>
                  <p className="text-xs sm:text-sm text-[#64748B]">
                    All services from the Home Page are directly available here — submissions save to your History and alert Admin immediately.
                  </p>
                </div>

                <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1">
                  {[
                    { id: "all", label: "All Services" },
                    { id: "solutions", label: "Core Property Solutions" },
                    { id: "construction", label: "Construction & Interiors" },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setServiceFilter(f.id as typeof serviceFilter)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        serviceFilter === f.id
                          ? "bg-[#0F172A] text-white"
                          : "text-[#64748B] hover:text-[#0F172A]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredServices.map((svc) => (
                  <div
                    key={svc.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs hover:shadow-md transition-all"
                  >
                    <div className="relative aspect-video bg-slate-100 overflow-hidden">
                      <img
                        src={svc.imageUrl}
                        alt={svc.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute top-2.5 right-2.5">
                        <AvailabilityBadge status={svc.availability} />
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          {svc.title}
                        </h3>
                        <p className="text-xs leading-relaxed text-[#64748B] line-clamp-2">
                          {svc.shortDesc}
                        </p>
                        {svc.features?.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {svc.features.slice(0, 3).map((ft) => (
                              <span
                                key={ft}
                                className="rounded bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-0.5 text-[10px] font-medium text-[#334155]"
                              >
                                {ft}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openRequestModal(svc)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-3 py-2 text-xs font-bold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Request &amp; Track</span>
                        </button>
                        {!svc.ctaRoute.startsWith("#") && (
                          <Link
                            to={svc.ctaRoute}
                            className="inline-flex items-center justify-center rounded-xl border border-[#E2E8F0] px-2.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#2563EB]"
                            title="Open Tool"
                          >
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COMPLETE ENQUIRY HISTORY, ADMIN REPLIES & ACTIVITY LOG */}
        {activeTab === "history" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Cols: Service Enquiries + Live Admin Responses */}
            <div className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                    My Property Service Enquiries &amp; Admin Updates
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Every request submitted on the Home Page or Dashboard synced with Admin Panel
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openRequestModal(services[0])}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New Request</span>
                </button>
              </div>

              {enquiries.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-8 text-center space-y-3">
                  <p className="text-sm font-medium text-[#64748B]">
                    You haven&apos;t submitted any property service enquiries yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => openRequestModal(services[0])}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Submit First Service Request
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {enquiries.map((eq: PropertyEnquiryRecord) => (
                    <div
                      key={eq.id}
                      className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#0F172A]">
                              {eq.serviceCategory || eq.enquiryType.replace(/_/g, " ")}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                                ENQUIRY_STATUS_COLORS[eq.status] ??
                                "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {eq.status.replace(/_/g, " ")}
                            </span>
                          </div>
                          <div className="text-xs text-[#64748B] mt-0.5">
                            {eq.district}
                            {eq.locality ? ` · ${eq.locality}` : ""}
                            {eq.budgetRange ? ` · Budget: ${eq.budgetRange}` : ""} ·{" "}
                            {new Date(eq.createdAt).toLocaleString("en-IN")}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-[#334155] leading-relaxed bg-white rounded-xl border border-[#E2E8F0] p-3">
                        {eq.requirementText}
                      </p>

                      {eq.adminNotes && (
                        <div className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs text-[#0F172A]">
                          <MessageSquareText className="mt-0.5 h-3.5 w-3.5 text-[#2563EB] shrink-0" />
                          <span>
                            <strong className="text-[#1E40AF]">Admin Update:</strong>{" "}
                            {eq.adminNotes}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right 5 Cols: Chronological Notifications, Activity Logs & Land Search History */}
            <div className="lg:col-span-5 space-y-5">
              {/* Live In-App Notifications */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
                <h3 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                  <Bell className="h-4 w-4 text-[#2563EB]" />
                  <span>Admin Alerts &amp; Notifications</span>
                </h3>
                {notifications.length === 0 ? (
                  <p className="text-xs text-[#64748B]">No alerts yet.</p>
                ) : (
                  <ul className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {notifications.map((n) => (
                      <li
                        key={n.id}
                        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-0.5"
                      >
                        <div className="text-xs font-bold text-[#0F172A]">{n.title}</div>
                        <p className="text-[11px] text-[#64748B]">{n.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Activity & Search History */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
                <h3 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                  <Activity className="h-4 w-4 text-[#2563EB]" />
                  <span>Activity &amp; Land Lookup History</span>
                </h3>
                {activityLogs.length === 0 &&
                landSearches.length === 0 &&
                supportTickets.length === 0 ? (
                  <p className="text-xs text-[#64748B]">
                    Your enquiries, land lookups, and support history will appear here.
                  </p>
                ) : (
                  <ul className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {activityLogs.map((log) => (
                      <li
                        key={log.id}
                        className="flex items-start justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-xs"
                      >
                        <div>
                          <span className="font-bold text-[#2563EB] mr-1.5">
                            [{log.module}]
                          </span>
                          <span className="text-[#0F172A]">{log.action}</span>
                        </div>
                        <span className="text-[10px] text-[#64748B] whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </li>
                    ))}
                    {supportTickets.map((tk) => (
                      <li
                        key={tk.id}
                        className="flex items-start justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-xs"
                      >
                        <div>
                          <span className="font-bold text-amber-700 mr-1.5">
                            [SUPPORT · {tk.status}]
                          </span>
                          <span className="text-[#0F172A]">{tk.subject}</span>
                        </div>
                        <span className="text-[10px] text-[#64748B] whitespace-nowrap">
                          {new Date(tk.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </li>
                    ))}
                    {landSearches.map((ls) => (
                      <li
                        key={ls.id}
                        className="flex items-start justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-xs"
                      >
                        <span className="text-[#0F172A]">
                          Land Record Search: <strong>{ls.searchType}</strong>
                        </span>
                        <span className="text-[10px] text-[#64748B] whitespace-nowrap">
                          {new Date(ls.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PROPERTY REGISTRATION APPLICATIONS & ADMIN APPROVAL TRACKER */}
        {activeTab === "applications" && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-900">
                  Your Property Applications &amp; Response Tracker
                </h2>
                <p className="text-xs text-slate-500">
                  Live status, Cloudinary documents &amp; admin approval remarks
                </p>
              </div>
              <Link
                to="/property-registration"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E40AF]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Property Registration
              </Link>
            </div>

            {applications.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 py-10 text-center">
                <p className="text-sm font-medium text-slate-600">
                  You haven&apos;t submitted any registration applications yet.
                </p>
                <Link
                  to="/property-registration"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Register a Property
                </Link>
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {applications.map((app) => {
                  const appliedOn = (app as any).createdAt ?? (app as any).appliedOn;
                  const isApproved = [
                    "APPROVED",
                    "CERTIFICATE_GENERATED",
                    "COMPLETED",
                  ].includes(app.status);
                  const latestRemark =
                    (app as any).remarks ||
                    (app as any).timeline?.[(app as any).timeline.length - 1]?.remarks;
                  return (
                    <div
                      key={app.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 transition hover:border-primary-200 hover:bg-white"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {app.applicationCode} <span className="text-slate-400">•</span>{" "}
                            <span className="font-semibold text-primary-700">
                              {app.property.propertyCode}
                            </span>
                          </p>
                          <p className="text-xs text-slate-500">
                            {app.property.district} •{" "}
                            {appliedOn
                              ? new Date(appliedOn).toLocaleDateString("en-GB", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })
                              : "—"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={app.status} />
                          <Link
                            to={`/applications/${app.id}`}
                            className="inline-flex items-center gap-1 rounded-xl bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-700"
                          >
                            {isApproved ? (
                              <Eye className="h-3.5 w-3.5" />
                            ) : (
                              <RotateCw className="h-3.5 w-3.5" />
                            )}
                            {isApproved ? "Open" : "Track"}
                          </Link>
                        </div>
                      </div>
                      {latestRemark && (
                        <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs text-slate-700">
                          <MessageSquareText
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-600"
                            aria-hidden="true"
                          />
                          <span>
                            <strong className="text-slate-900">Admin Response:</strong>{" "}
                            {latestRemark}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Authenticated Service Request Modal */}
      {modalService && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#2563EB]">
                  Authenticated Service Request
                </span>
                <h3 className="text-lg font-extrabold text-[#0F172A]">
                  {modalService.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalService(null)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitServiceRequest} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Service Category
                </label>
                <select
                  value={modalService.id}
                  onChange={(e) => {
                    const next = services.find((s) => s.id === e.target.value);
                    if (next) setModalService(next);
                  }}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm font-medium focus:border-[#2563EB] focus:bg-white focus:outline-none"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    District *
                  </label>
                  <select
                    value={reqDistrict}
                    onChange={(e) => setReqDistrict(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                  >
                    {BIHAR_DISTRICTS.map((d) => (
                      <option key={d.nameEn} value={d.nameEn}>
                        {d.nameEn} ({d.nameHi})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    10-Digit Mobile *
                  </label>
                  <input
                    required
                    type="tel"
                    pattern="[6-9][0-9]{9}"
                    value={reqMobile}
                    onChange={(e) => setReqMobile(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    Property Type
                  </label>
                  <select
                    value={reqPropertyType}
                    onChange={(e) => setReqPropertyType(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                  >
                    <option>Residential plot</option>
                    <option>Agricultural land</option>
                    <option>Commercial land</option>
                    <option>Flat / Apartment</option>
                    <option>Independent house</option>
                    <option>Shop / Office / Warehouse</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    Locality / Anchal / Mauza
                  </label>
                  <input
                    value={reqLocality}
                    onChange={(e) => setReqLocality(e.target.value)}
                    placeholder="Optional locality"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    Budget / Estimate Scope
                  </label>
                  <input
                    value={reqBudget}
                    onChange={(e) => setReqBudget(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    Preferred Contact
                  </label>
                  <select
                    value={reqPreferredContact}
                    onChange={(e) =>
                      setReqPreferredContact(
                        e.target.value as "Call" | "WhatsApp" | "Email",
                      )
                    }
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Call">Call</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Email">Email</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Requirement Details *
                </label>
                <textarea
                  required
                  minLength={8}
                  rows={3}
                  value={reqDetails}
                  onChange={(e) => setReqDetails(e.target.value)}
                  placeholder={`Describe what assistance you need for ${modalService.title}...`}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              {reqFeedback && (
                <div
                  className={`rounded-xl px-4 py-3 text-xs font-semibold border ${
                    reqFeedback.type === "ok"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {reqFeedback.text}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setModalService(null)}
                  className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-xs font-bold text-[#0F172A] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={reqSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-5 py-2 text-xs font-bold text-white hover:bg-[#1E40AF] disabled:opacity-60 cursor-pointer"
                >
                  <span>{reqSubmitting ? "Submitting..." : "Submit & Save to History"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const toneStyles: Record<string, { bg: string; border: string; iconBg: string }> = {
  blue: { bg: "bg-blue-50/70", border: "border-blue-100", iconBg: "bg-blue-600" },
  emerald: {
    bg: "bg-emerald-50/70",
    border: "border-emerald-100",
    iconBg: "bg-emerald-600",
  },
  amber: { bg: "bg-amber-50/70", border: "border-amber-100", iconBg: "bg-amber-500" },
  indigo: {
    bg: "bg-indigo-50/70",
    border: "border-indigo-100",
    iconBg: "bg-indigo-600",
  },
};

function StatCard({
  icon: Icon,
  label,
  sublabel,
  value,
  tone,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  sublabel: string;
  value: number;
  tone: keyof typeof toneStyles;
  onClick: () => void;
}) {
  const t = toneStyles[tone];
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -2 }}
      className={`text-left rounded-2xl border ${t.border} ${t.bg} p-5 shadow-xs transition hover:shadow-md cursor-pointer`}
    >
      <span
        className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${t.iconBg} text-white shadow-sm`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="text-2xl font-extrabold text-slate-900">
        {value.toLocaleString("en-IN")}
      </p>
      <p className="text-sm font-bold text-slate-800">{label}</p>
      <p className="mt-0.5 text-xs text-slate-500">{sublabel}</p>
    </motion.button>
  );
}

const quickActionTheme: Record<string, { bg: string; text: string }> = {
  blue: { bg: "bg-blue-50", text: "text-blue-600" },
  green: { bg: "bg-emerald-50", text: "text-emerald-600" },
  orange: { bg: "bg-amber-50", text: "text-amber-600" },
  indigo: { bg: "bg-indigo-50", text: "text-indigo-600" },
};

function QuickAction({
  to,
  icon: Icon,
  title,
  subtitle,
  theme,
}: {
  to: string;
  icon: React.ElementType;
  title: string;
  subtitle: string;
  theme: keyof typeof quickActionTheme;
}) {
  const t = quickActionTheme[theme];
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 transition hover:bg-white hover:border-[#2563EB] hover:shadow-xs"
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${t.bg} ${t.text}`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold text-slate-900">{title}</p>
        <p className="truncate text-[11px] text-slate-500">{subtitle}</p>
      </div>
    </Link>
  );
}

// Keep unused icons cleanly referenced only if needed by typechecking — verify all imports above are used!
export { Building2, Globe, Hammer, Landmark, MapIcon, Ruler, Scale };
