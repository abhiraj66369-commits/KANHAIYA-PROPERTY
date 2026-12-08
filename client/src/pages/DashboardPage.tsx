import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Building2,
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
  MapPin,
  RefreshCw,
  Download,
  FileEdit,
  Bell,
  ClipboardList,
  ShieldCheck,
  UserPlus,
  Search,
} from "lucide-react";
import { dashboardApi } from "../services/api/dashboardApi";
import { StatusBadge } from "../components/common/cards/StatusBadge";
import { useCurrentUser } from "../store/authStore";

export function DashboardPage() {
  const user = useCurrentUser();
  const { data: userStats } = useQuery({ queryKey: ["dashboard", "me"], queryFn: dashboardApi.me });
  const { data: portalStats } = useQuery({ queryKey: ["dashboard", "portal"], queryFn: dashboardApi.portalStats });

  const applications = userStats?.recentApplications ?? [];

  const now = new Date();
  const formattedDate = `${now.toLocaleDateString("en-GB", { day: "2-digit" })} ${now.toLocaleDateString("en-US", {
    month: "long",
  })} ${now.getFullYear()}, ${now.toLocaleDateString("en-US", { weekday: "long" })}`;

  return (
    <div className="min-h-screen bg-surface-50/60">
      <div className="container py-8">
        {/* ===== Header ===== */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-ink-900 sm:text-3xl">
              Welcome back, {user?.fullName}
              <span role="img" aria-label="wave">
                👋
              </span>
            </h1>
            <p className="mt-1 text-sm text-ink-600">Here's what's happening with your applications today.</p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-xl border border-border-200 bg-white px-4 py-2.5 shadow-sm sm:self-auto">
            <Calendar className="h-4 w-4 text-primary-600" aria-hidden="true" />
            <span className="text-sm font-medium text-ink-700">{formattedDate}</span>
          </div>
        </div>

        {/* ===== Stat Cards ===== */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <PortalStat
            icon={FileText}
            label="Total Registrations"
            sublabel="All your property registrations"
            value={portalStats?.totalRegistrations}
            theme="blue"
          />
          <PortalStat
            icon={Users}
            label="Happy Users"
            sublabel="Users registered under you"
            value={portalStats?.happyUsers}
            theme="green"
          />
          <PortalStat
            icon={ShieldCheck}
            label="Documents Verified"
            sublabel="Documents verified by admin"
            value={portalStats?.documentsVerified}
            theme="orange"
          />
          <PortalStat
            icon={Globe}
            label="Online Services"
            sublabel="Total services accessed"
            value={portalStats?.onlineServices}
            theme="indigo"
          />
        </div>

        {/* ===== Applications + Quick Actions ===== */}
        <div className="mb-6 grid gap-6 lg:grid-cols-2">
          {/* Your Applications */}
          <div className="card overflow-hidden rounded-2xl border border-border-200 bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="font-semibold text-ink-900">Your Applications</h2>
              </div>
              <Link
                to="/applications"
                className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700"
              >
                View all applications
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {applications.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-ink-600">You haven't submitted any applications yet.</p>
                <Link
                  to="/property-registration"
                  className="mt-3 inline-block rounded-lg bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700"
                >
                  Register a Property
                </Link>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left">
                    <thead>
                      <tr className="border-b border-border-200 text-[11px] font-semibold uppercase tracking-wide text-ink-500">
                        <th className="pb-2.5 pr-2">Property ID</th>
                        <th className="pb-2.5 pr-2">Property Details</th>
                        <th className="pb-2.5 pr-2">Status</th>
                        <th className="pb-2.5 pr-2">Applied On</th>
                        <th className="pb-2.5">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-200">
                      {applications.map((app) => {
                        const appliedOn = (app as any).createdAt ?? (app as any).appliedOn;
                        const isApproved = app.status?.toLowerCase() === "approved";
                        return (
                          <tr key={app.id} className="text-sm">
                            <td className="py-3 pr-2 font-semibold text-ink-900">{app.applicationCode}</td>
                            <td className="py-3 pr-2">
                              <p className="font-medium text-ink-900">{app.property.propertyCode}</p>
                              <p className="text-xs text-ink-500">{app.property.district}</p>
                            </td>
                            <td className="py-3 pr-2">
                              <StatusBadge status={app.status} />
                            </td>
                            <td className="py-3 pr-2 text-ink-600">
                              {appliedOn ? new Date(appliedOn).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                            </td>
                            <td className="py-3">
                              <Link
                                to={`/applications/${app.id}`}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                                  isApproved
                                    ? "bg-primary-50 text-primary-700 hover:bg-primary-100"
                                    : "bg-primary-50 text-primary-700 hover:bg-primary-100"
                                }`}
                              >
                                {isApproved ? (
                                  <>
                                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                    View
                                  </>
                                ) : (
                                  <>
                                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                                    Track
                                  </>
                                )}
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="mt-5 flex justify-center">
                  <Link
                    to="/property-registration"
                    className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Register New Property
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* Quick Actions */}
          <div className="card rounded-2xl border border-border-200 bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-warning-50 text-warning-600">
                <Zap className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="font-semibold text-ink-900">Quick Actions</h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <QuickAction
                to="/property-registration"
                icon={UserPlus}
                title="Register New Property"
                subtitle="Apply for new property registration"
                theme="blue"
              />
              <QuickAction
                to="/rate-calculator"
                icon={Calculator}
                title="Calculate Stamp Duty"
                subtitle="Calculate applicable stamp duty"
                theme="orange"
              />
              <QuickAction
                to="/land-records"
                icon={Search}
                title="Search Land Records"
                subtitle="Search and view land records"
                theme="green"
              />
              <QuickAction
                to="#"
                icon={RefreshCw}
                title="Check Application Status"
                subtitle="Track your application status"
                theme="indigo"
              />
              <QuickAction
                to="#"
                icon={Download}
                title="Download Certificate"
                subtitle="Download your property certificate"
                theme="green"
              />
              <QuickAction
                to="#"
                icon={FileEdit}
                title="Mutation Request"
                subtitle="Apply for property mutation"
                theme="indigo"
              />
            </div>
          </div>
        </div>

        {/* ===== Recent Activity + Notifications ===== */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Activity */}
          <div className="card rounded-2xl border border-border-200 bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="font-semibold text-ink-900">Recent Activity</h2>
            </div>

            {applications.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-500">No recent activity yet.</p>
            ) : (
              <ul className="space-y-4">
                {applications.slice(0, 3).map((app, idx) => {
                  const timestamp = (app as any).createdAt ?? (app as any).appliedOn;
                  const colors = ["bg-primary-50 text-primary-600", "bg-success-50 text-success-600", "bg-warning-50 text-warning-600"];
                  return (
                    <li key={app.id} className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${colors[idx % colors.length]}`}>
                          <FileText className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink-900">
                            Application {app.applicationCode} submitted
                          </p>
                          <p className="text-xs text-ink-500">
                            {app.property.propertyCode} • {app.property.district}
                          </p>
                        </div>
                      </div>
                      <span className="whitespace-nowrap text-xs text-ink-400">
                        {timestamp ? new Date(timestamp).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : "—"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}

            <Link
              to="/applications"
              className="mt-5 flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700"
            >
              View all activity
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Notifications */}
          <div className="card rounded-2xl border border-border-200 bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                  <Bell className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="font-semibold text-ink-900">Notifications</h2>
              </div>
              <Link
                to="/notifications"
                className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {applications.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-500">No notifications yet.</p>
            ) : (
              <ul className="space-y-4">
                {applications.slice(0, 3).map((app, idx) => {
                  const timestamp = (app as any).createdAt ?? (app as any).appliedOn;
                  const dotColors = ["bg-warning-500", "bg-primary-500", "bg-success-500"];
                  const iconColors = ["bg-warning-50 text-warning-600", "bg-primary-50 text-primary-600", "bg-success-50 text-success-600"];
                  return (
                    <li key={app.id} className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconColors[idx % iconColors.length]}`}>
                          <Bell className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink-900">
                            Your application {app.applicationCode} is {app.status}
                          </p>
                          <p className="text-xs text-ink-500">Please check your application status regularly.</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="whitespace-nowrap text-xs text-ink-400">
                          {timestamp ? new Date(timestamp).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : "—"}
                        </span>
                        <span className={`h-1.5 w-1.5 rounded-full ${dotColors[idx % dotColors.length]}`} />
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

const themeStyles: Record<
  string,
  { bg: string; border: string; iconBg: string; iconText: string }
> = {
  blue: { bg: "bg-blue-50/60", border: "border-blue-100", iconBg: "bg-primary-600", iconText: "text-white" },
  green: { bg: "bg-green-50/60", border: "border-green-100", iconBg: "bg-success-500", iconText: "text-white" },
  orange: { bg: "bg-orange-50/60", border: "border-orange-100", iconBg: "bg-warning-500", iconText: "text-white" },
  indigo: { bg: "bg-indigo-50/60", border: "border-indigo-100", iconBg: "bg-indigo-500", iconText: "text-white" },
};

function PortalStat({
  icon: Icon,
  label,
  sublabel,
  value,
  theme,
}: {
  icon: typeof Building2;
  label: string;
  sublabel: string;
  value: number | undefined;
  theme: keyof typeof themeStyles;
}) {
  const t = themeStyles[theme];
  return (
    <div
      className={`card rounded-2xl border ${t.border} ${t.bg} p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md`}
    >
      <span className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl ${t.iconBg} ${t.iconText} shadow-sm`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="text-2xl font-bold text-ink-900">{value?.toLocaleString("en-IN") ?? "—"}</p>
      <p className="text-sm font-semibold text-ink-800">{label}</p>
      <p className="mb-3 text-xs text-ink-500">{sublabel}</p>
      <Link to="#" className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700">
        View all
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}

const quickActionTheme: Record<string, { bg: string; text: string }> = {
  blue: { bg: "bg-primary-50", text: "text-primary-600" },
  green: { bg: "bg-success-50", text: "text-success-600" },
  orange: { bg: "bg-warning-50", text: "text-warning-600" },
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
  icon: typeof Building2;
  title: string;
  subtitle: string;
  theme: keyof typeof quickActionTheme;
}) {
  const t = quickActionTheme[theme];
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-xl border border-border-200 bg-white p-3.5 transition duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md"
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${t.bg} ${t.text}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink-900">{title}</p>
        <p className="truncate text-xs text-ink-500">{subtitle}</p>
      </div>
      <ArrowRight
        className="h-4 w-4 shrink-0 text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-primary-500"
        aria-hidden="true"
      />
    </Link>
  );
}