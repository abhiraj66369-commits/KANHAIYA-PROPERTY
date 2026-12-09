import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Award,
  Calculator,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  FileEdit,
  FileText,
  Globe,
  Landmark,
  Map,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { propertyApi } from "../services/api/propertyApi";
import { appointmentApi, certificateApi } from "../services/api/transactionApi";
import { useIsAuthenticated } from "../store/authStore";
import { StatusBadge } from "../components/common/cards/StatusBadge";

const BIHAR_E_SERVICES = [
  {
    title: "Property Registration",
    desc: "Submit new buyer/seller & property details with Cloudinary image uploads.",
    to: "/property-registration",
    icon: FileText,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Stamp Duty & MVR Calculator",
    desc: "Calculate Bihar stamp duty (7%) and registration charges (1%) before registry.",
    to: "/rate-calculator",
    icon: Calculator,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Track Application & Admin Response",
    desc: "Check live application status, document image approval, and officer remarks.",
    to: "/e-services/track-application",
    icon: Activity,
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    title: "Document Image Verification",
    desc: "View uploaded Cloudinary document images and their verification results.",
    to: "/e-services/document-verification",
    icon: FileCheck2,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Sub-Registrar Appointment Booking",
    desc: "Book token slots at Lakhisarai, Patna, Gaya, or Muzaffarpur offices.",
    to: "/e-services/appointments",
    icon: CalendarClock,
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Download Certificates",
    desc: "Generate and download approved property registration certificates.",
    to: "/e-services/certificates",
    icon: Award,
    color: "bg-teal-50 text-teal-600",
  },
  {
    title: "Dakhil-Kharij (Mutation) Bihar",
    desc: "Online mutation steps, defect check, and direct Bihar Bhumi mutation links.",
    to: "/e-services/mutation",
    icon: FileEdit,
    color: "bg-rose-50 text-rose-600",
  },
  {
    title: "Bhu-Lagan & Bihar Land Records",
    desc: "Direct official links for Jamabandi, Bhu-Naksha, LPC, Parimarjan Plus & E-Mapi.",
    to: "/land-records",
    icon: Map,
    color: "bg-cyan-50 text-cyan-600",
  },
];

const OFFICIAL_BIHAR_LINKS = [
  { label: "Bihar Bhumi Main Portal", url: "https://biharbhumi.bihar.gov.in/Biharbhumi/" },
  { label: "View Jamabandi Register-II", url: "https://emutation.bihar.gov.in/biharBhumireport/ViewJamabandi.aspx" },
  { label: "Online Dakhil-Kharij Status", url: "https://emutation.bihar.gov.in/biharBhumireport/MutationStatusNew.aspx" },
  { label: "Online Bhu-Lagan Payment", url: "https://www.bhulagan.bihar.gov.in/" },
  { label: "Parimarjan Plus (Correction)", url: "https://parimarjanplus.bihar.gov.in/ParimarjanNew/userDashboard.aspx" },
  { label: "Bhu-Naksha (Bihar Maps)", url: "https://bhunaksha.bihar.gov.in/" },
  { label: "Online LPC Status", url: "https://emutation.bihar.gov.in/biharBhumireport/frm_LPC_StatusNew.aspx" },
  { label: "Encumbrance / Mortgage Search", url: "https://land.bihar.gov.in/Encumbrances/guestsearch.aspx" },
];

