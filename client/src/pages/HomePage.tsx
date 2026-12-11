import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  FileText,
  Calculator,
  Map,
  Globe,
  Info,
  Search,
  Layers,
  MapPin,
  Clock,
  ShieldCheck,
  ArrowRight,
  Building2,
} from "lucide-react";
import { useIsAuthenticated } from "../store/authStore";
import { BRANDING } from "../constants/branding";
import { landingApi } from "../services/api/landingApi";
import {
  FALLBACK_DISTRICTS,
  FALLBACK_FAQS,
  FALLBACK_LANDING_SERVICES,
  FALLBACK_NOTICES,
} from "../constants/landingDefaults";
import {
  CompleteSolutionsSection,
  PropertyDiscoverySection,
} from "../components/landing/LandingSolutionsAndDiscovery";
import {
  RegistryMunshiSection,
  SurveyAminSection,
} from "../components/landing/RegistryAndSurveySections";
import {
  BiharDistrictCoverageSection,
  ConstructionSection,
} from "../components/landing/ConstructionAndDistrictSections";
import {
  HowItWorksAndTrustSections,
  SmartToolsSection,
} from "../components/landing/ProcessTrustAndToolsSections";
import {
  ConsultationBannerSection,
  HomeKnowledgeSection,
  MobileStickyActionBar,
  NoticesAndGovResourcesSection,
  TestimonialsAndFaqSections,
} from "../components/landing/KnowledgeNoticesFaqConsultationSections";

const HERO_IMAGE =
  "https://res.cloudinary.com/xk4jdoao/image/upload/v1784773574/ChatGPT_Image_Jul_23_2026_07_55_59_AM_qgpfx9.png";

const FEATURE_CARDS = [
  {
    to: "/property-registration",
    icon: FileText,
    title: "Property Registration",
    desc: "Get assistance with property registration and documentation readiness",
    cta: "Register Now",
    color: "bg-blue-50 text-blue-600",
    bar: "from-blue-500 to-blue-400",
  },
  {
    to: "/rate-calculator",
    icon: Calculator,
    title: "Rate & Stamp Duty Calculator",
    desc: "Estimate property rate, stamp duty & registration charges cleanly",
    cta: "Calculate Now",
    color: "bg-green-50 text-green-600",
    bar: "from-emerald-500 to-emerald-400",
  },
  {
    to: "/land-records",
    icon: Map,
    title: "Land Records",
    desc: "Access official Jamabandi, Khata, Khesra & Dakhil-Kharij guidance",
    cta: "Search Records",
    color: "bg-purple-50 text-purple-600",
    bar: "from-purple-500 to-purple-400",
  },
  {
    to: "/e-services",
    icon: Globe,
    title: "Government E-Services",
    desc: "Explore Bihar Bhumi, Parimarjan Plus, LPC & portal workflows",
    cta: "Explore e-Services",
    color: "bg-orange-50 text-orange-600",
    bar: "from-orange-500 to-orange-400",
  },
  {
    to: "/property-info",
    icon: Info,
    title: "Property Information",
    desc: "Read practical rules, checklists & verified Bihar property guides",
    cta: "Read Guides",
    color: "bg-cyan-50 text-cyan-600",
    bar: "from-cyan-500 to-cyan-400",
  },
];

// Genuine verified pillars only (zero fabricated processing timelines or satisfaction % claims)
const HERO_PILLARS = [
  { icon: Layers, value: "Complete", label: "Property Services" },
  { icon: MapPin, value: "38 Districts", label: "Bihar Focused" },
  { icon: Clock, value: "Digital & Offline", label: "Assistance Support" },
  { icon: ShieldCheck, value: "Transparent", label: "Independent Guidance" },
];

