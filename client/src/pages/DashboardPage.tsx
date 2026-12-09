import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FileText,
  Globe,
  Users,
  Calendar,
  ArrowRight,
  Plus,
  Eye,
  RotateCw,
  Zap,
  Calculator,
  RefreshCw,
  Download,
  FileEdit,
  Bell,
  ClipboardList,
  ShieldCheck,
  UserPlus,
  Search,
  MessageSquareText,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { dashboardApi } from "../services/api/dashboardApi";
import { StatusBadge } from "../components/common/cards/StatusBadge";
import { useCurrentUser } from "../store/authStore";

export function DashboardPage() {
  const user = useCurrentUser();
  const { data: userStats } = useQuery({ queryKey: ["dashboard", "me"], queryFn: dashboardApi.me });
  const { data: portalStats } = useQuery({ queryKey: ["dashboard", "portal"], queryFn: dashboardApi.portalStats });

  const applications = userStats?.recentApplications ?? [];
  const approvedCount = applications.filter((a) =>
    ["APPROVED", "CERTIFICATE_GENERATED", "COMPLETED"].includes(a.status)
  ).length;
  const pendingCount = applications.filter((a) =>
    ["SUBMITTED", "DOCUMENT_VERIFICATION", "UNDER_REVIEW"].includes(a.status)
  ).length;

  const now = new Date();
  const formattedDate = `${now.toLocaleDateString("en-GB", { day: "2-digit" })} ${now.toLocaleDateString("en-US", {
    month: "long",
  })} ${now.getFullYear()}, ${now.toLocaleDateString("en-US", { weekday: "long" })}`;

  return (
    <div className="min-h-screen bg-slate-50/80 py-8">
      <div className="container space-y-6">
        {/* Hero Welcome Banner */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 p-6 text-white shadow-lg sm:p-8"
        >
          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-200 backdrop-blur">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {formattedDate}
              </div>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Welcome back, {user?.fullName} 👋
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-slate-300">
                Track your property registrations, Cloudinary document approvals, admin remarks, and Bihar land services in one place.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/property-registration"
                className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-primary-500"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Register New Property
              </Link>
              <Link
                to="/e-services/track-application"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                <RotateCw className="h-4 w-4" aria-hidden="true" />
                Response Tracker
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Stat Cards (all icon backgrounds fixed!) */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <PortalStat
            icon={FileText}
            label="Total Registrations"
            sublabel="Portal property filings"
            value={portalStats?.totalRegistrations}
            to="/e-services/track-application"
            theme="blue"
          />
          <PortalStat
            icon={Users}
            label="Happy Citizens"
            sublabel="Verified portal accounts"
            value={portalStats?.happyUsers}
            to="/e-services"
            theme="green"
          />
          <PortalStat
            icon={ShieldCheck}
            label="Documents Verified"
            sublabel="Verified on Cloudinary"
            value={portalStats?.documentsVerified}
            to="/e-services/document-verification"
            theme="orange"
          />
          <PortalStat
            icon={Globe}
            label="Online Services"
            sublabel="Active digital services"
            value={portalStats?.onlineServices}
            to="/land-records"
            theme="indigo"
          />
        </div>

        {/* My Application Summary Strip */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-primary-600">
              <ClipboardList className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xl font-bold text-slate-900">{applications.length}</p>
              <p className="text-xs font-medium text-slate-500">Your Total Applications</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xl font-bold text-slate-900">{pendingCount}</p>
              <p className="text-xs font-medium text-slate-500">Pending / Under Review</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xl font-bold text-slate-900">{approvedCount}</p>
              <p className="text-xs font-medium text-slate-500">Approved by Admin</p>
            </div>
          </div>
        </div>

        {/* Applications & Response Tracker + Quick Actions */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Your Applications + Admin Response Tracker */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-primary-600">
                  <FileText className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-bold text-slate-900">Your Applications &amp; Response Tracker</h2>
                  <p className="text-xs text-slate-500">Live status &amp; admin approval remarks</p>
                </div>
              </div>
              <Link
                to="/e-services/track-application"
                className="flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700"
              >
                Track all
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {applications.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 py-10 text-center">
                <p className="text-sm font-medium text-slate-600">You haven&apos;t submitted any applications yet.</p>
                <Link
                  to="/property-registration"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Register a Property
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {applications.slice(0, 5).map((app) => {
                  const appliedOn = (app as any).createdAt ?? (app as any).appliedOn;
                  const isApproved = ["APPROVED", "CERTIFICATE_GENERATED", "COMPLETED"].includes(app.status);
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
                            {app.applicationCode} <span className="font-normal text-slate-400">•</span>{" "}
                            <span className="font-semibold text-primary-700">{app.property.propertyCode}</span>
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
                            {isApproved ? <Eye className="h-3.5 w-3.5" /> : <RotateCw className="h-3.5 w-3.5" />}
                            {isApproved ? "Open" : "Track"}
                          </Link>
                        </div>
                      </div>
                      {latestRemark && (
                        <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs text-slate-700">
                          <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-600" aria-hidden="true" />
                          <span>
                            <strong className="text-slate-900">Admin Response:</strong> {latestRemark}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Zap className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-bold text-slate-900">Quick Actions</h2>
                <p className="text-xs text-slate-500">All Bihar property &amp; citizen services</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <QuickAction
                to="/property-registration"
                icon={UserPlus}
                title="Register New Property"
                subtitle="Submit form & document images"
                theme="blue"
              />
              <QuickAction
                to="/rate-calculator"
                icon={Calculator}
                title="Calculate Stamp Duty"
                subtitle="Bihar circle rate & charges"
                theme="orange"
              />
              <QuickAction
                to="/land-records"
                icon={Search}
                title="Bihar Land Records"
                subtitle="Jamabandi, Bhu-Naksha & LPC"
                theme="green"
              />
              <QuickAction
                to="/e-services/track-application"
                icon={RefreshCw}
                title="Response Tracker"
                subtitle="Check admin approval & remarks"
                theme="indigo"
              />
              <QuickAction
                to="/e-services/certificates"
                icon={Download}
                title="Download Certificate"
                subtitle="Download verified certificates"
                theme="green"
              />
              <QuickAction
                to="/e-services/mutation"
                icon={FileEdit}
                title="Mutation (Dakhil-Kharij)"
                subtitle="Bihar mutation workflow & portal"
                theme="indigo"
              />
            </div>
          </div>
        </div>

        {/* Recent Activity + Notifications */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-primary-600">
                <ClipboardList className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <h2 className="font-bold text-slate-900">Recent Activity</h2>
            </div>

            {applications.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No recent activity yet.</p>
            ) : (
              <ul className="space-y-4">
                {applications.slice(0, 4).map((app, idx) => {
                  const timestamp = (app as any).createdAt ?? (app as any).appliedOn;
                  const colors = [
                    "bg-blue-50 text-primary-600",
                    "bg-emerald-50 text-emerald-600",
                    "bg-amber-50 text-amber-600",
                  ];
                  return (
                    <li key={app.id} className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            colors[idx % colors.length]
                          }`}
                        >
                          <FileText className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {app.applicationCode} — {app.status.replace(/_/g, " ")}
                          </p>
                          <p className="text-xs text-slate-500">
                            {app.property.propertyCode} • {app.property.district}
                          </p>
                        </div>
                      </div>
                      <span className="whitespace-nowrap text-xs text-slate-400">
                        {timestamp
                          ? new Date(timestamp).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })
                          : "—"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-primary-600">
                  <Bell className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <h2 className="font-bold text-slate-900">Status Updates &amp; Alerts</h2>
              </div>
              <Link
                to="/e-services/track-application"
                className="text-xs font-semibold text-primary-600 hover:text-primary-700"
              >
                Open Tracker →
              </Link>
            </div>

            {applications.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No notifications yet.</p>
            ) : (
              <ul className="space-y-4">
                {applications.slice(0, 4).map((app, idx) => {
                  const timestamp = (app as any).createdAt ?? (app as any).appliedOn;
                  const dotColors = ["bg-amber-500", "bg-blue-500", "bg-emerald-500"];
                  const iconColors = [
                    "bg-amber-50 text-amber-600",
                    "bg-blue-50 text-primary-600",
                    "bg-emerald-50 text-emerald-600",
                  ];
                  return (
                    <li key={app.id} className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            iconColors[idx % iconColors.length]
                          }`}
                        >
                          <Bell className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {app.applicationCode}: {app.status.replace(/_/g, " ")}
                          </p>
                          <p className="text-xs text-slate-500">
                            {(app as any).remarks || "Submitted for document and property verification."}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="whitespace-nowrap text-xs text-slate-400">
                          {timestamp
                            ? new Date(timestamp).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })
                            : "—"}
                        </span>
                        <span className={`h-2 w-2 rounded-full ${dotColors[idx % dotColors.length]}`} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const themeStyles: Record<string, { bg: string; border: string; iconBg: string }> = {
  blue: { bg: "bg-blue-50/70", border: "border-blue-100", iconBg: "bg-blue-600" },
  green: { bg: "bg-emerald-50/70", border: "border-emerald-100", iconBg: "bg-emerald-600" },
  orange: { bg: "bg-amber-50/70", border: "border-amber-100", iconBg: "bg-amber-500" },
  indigo: { bg: "bg-indigo-50/70", border: "border-indigo-100", iconBg: "bg-indigo-600" },
};

function PortalStat({
  icon: Icon,
  label,
  sublabel,
  value,
  to,
  theme,
}: {
  icon: React.ElementType;
  label: string;
  sublabel: string;
  value: number | undefined;
  to: string;
  theme: keyof typeof themeStyles;
}) {
  const t = themeStyles[theme];
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className={`rounded-2xl border ${t.border} ${t.bg} p-5 shadow-sm transition hover:shadow-md`}
    >
      <span className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl ${t.iconBg} text-white shadow-sm`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="text-2xl font-extrabold text-slate-900">{value?.toLocaleString("en-IN") ?? "—"}</p>
      <p className="text-sm font-bold text-slate-800">{label}</p>
      <p className="mb-3 text-xs text-slate-500">{sublabel}</p>
      <Link to={to} className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 hover:underline">
        Explore
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </motion.div>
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
      className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 transition duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md"
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${t.bg} ${t.text}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900">{title}</p>
        <p className="truncate text-xs text-slate-500">{subtitle}</p>
      </div>
      <ArrowRight
        className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-primary-600"
        aria-hidden="true"
      />
    </Link>
  );
}
