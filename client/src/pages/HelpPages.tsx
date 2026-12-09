import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Headphones,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  PlayCircle,
  Search,
  UserCheck,
} from "lucide-react";
import { BRANDING } from "../constants/branding";

export function UserGuidePage() {
  const steps = [
    {
      title: "1. Create Account or Sign In with Google",
      desc: "Register using Email + OTP or click Continue with Google on the Register page and fill out your personal & Bihar address details.",
    },
    {
      title: "2. Estimate Stamp Duty & Circle Rate",
      desc: "Open the Rate Calculator to calculate 7% Stamp Duty and 1% Registration Fee for Patna, Gaya, Muzaffarpur, Bhagalpur, or Darbhanga.",
    },
    {
      title: "3. Submit Property Form & Cloudinary Document Images",
      desc: "Fill Buyer, Seller & Property details, then upload clear JPG/PNG/WEBP images of Sale Deed, Aadhaar, PAN & Photo (no PDFs required).",
    },
    {
      title: "4. Track Admin Review & Document Approval",
      desc: "Admin inspects your form and Cloudinary images. Follow live status & remarks on your Dashboard Response Tracker.",
    },
    {
      title: "5. Pay Fee, Book Office Slot & Download Certificate",
      desc: "Once approved, pay registration fees, book your sub-registrar appointment token, and download your verified certificate.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 py-10">
      <div className="container max-w-4xl space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-gradient-to-r from-slate-900 to-blue-950 p-8 text-white shadow-lg"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Help Center • User Guide
          </span>
          <h1 className="mt-3 text-3xl font-extrabold">Complete Portal User Guide</h1>
          <p className="mt-2 text-sm text-slate-300">
            Step-by-step walkthrough for citizens registering property on KANHAIYA.
          </p>
        </motion.div>

        <div className="space-y-4">
          {steps.map((s, idx) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary-600">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-bold text-slate-900">{s.title}</h2>
                <p className="mt-1 text-sm text-slate-600">{s.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/property-registration"
            className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
          >
            Start Property Registration
          </Link>
          <Link
            to="/help/faq"
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Read FAQs
          </Link>
        </div>
      </div>
    </div>
  );
}

const FAQS = [
  {
    q: "What file format is accepted for documents during registration?",
    a: "All documents must be uploaded as clear image files (JPG, JPEG, PNG, or WEBP up to 5MB). Every image is securely stored on Cloudinary so Admin can preview and verify it instantly.",
  },
  {
    q: "How does Google Sign-In & Registration work?",
    a: "If you already have an account, Continue with Google on the Login page logs you straight into your Dashboard. If you are new, Google verifies your email and brings you to the Registration form so you can fill out your personal and Bihar address details before creating your account.",
  },
  {
    q: "How do I check if Admin approved or rejected my application?",
    a: "Open your Dashboard or go to E-Services → Track Application. You can see your application status, each document image's Verified/Rejected status, and Admin's remarks in real time.",
  },
  {
    q: "How do I access official Bihar Bhumi Jamabandi, Dakhil-Kharij, or Bhu-Naksha?",
    a: "Visit the Land Records page from the top menu. Every service card links directly to its exact official Bihar Bhumi government portal page.",
  },
  {
    q: "Who can I contact for support in Bihar?",
    a: `You can call ${BRANDING.phoneDisplay} or email ${BRANDING.email}. Our Head Office is in ${BRANDING.headOffice}, and ${BRANDING.upcomingOffice}.`,
  },
];

export function FaqPage() {
  const [query, setQuery] = useState("");
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const filtered = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50/70 py-10">
      <div className="container max-w-3xl space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 to-blue-950 p-8 text-white shadow-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Help Center • FAQs
          </span>
          <h1 className="mt-3 text-3xl font-extrabold">Frequently Asked Questions</h1>
          <div className="relative mt-4">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g. Cloudinary, Google, Mutation)..."
              className="w-full rounded-xl bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-bold text-slate-900 hover:bg-slate-50"
                >
                  <span className="text-sm sm:text-base">{item.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition ${isOpen ? "rotate-180" : ""}`} />
                </button>
                {isOpen && <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function VideoTutorialsPage() {
  const tutorials = [
    {
      title: "Bihar Jamin Registry & Stamp Duty Process",
      duration: "Property Registry",
      desc: "Understand Bihar stamp duty, registration fee calculation, and online registry steps.",
      embedId: "Nv-g26BbiGk",
    },
    {
      title: "Bihar Dakhil-Kharij (Mutation) Online Guide",
      duration: "Bihar Bhumi",
      desc: "Complete step-by-step online mutation process on the Bihar Bhumi portal.",
      embedId: "kBKvY8nDIxo",
    },
    {
      title: "How to Check Jamabandi Panji Online",
      duration: "Land Records",
      desc: "Find your Khata, Khesra, and Jamabandi Panji number online in Bihar.",
      embedId: "M01OZeI6iVg",
    },
    {
      title: "Bihar Bhumi Official Revenue Video Training",
      duration: "Official Govt Resource",
      desc: "Training videos on Jamabandi, Dakhil-Kharij, Parimarjan Plus, and Land Records.",
      externalUrl: "https://sites.google.com/view/itcell-drlr-bih/revenue-tutorials",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 py-10">
      <div className="container max-w-5xl space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 to-indigo-950 p-8 text-white shadow-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200">
            <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Video Tutorials
          </span>
          <h1 className="mt-3 text-3xl font-extrabold">Step-by-Step Video Guides</h1>
          <p className="mt-2 text-sm text-slate-300">
            Learn Bihar property registry, Dakhil-Kharij, and Jamabandi verification step by step.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {tutorials.map((t) => (
            <div key={t.title} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {t.embedId ? (
                <div className="aspect-video bg-slate-900">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${t.embedId}?rel=0`}
                    title={t.title}
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              ) : (
                <div className="flex aspect-video flex-col items-center justify-center bg-gradient-to-br from-blue-700 to-indigo-900 p-6 text-center text-white">
                  <PlayCircle className="mb-3 h-12 w-12 text-blue-200" />
                  <p className="font-bold">Bihar Revenue Department Training Hub</p>
                  <a
                    href={t.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-900 hover:bg-blue-50"
                  >
                    Open Official Videos <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
              <div className="p-5">
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-primary-700">
                  {t.duration}
                </span>
                <h2 className="mt-2 text-lg font-bold text-slate-900">{t.title}</h2>
                <p className="mt-1 text-sm text-slate-600">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HelpdeskPage() {
  return (
    <div className="min-h-screen bg-slate-50/70 py-10">
      <div className="container max-w-4xl space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 to-blue-950 p-8 text-white shadow-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200">
            <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
            24x7 Helpdesk
          </span>
          <h1 className="mt-3 text-3xl font-extrabold">KANHAIYA Citizen Helpdesk</h1>
          <p className="mt-2 text-sm text-slate-300">
            Direct support from our Lakhisarai Head Office team led by {BRANDING.founderName}.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Direct Contact</h2>
            <div className="flex items-center gap-3 text-sm">
              <UserCheck className="h-5 w-5 text-primary-600" />
              <span><strong>{BRANDING.founderName}</strong> — {BRANDING.founderRole}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="h-5 w-5 text-emerald-600" />
              <a href={`tel:+91${BRANDING.phone}`} className="font-semibold text-slate-900 hover:text-primary-600">
                {BRANDING.phoneDisplay}
              </a>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Mail className="h-5 w-5 text-indigo-600" />
              <a href={`mailto:${BRANDING.email}`} className="font-semibold text-slate-900 hover:text-primary-600">
                {BRANDING.email}
              </a>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <MapPin className="mt-0.5 h-5 w-5 text-amber-600" />
              <span>
                <strong>{BRANDING.headOffice}</strong>
                <br />
                <span className="text-slate-500">{BRANDING.upcomingOffice}</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Raise a Support Ticket</h2>
              <p className="mt-2 text-sm text-slate-600">
                Need help with an application, document verification, or land record discrepancy? Submit a ticket directly to our admin team.
              </p>
            </div>
            <Link
              to="/contact"
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white hover:bg-primary-700"
            >
              Open Support Form →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LegalInfoPage({ title, summary }: { title: string; summary: string }) {
  return (
    <div className="min-h-screen bg-slate-50/70 py-10">
      <div className="container max-w-3xl">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{summary}</p>
          <div className="mt-6 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
            Operated by {BRANDING.portalName} ({BRANDING.founderName}, {BRANDING.headOffice}). Contact: {BRANDING.email} • {BRANDING.phoneDisplay}.
          </div>
        </div>
      </div>
    </div>
  );
}