export function HomePage() {
  const isAuthenticated = useIsAuthenticated();
  const prefersReduced = useReducedMotion();
  const [consultService, setConsultService] = useState<string | undefined>(undefined);
  const [consultDistrict, setConsultDistrict] = useState<string | undefined>(undefined);

  const { data: overview } = useQuery({
    queryKey: ["landing-overview"],
    queryFn: landingApi.getOverview,
    staleTime: 60_000,
  });

  // Home SEO + Structured Data (Independent Business Organization)
  useEffect(() => {
    document.title =
      "KANHAIYA PROPERTY | Property Services, Registration, Land Records & Construction in Bihar";
    const metaDesc =
      "From Land to Landmark — Independent property assistance across Bihar for land buying/selling, registration paperwork, land records guidance, Amin survey coordination, and home construction.";
    let descTag = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!descTag) {
      descTag = document.createElement("meta");
      descTag.name = "description";
      document.head.appendChild(descTag);
    }
    descTag.content = metaDesc;

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = "https://www.kanhaiya-property.online/";

    const ldId = "kanhaiya-home-jsonld";
    let script = document.getElementById(ldId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = ldId;
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: "KANHAIYA PROPERTY",
      url: "https://www.kanhaiya-property.online",
      telephone: BRANDING.phoneDisplay,
      email: BRANDING.email,
      founder: BRANDING.founderName,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lakhisarai",
        addressRegion: "Bihar",
        addressCountry: "IN",
      },
      areaServed: "Bihar, India",
      description: metaDesc,
    });
    return () => {
      document.getElementById(ldId)?.remove();
    };
  }, []);

  const jumpToConsultation = (opts: { service?: string; district?: string }) => {
    if (opts.service) setConsultService(opts.service);
    if (opts.district) setConsultDistrict(opts.district);
    document
      .getElementById("consultation-section")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div id="main-content" className="bg-[#F8FAFC] text-[#0F172A]">
      {/* SECTION 01 — PRESERVED HERO SECTION */}
      <section className="relative isolate flex min-h-[600px] items-center overflow-hidden bg-ink-900 sm:min-h-[650px]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${HERO_IMAGE}')` }}
          aria-hidden="true"
        />

        <div className="container relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="max-w-xl py-16 sm:py-0"
          >
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <img
                src={BRANDING.logoUrl}
                alt="KANHAIYA Logo"
                className="h-12 w-12 rounded-2xl border border-slate-200 bg-white object-contain p-0.5 shadow-sm"
              />
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs sm:text-sm font-medium text-slate-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-primary-600" aria-hidden="true" />
                Independent Property Platform • {BRANDING.taglineHindi}
              </span>
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.15] text-ink-900 sm:text-5xl">
              Welcome to <span className="text-primary-600">KANHAIYA</span>
              <br />
              Property Registration Portal
            </h1>

            <p className="mt-4 max-w-lg text-base sm:text-lg text-ink-600 leading-relaxed">
              From Land to Landmark — Property Registration Assistance, Rate Calculator,
              Land Records Guidance & Complete Property Solutions in Bihar.
            </p>

            <div className="mt-7 flex flex-wrap gap-4">
              <Link
                to={isAuthenticated ? "/property-registration" : "/register"}
                className="flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 font-semibold text-white shadow-md shadow-primary-600/25 transition hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-lg"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Register Property
              </Link>
              <Link
                to="/land-records"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Search Land Records
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl">
              {HERO_PILLARS.map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-50 border border-blue-100">
                    <Icon className="h-4 w-4 text-primary-600" aria-hidden="true" />
                  </span>
                  <span className="text-xs leading-tight">
                    <span className="block font-bold text-ink-900">{value}</span>
                    <span className="text-ink-600 text-[11px]">{label}</span>
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 02 — OVERLAPPING QUICK DIGITAL SERVICES BAR */}
      <section className="relative z-10 mx-auto -mt-10 max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-md">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            <div className="xl:col-span-3 flex flex-col justify-center pr-2 border-b xl:border-b-0 xl:border-r border-[#E2E8F0] pb-4 xl:pb-0">
              <h2 className="text-lg font-extrabold text-[#0F172A] leading-snug">
                Access Essential Property Services
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                Everything you need for your property journey, available in one
                convenient place.
              </p>
            </div>

            <div className="xl:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {FEATURE_CARDS.map(({ to, icon: Icon, title, desc, cta, color, bar }, i) => (
                <motion.div
                  key={to}
                  initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.25, delay: i * 0.04 }}
                  className="h-full"
                >
                  <Link
                    to={to}
                    className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 hover:bg-white hover:border-[#2563EB] hover:shadow-sm transition-all"
                  >
                    <Building2
                      className="pointer-events-none absolute -right-3 -top-3 h-16 w-16 text-slate-900/[0.03] transition-transform group-hover:scale-110"
                      aria-hidden="true"
                    />
                    <span
                      className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${bar} opacity-0 transition-opacity group-hover:opacity-100`}
                      aria-hidden="true"
                    />
                    <div>
                      <span
                        className={`mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl ${color}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h3 className="text-xs sm:text-[13px] font-bold text-[#0F172A]">
                        {title}
                      </h3>
                      <p className="mt-1 text-[11px] leading-snug text-[#64748B] line-clamp-2">
                        {desc}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#2563EB] group-hover:translate-x-0.5 transition-transform">
                      <span>{cta}</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03 — COMPLETE PROPERTY SOLUTIONS (8 CARDS + SIDE PILLARS) */}
      <CompleteSolutionsSection
        services={
          overview?.services && overview.services.length > 0
            ? overview.services
            : FALLBACK_LANDING_SERVICES
        }
        onTriggerEnquiry={(service) => jumpToConsultation({ service })}
      />

      {/* SECTION 04 — BUY, SELL OR RENT DISCOVERY WORKFLOW */}
      <PropertyDiscoverySection />

      {/* SECTION 05 — REGISTRY & MUNSHI DOCUMENTATION */}
      <RegistryMunshiSection
        onRequestDocsAssistance={(service) => jumpToConsultation({ service })}
      />

      {/* SECTION 06 — LAND SURVEY, AMIN & INTERACTIVE CONVERTER */}
      <SurveyAminSection
        onRequestSurvey={(service) => jumpToConsultation({ service })}
      />

      {/* SECTION 07 — BUILDING & CONSTRUCTION + TIMELINE + ENQUIRY FORM */}
      <ConstructionSection
        services={
          overview?.services && overview.services.length > 0
            ? overview.services
            : FALLBACK_LANDING_SERVICES
        }
      />

      {/* SECTION 08 — BIHAR 38-DISTRICT SVG MAP & COVERAGE */}
      <BiharDistrictCoverageSection
        districts={
          overview?.districts && overview.districts.length > 0
            ? overview.districts
            : FALLBACK_DISTRICTS
        }
        onEnquireDistrict={(district) => jumpToConsultation({ district })}
      />

      {/* SECTION 09 & 10 — HOW IT WORKS + WHY CHOOSE KANHAIYA PROPERTY */}
      <HowItWorksAndTrustSections />

      {/* SECTION 11 — SMART PROPERTY TOOLS */}
      <SmartToolsSection />

      {/* SECTION 12 — KNOWLEDGE CENTRE BLOGS & LAZY VIDEOS */}
      <HomeKnowledgeSection
        posts={overview?.latestPosts ?? []}
        videos={overview?.videos ?? []}
      />

      {/* SECTION 13 — IMPORTANT NOTICES & OFFICIAL GOVERNMENT RESOURCES */}
      <NoticesAndGovResourcesSection
        notices={
          overview?.notices && overview.notices.length > 0
            ? overview.notices
            : FALLBACK_NOTICES
        }
      />

      {/* SECTION 14 (VERIFIED REVIEWS IF PRESENT) & SECTION 15 (FAQS) */}
      <TestimonialsAndFaqSections
        testimonials={overview?.testimonials ?? []}
        faqs={
          overview?.faqs && overview.faqs.length > 0 ? overview.faqs : FALLBACK_FAQS
        }
      />

      {/* SECTION 16 — HIGH-CONVERSION PROPERTY CONSULTATION BANNER */}
      <ConsultationBannerSection
        preselectedService={consultService}
        preselectedDistrict={consultDistrict}
      />

      {/* MOBILE COMPACT ACTION BAR */}
      <MobileStickyActionBar />
    </div>
  );
}