export function EServicesHubPage() {
  return (
    <div className="min-h-screen bg-slate-50/70 py-10">
      <div className="container space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 p-8 text-white shadow-lg"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            Digital Bihar Citizen Services
          </span>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Bihar E-Services &amp; Property Desk</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Everything needed for Bihar property registration, stamp duty calculation, mutation, land revenue tax, and application tracking.
          </p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BIHAR_E_SERVICES.map(({ title, desc, to, icon: Icon, color }, idx) => (
            <motion.div
              key={to}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              whileHover={{ y: -4 }}
            >
              <Link
                to={to}
                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-primary-200 hover:shadow-md"
              >
                <span className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="font-bold text-slate-900">{title}</h2>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600">{desc}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary-600">
                  Open Service <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
            <Landmark className="h-5 w-5 text-primary-600" aria-hidden="true" />
            Official Government of Bihar Portals
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {OFFICIAL_BIHAR_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-800 transition hover:border-primary-300 hover:bg-blue-50/40 hover:text-primary-700"
              >
                <span className="truncate pr-2">{item.label}</span>
                <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TrackApplicationPage() {
  const isAuthenticated = useIsAuthenticated();
  const [search, setSearch] = useState("");
  const { data: applications, isLoading } = useQuery({
    queryKey: ["my-applications"],
    queryFn: propertyApi.myApplications,
    enabled: isAuthenticated,
  });

  const filtered = (applications ?? []).filter((app) =>
    search
      ? app.applicationCode.toLowerCase().includes(search.toLowerCase()) ||
        app.property.propertyCode.toLowerCase().includes(search.toLowerCase()) ||
        app.property.district.toLowerCase().includes(search.toLowerCase())
      : true
  );

  return (
    <div className="min-h-screen bg-slate-50/70 py-10">
      <div className="container space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Application &amp; Response Tracker</h1>
            <p className="mt-1 text-sm text-slate-600">
              Monitor your submitted property applications, admin remarks, and document image approvals.
            </p>
          </div>
          <Link
            to="/property-registration"
            className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
          >
            + New Registration
          </Link>
        </div>

        {!isAuthenticated ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <p className="text-base font-semibold text-slate-800">Please login to view your applications and admin responses.</p>
            <Link
              to="/login"
              className="mt-4 inline-block rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
            >
              Login to Continue
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="relative mb-5 max-w-md">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Application Code (APP-...) or District..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm focus:border-primary-600 focus:outline-none"
              />
            </div>

            {isLoading ? (
              <p className="py-10 text-center text-sm text-slate-500">Loading your applications…</p>
            ) : filtered.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">No applications found.</p>
            ) : (
              <div className="space-y-4">
                {filtered.map((app) => (
                  <div
                    key={app.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-base font-bold text-slate-900">{app.applicationCode}</span>
                        <StatusBadge status={app.status} />
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        {app.property.propertyCode} • {app.property.district} • ₹
                        {Number(app.property.propertyValue).toLocaleString("en-IN")}
                      </p>
                      {app.remarks && (
                        <p className="mt-1.5 text-xs font-medium text-primary-700">
                          Admin Response: {app.remarks}
                        </p>
                      )}
                    </div>
                    <Link
                      to={`/applications/${app.id}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold text-white hover:bg-primary-700"
                    >
                      Open Full Tracker <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function DocumentVerificationStatusPage() {
  const isAuthenticated = useIsAuthenticated();
  const { data: applications } = useQuery({
    queryKey: ["my-applications"],
    queryFn: propertyApi.myApplications,
    enabled: isAuthenticated,
  });

  return (
    <div className="min-h-screen bg-slate-50/70 py-10">
      <div className="container space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Document Image Verification</h1>
          <p className="mt-1 text-sm text-slate-600">
            All registration documents are stored as images on Cloudinary and reviewed by Admin.
          </p>
        </div>

        {!isAuthenticated ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <p className="text-base font-semibold text-slate-800">Login to inspect your uploaded document verification status.</p>
            <Link to="/login" className="mt-4 inline-block rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white">
              Login
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(applications ?? []).map((app) => (
              <div key={app.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{app.applicationCode}</span>
                  <StatusBadge status={app.status} />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {app.property.propertyCode} • {app.property.district}
                </p>
                <Link
                  to={`/applications/${app.id}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:underline"
                >
                  Inspect Document Images &amp; Status <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
            {(applications ?? []).length === 0 && (
              <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                No property applications yet. Register a property first to upload document images.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function AppointmentsHubPage() {
  const isAuthenticated = useIsAuthenticated();
  const { data: appointments } = useQuery({
    queryKey: ["appointments"],
    queryFn: appointmentApi.myAppointments,
    enabled: isAuthenticated,
  });
  const { data: applications } = useQuery({
    queryKey: ["my-applications"],
    queryFn: propertyApi.myApplications,
    enabled: isAuthenticated,
  });

  return (
    <div className="min-h-screen bg-slate-50/70 py-10">
      <div className="container space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Registration Office Appointments</h1>
          <p className="mt-1 text-sm text-slate-600">
            View booked biometric/registry office slots or pick an application to book a new token.
          </p>
        </div>

        {!isAuthenticated ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <p className="font-semibold text-slate-800">Please login to manage office appointments.</p>
            <Link to="/login" className="mt-4 inline-block rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white">
              Login
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 font-bold text-slate-900">Your Booked Appointments</h2>
              {(!appointments || appointments.length === 0) ? (
                <p className="py-6 text-sm text-slate-500">No appointments booked yet.</p>
              ) : (
                <div className="space-y-3">
                  {appointments.map((a) => (
                    <div key={a.id} className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm">
                      <p className="font-bold text-primary-800">Token: {a.tokenNumber}</p>
                      <p className="text-slate-700">{a.officeName}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(a.appointmentDate).toLocaleDateString("en-IN")} • {a.timeSlot}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 font-bold text-slate-900">Book Slot for an Application</h2>
              <div className="space-y-3">
                {(applications ?? []).map((app) => (
                  <div key={app.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{app.applicationCode}</p>
                      <p className="text-xs text-slate-500">{app.property.district}</p>
                    </div>
                    <Link
                      to={`/applications/${app.id}`}
                      className="rounded-lg bg-primary-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-700"
                    >
                      Book Slot →
                    </Link>
                  </div>
                ))}
                {(applications ?? []).length === 0 && (
                  <p className="text-sm text-slate-500">Submit a property registration first to book an appointment.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function CertificatesHubPage() {
  const isAuthenticated = useIsAuthenticated();
  const { data: certificates } = useQuery({
    queryKey: ["certificates"],
    queryFn: certificateApi.myCertificates,
    enabled: isAuthenticated,
  });
  const { data: applications } = useQuery({
    queryKey: ["my-applications"],
    queryFn: propertyApi.myApplications,
    enabled: isAuthenticated,
  });

  return (
    <div className="min-h-screen bg-slate-50/70 py-10">
      <div className="container space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Registration Certificates</h1>
          <p className="mt-1 text-sm text-slate-600">
            Generate and download certificates once your application is approved by Admin and fees are paid.
          </p>
        </div>

        {!isAuthenticated ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <p className="font-semibold text-slate-800">Please login to access your certificates.</p>
            <Link to="/login" className="mt-4 inline-block rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white">
              Login
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 font-bold text-slate-900">Issued Certificates</h2>
              {(!certificates || certificates.length === 0) ? (
                <p className="py-6 text-sm text-slate-500">No certificates generated yet.</p>
              ) : (
                <div className="space-y-3">
                  {certificates.map((c) => (
                    <div key={c.id} className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <div>
                        <p className="font-bold text-emerald-900">{c.certificateNumber}</p>
                        <p className="text-xs text-emerald-700">Verified Registration Certificate</p>
                      </div>
                      <a
                        href={c.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        Open
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 font-bold text-slate-900">Applications Eligible / In Progress</h2>
              <div className="space-y-3">
                {(applications ?? []).map((app) => (
                  <div key={app.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{app.applicationCode}</p>
                      <StatusBadge status={app.status} />
                    </div>
                    <Link to={`/applications/${app.id}`} className="text-xs font-semibold text-primary-600 hover:underline">
                      Open Tracker →
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function BiharServiceGuidePage({ mode }: { mode: "mutation" | "tax" | "info" }) {
  const config = {
    mutation: {
      badge: "Bihar Bhumi • Dakhil-Kharij",
      title: "Dakhil-Kharij (Property Mutation) in Bihar",
      desc: "After property registration, update ownership in Bihar Register-II (Jamabandi) via online Dakhil-Kharij.",
      steps: [
        "Keep your Registered Sale Deed (Kewala), latest Lagan receipt, and Aadhaar ready.",
        "Login to Bihar Bhumi Citizen Portal and submit Mutation application with Mauza, Khata & Khesra.",
        "Track Halka Karamchari & Circle Officer (CO) status online.",
        "Download Correction Slip (शुद्धि पत्र) after CO approval.",
      ],
      links: [
        { label: "Apply for Online Dakhil-Kharij", url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx" },
        { label: "Check Dakhil-Kharij Status", url: "https://emutation.bihar.gov.in/biharBhumireport/MutationStatusNew.aspx" },
        { label: "Check Returned / Defect List", url: "https://biharbhumi.bihar.gov.in/Biharbhumi/MutationDefectCheckList.aspx" },
        { label: "Check CO Court Cause List", url: "https://emutation.bihar.gov.in/biharBhumireport/View_Cause_List" },
      ],
    },
    tax: {
      badge: "Bihar Bhumi • Bhu-Lagan",
      title: "Bhu-Lagan & Property Revenue Payment",
      desc: "Pay annual Bihar land revenue (लगान) online and download official digital receipts instantly.",
      steps: [
        "Keep District, Anchal, Halka, Mauza, and Bhag/Prishtha Sankhya (from Jamabandi) ready.",
        "Open the official Bhu-Lagan portal and verify pending dues.",
        "Complete online payment via UPI, Net Banking, or Debit/Credit Card.",
        "Download and save your digital Lagan Receipt immediately.",
      ],
      links: [
        { label: "Pay Bhu-Lagan Online", url: "https://www.bhulagan.bihar.gov.in/" },
        { label: "View Jamabandi Register-II", url: "https://emutation.bihar.gov.in/biharBhumireport/ViewJamabandi.aspx" },
        { label: "Parimarjan Plus (Fix Record Errors)", url: "https://parimarjanplus.bihar.gov.in/ParimarjanNew/userDashboard.aspx" },
      ],
    },
    info: {
      badge: "Bihar Registry Guidelines",
      title: "Property Registration Information & Process",
      desc: "Understand the complete workflow for registering land or residential property in Bihar through KANHAIYA.",
      steps: [
        "Estimate Stamp Duty (7%) & Registration Fee (1%) on Rate Calculator.",
        "Submit Buyer, Seller & Property details in Property Registration.",
        "Upload clear JPG/PNG/WEBP images of Sale Deed, Aadhaar, PAN & Photo to Cloudinary.",
        "Track Admin verification & remarks in your Response Tracker, pay fees, book office slot & download certificate.",
      ],
      links: [
        { label: "Official Bihar Bhumi Portal", url: "https://biharbhumi.bihar.gov.in/Biharbhumi/" },
        { label: "Bhu-Naksha Bihar Maps", url: "https://bhunaksha.bihar.gov.in/" },
        { label: "Encumbrance / Mortgage Search", url: "https://land.bihar.gov.in/Encumbrances/guestsearch.aspx" },
      ],
    },
  }[mode];

  return (
    <div className="min-h-screen bg-slate-50/70 py-10">
      <div className="container max-w-4xl space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 to-blue-950 p-8 text-white shadow-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {config.badge}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold">{config.title}</h1>
          <p className="mt-2 text-sm text-slate-300">{config.desc}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Step-by-Step Workflow</h2>
          <ol className="space-y-3">
            {config.steps.map((s, i) => (
              <li key={i} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            Direct Official Bihar Government Links
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {config.links.map((l) => (
              <a
                key={l.label}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-primary-300 hover:bg-blue-50/50 hover:text-primary-700"
              >
                <span>{l.label}</span>
                <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

