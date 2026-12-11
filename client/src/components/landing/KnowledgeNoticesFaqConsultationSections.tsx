import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  HelpCircle,
  Megaphone,
  MessageCircle,
  Phone,
  ShieldAlert,
  Star,
  Video,
} from "lucide-react";
import { Link } from "react-router-dom";
import { AxiosError } from "axios";
import type { BlogPostSummary, VideoResource } from "../../services/api/blogApi";
import {
  landingApi,
  type ClientTestimonial,
  type PortalFaq,
  type PortalNotice,
} from "../../services/api/landingApi";
import { BIHAR_DISTRICTS } from "../../constants/biharDistricts";
import { resolveBlogThumbnail } from "../../constants/blogThumbnails";
import { BRANDING } from "../../constants/branding";

/* -------------------------------------------------------------------------- */
/* SECTION 12 — KNOWLEDGE CENTRE & BLOG + EDUCATIONAL VIDEOS                  */
/* -------------------------------------------------------------------------- */

export function HomeKnowledgeSection({
  posts,
  videos,
}: {
  posts: BlogPostSummary[];
  videos: VideoResource[];
}) {
  const [selectedVideoIdx, setSelectedVideoIdx] = useState(0);
  const [playVideo, setPlayVideo] = useState(false);

  const visiblePosts = posts.slice(0, 6);
  const activeVideo = videos[selectedVideoIdx] ?? videos[0] ?? null;

  return (
    <section
      id="knowledge-section"
      className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16 scroll-mt-20 space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563EB]">
            <BookOpen className="h-3.5 w-3.5" />
            KNOWLEDGE CENTRE
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Property Knowledge That Empowers You
          </h2>
          <p className="text-sm text-[#64748B] max-w-2xl">
            Explore practical guides, land records, registration procedures,
            construction tips and real estate insights for Bihar.
          </p>
        </div>

        <Link
          to="/blog"
          className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-[#2563EB] hover:border-[#2563EB] hover:bg-[#EFF6FF] transition-colors shrink-0"
        >
          <span>View All Articles</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Latest 6 Published Blog Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visiblePosts.map((post) => {
          const thumb = resolveBlogThumbnail(post.coverImageUrl, post.slug);
          const dateLabel = post.publishedAt
            ? new Date(post.publishedAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "";
          return (
            <article
              key={post.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs hover:shadow-md transition-all"
            >
              <Link
                to={`/blog/${post.slug}`}
                className="relative aspect-video bg-slate-100 overflow-hidden"
              >
                <img
                  src={thumb}
                  alt={post.coverAlt || post.title}
                  loading="lazy"
                  className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                {post.category && (
                  <span className="absolute top-3 left-3 rounded-md bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#2563EB] shadow-xs">
                    {post.category}
                  </span>
                )}
              </Link>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-[11px] text-[#64748B]">
                    {dateLabel && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {dateLabel}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {post.readingTimeEn || 5} min read
                    </span>
                  </div>
                  <Link to={`/blog/${post.slug}`}>
                    <h3 className="text-sm sm:text-base font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                  </Link>
                  {post.excerpt && (
                    <p className="text-xs leading-relaxed text-[#64748B] line-clamp-2">
                      {post.excerpt}
                    </p>
                  )}
                </div>

                <Link
                  to={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:text-[#1E40AF] pt-2 border-t border-slate-100"
                >
                  <span>Read Article</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* Separate Lazy-Loaded Educational Video Section */}
      {activeVideo && (
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-7 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 relative aspect-video overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F172A]">
              <iframe
                key={`${activeVideo.youtubeId}-${playVideo ? "play" : "idle"}`}
                title={activeVideo.title}
                src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?rel=0&modestbranding=1&playsinline=1${
                  playVideo ? "&autoplay=1" : ""
                }`}
                className="h-full w-full"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#2563EB]">
                <Video className="h-3.5 w-3.5" />
                <span>Educational Video Guides</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A]">
                {activeVideo.title}
              </h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Creator: <strong className="text-[#0F172A]">{activeVideo.creatorName}</strong> —{" "}
                {activeVideo.description}
              </p>

              <div className="space-y-2">
                {videos.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedVideoIdx(idx);
                      setPlayVideo(true);
                    }}
                    className={`w-full flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                      idx === selectedVideoIdx
                        ? "border-[#2563EB] bg-[#EFF6FF] font-bold text-[#1E40AF]"
                        : "border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#2563EB]"
                    }`}
                  >
                    <span className="truncate">{v.title}</span>
                    <span className="text-[10px] shrink-0 text-[#64748B]">
                      {v.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* SECTION 13 — IMPORTANT NOTICES & GOVERNMENT RESOURCES                      */
/* -------------------------------------------------------------------------- */

const OFFICIAL_GOV_RESOURCES = [
  {
    name: "Bihar Bhumi Portal (Jamabandi, Khata, Dakhil-Kharij, LPC)",
    url: "https://biharbhumi.bihar.gov.in",
    tag: "Revenue & Land Reforms (.gov.in)",
  },
  {
    name: "e-Nibandhan Bihar (Deed Registration & Appointments)",
    url: "https://enibandhan.bihar.gov.in",
    tag: "Registration Dept (.gov.in)",
  },
  {
    name: "Bhumi Jankari (MVR Circle Rate & Property Search)",
    url: "https://bhumijankari.bihar.gov.in",
    tag: "Registry Valuation (.gov.in)",
  },
  {
    name: "Parimarjan Plus (Online Jamabandi Correction)",
    url: "https://biharbhumi.bihar.gov.in",
    tag: "Record Rectification (.gov.in)",
  },
  {
    name: "Online Bhu-Lagan (Bihar Land Revenue Tax Payment)",
    url: "https://www.bhulagan.bihar.gov.in",
    tag: "Revenue Payment (.gov.in)",
  },
  {
    name: "Bihar RERA (Apartment & Builder Verification)",
    url: "https://rera.bihar.gov.in",
    tag: "Real Estate Regulatory (.gov.in)",
  },
];

export function NoticesAndGovResourcesSection({
  notices,
}: {
  notices: PortalNotice[];
}) {
  return (
    <section
      id="notices-resources"
      className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16 scroll-mt-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 6 Cols: Important Notices */}
        <div className="lg:col-span-6 rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <h2 className="inline-flex items-center gap-2 text-lg sm:text-xl font-extrabold text-[#0F172A]">
              <Megaphone className="h-5 w-5 text-[#2563EB]" />
              <span>Important Notices & Updates</span>
            </h2>
            <span className="text-[11px] font-semibold text-[#64748B]">
              Verified Portal Bulletins
            </span>
          </div>

          <div className="space-y-3">
            {notices.map((n) => (
              <div
                key={n.id}
                className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 font-bold text-[#1E40AF]">
                    {n.category}
                  </span>
                  <span className="text-[#64748B]">
                    {new Date(n.publishedDate).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#0F172A]">{n.title}</h3>
                <p className="text-xs leading-relaxed text-[#64748B]">{n.summary}</p>
                {n.sourceUrl && (
                  <div className="pt-1">
                    {n.isExternal ? (
                      <a
                        href={n.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] hover:underline"
                      >
                        <span>
                          External Official Link: {n.sourceName || n.sourceUrl}
                        </span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <Link
                        to={n.sourceUrl}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] hover:underline"
                      >
                        <span>{n.sourceName || "View Details"}</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right 6 Cols: Useful Official Government Links */}
        <div className="lg:col-span-6 rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                Official Government Resources
              </h2>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#64748B]">
                External .gov.in Portals
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {OFFICIAL_GOV_RESOURCES.map((res) => (
                <a
                  key={res.name}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 hover:border-[#2563EB] hover:bg-white transition-all flex flex-col justify-between gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase text-[#2563EB]">
                      {res.tag}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#2563EB] shrink-0" />
                  </div>
                  <div className="text-xs font-bold text-[#0F172A] leading-snug">
                    {res.name}
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-3.5 text-[11px] leading-relaxed text-amber-950 flex items-start gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>Independence Notice:</strong> External `.gov.in` links above open
              official Government of Bihar portals directly in a new tab. KANHAIYA
              PROPERTY is an independent private assistance platform and does not claim
              government partnership or authorization.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* SECTION 14 (CONDITIONAL) & SECTION 15 — CLIENT EXPERIENCES + FAQ ACCORDION */
/* -------------------------------------------------------------------------- */

export function TestimonialsAndFaqSections({
  testimonials,
  faqs,
}: {
  testimonials: ClientTestimonial[];
  faqs: PortalFaq[];
}) {
  const prefersReduced = useReducedMotion();
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null);
  const [reviewIndex, setReviewIndex] = useState(0);

  useEffect(() => {
    if (!openFaqId && faqs.length > 0) {
      setOpenFaqId(faqs[0].id);
    }
  }, [faqs, openFaqId]);

  const approvedReviews = testimonials.filter((t) => t.isVerified && t.isApproved);
  const activeReview =
    approvedReviews.length > 0
      ? approvedReviews[reviewIndex % approvedReviews.length]
      : null;

  return (
    <section
      id="faqs-section"
      className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16 scroll-mt-20 space-y-8"
    >
      {/* Section 14 — Shown STRICTLY only when verified approved client reviews exist */}
      {activeReview && (
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563EB]">
                VERIFIED CLIENT EXPERIENCES
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                What Our Clients Say
              </h2>
            </div>
            {approvedReviews.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous review"
                  onClick={() =>
                    setReviewIndex(
                      (i) => (i - 1 + approvedReviews.length) % approvedReviews.length,
                    )
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] hover:border-[#2563EB] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next review"
                  onClick={() =>
                    setReviewIndex((i) => (i + 1) % approvedReviews.length)
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] hover:border-[#2563EB] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            {activeReview.photoUrl && (
              <img
                src={activeReview.photoUrl}
                alt={activeReview.clientName}
                className="h-16 w-16 rounded-full object-cover border border-[#E2E8F0] shrink-0"
              />
            )}
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-1">
                {Array.from({ length: activeReview.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-amber-400 text-amber-500"
                  />
                ))}
              </div>
              <p className="text-sm text-[#0F172A] leading-relaxed">
                “{activeReview.reviewText}”
              </p>
              <div className="text-xs font-bold text-[#1E40AF]">
                {activeReview.clientName} · {activeReview.district} (
                {activeReview.serviceReceived})
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 15 — Accessible Animated FAQ Accordion */}
      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-9 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563EB]">
              <HelpCircle className="h-3.5 w-3.5" />
              COMMON QUESTIONS
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              Frequently Asked Questions
            </h2>
          </div>
          <Link
            to="/help/faq"
            className="text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1"
          >
            <span>Open Help FAQ Page</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {faqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden self-start"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-xs sm:text-sm font-bold text-[#0F172A] hover:bg-white transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#2563EB] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden border-t border-[#E2E8F0] bg-white px-4 py-3.5 text-xs sm:text-[13px] leading-relaxed text-[#64748B]"
                    >
                      {faq.answer}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* SECTION 16 — HIGH-CONVERSION PROPERTY CONSULTATION BANNER & FORM           */
/* -------------------------------------------------------------------------- */

const CONSULTATION_CATEGORIES = [
  "Land Buying & Selling",
  "Property Registration Assistance",
  "Deed Drafting / Munshi Support",
  "Dakhil-Kharij / Land Records",
  "Land Survey & Amin Coordination",
  "House / Commercial Construction",
  "Architectural Floor Plan & Renovation",
  "Home Loan & Valuation Guidance",
  "Property Legal Referral",
];

export function ConsultationBannerSection({
  preselectedService,
  preselectedDistrict,
}: {
  preselectedService?: string;
  preselectedDistrict?: string;
}) {
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState(preselectedDistrict || "Lakhisarai");
  const [serviceCategory, setServiceCategory] = useState(
    preselectedService || CONSULTATION_CATEGORIES[0],
  );
  const [locality, setLocality] = useState("");
  const [preferredContact, setPreferredContact] = useState<"Call" | "WhatsApp" | "Email">(
    "Call",
  );
  const [requirementText, setRequirementText] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(true);
  const [honeypot, setHoneypot] = useState("");

  const [status, setStatus] = useState<"idle" | "submitting" | "ok" | "err">("idle");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (preselectedService) setServiceCategory(preselectedService);
  }, [preselectedService]);

  useEffect(() => {
    if (preselectedDistrict) setDistrict(preselectedDistrict);
  }, [preselectedDistrict]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");
    try {
      const resp = await landingApi.submitEnquiry({
        _hp: honeypot,
        enquiryType: "GENERAL_CONSULTATION",
        fullName,
        mobile,
        email: email.trim() || undefined,
        district,
        locality: locality.trim() || undefined,
        serviceCategory,
        preferredContact,
        requirementText,
        consentAccepted,
      });
      setStatus("ok");
      setFeedback(
        resp.message ||
          "Enquiry submitted successfully! Our team will contact you via your preferred method.",
      );
      setFullName("");
      setMobile("");
      setEmail("");
      setLocality("");
      setRequirementText("");
    } catch (err) {
      setStatus("err");
      setFeedback(
        err instanceof AxiosError
          ? err.response?.data?.message ?? "Failed to submit enquiry."
          : "Failed to submit enquiry.",
      );
    }
  }

  return (
    <section
      id="consultation-section"
      className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pb-16 scroll-mt-20"
    >
      <div className="relative overflow-hidden rounded-3xl bg-[#0F172A] text-white shadow-xl border border-slate-800">
        {/* Subtle Architectural Skyline Backdrop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 220"
          className="pointer-events-none absolute bottom-0 right-0 w-96 opacity-10"
        >
          <path
            d="M20,210 L20,120 L75,120 L75,70 L145,70 L145,140 L200,140 L200,45 L285,45 L285,210 M310,210 L310,95 L410,95 L410,30 L495,30 L495,210 M520,210 L520,110 L620,110 L620,65 L710,65 L710,210"
            fill="none"
            stroke="#C9A66B"
            strokeWidth="2.5"
          />
        </svg>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 items-center">
          {/* Left 5 Cols Editorial + Photorealistic Advisor Image + Direct Call/WhatsApp */}
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C9A66B]/40 bg-white/5 px-3.5 py-1 text-xs font-bold text-[#C9A66B]">
              One Platform. Complete Property Solutions.
            </span>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
              Your Next Property Decision Starts Here.
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed">
              Buying land, registering property, planning construction or looking for
              professional property assistance? Tell us your requirements.
            </p>

            <div className="overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
              <img
                src="https://res.cloudinary.com/xk4jdoao/image/upload/v1797018936/kanhaiya-landing/consultation-advisor.webp"
                alt="Property consultation advisor assisting a family with land plans and registration checklists"
                loading="lazy"
                className="aspect-video w-full object-cover"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={`tel:+91${BRANDING.phone}`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/20 transition-colors"
              >
                <Phone className="h-4 w-4 text-[#C9A66B]" />
                <span>Call Us ({BRANDING.phoneDisplay})</span>
              </a>
              <a
                href={`https://wa.me/91${BRANDING.phone}?text=${encodeURIComponent(
                  "Hello KANHAIYA PROPERTY, I need property assistance in Bihar.",
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>

          {/* Right 7 Cols Validated Enquiry Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-2xl border border-white/15 bg-white text-[#0F172A] p-5 sm:p-7 space-y-4 shadow-lg"
          >
            {/* Hidden spam honeypot */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Full Name *
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Mobile Number *
                </label>
                <input
                  required
                  type="tel"
                  pattern="[6-9][0-9]{9}"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit Indian mobile"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  District *
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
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
                  Service Category *
                </label>
                <select
                  value={serviceCategory}
                  onChange={(e) => setServiceCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                >
                  {CONSULTATION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Property Location / Locality (Optional)
                </label>
                <input
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="Anchal / Mauza / Ward"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Preferred Contact Method
              </label>
              <div className="flex flex-wrap gap-3 text-xs font-semibold">
                {(["Call", "WhatsApp", "Email"] as const).map((method) => (
                  <label key={method} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="preferredContact"
                      checked={preferredContact === method}
                      onChange={() => setPreferredContact(method)}
                      className="accent-[#2563EB]"
                    />
                    <span>{method}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Requirement Description *
              </label>
              <textarea
                required
                minLength={8}
                rows={3}
                value={requirementText}
                onChange={(e) => setRequirementText(e.target.value)}
                placeholder="Describe your property, registration, survey, or construction need (please do not share Aadhaar/PAN numbers here)..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-2 text-xs text-[#64748B] cursor-pointer">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                required
                className="mt-0.5 accent-[#2563EB]"
              />
              <span>
                I give consent for KANHAIYA PROPERTY to contact me regarding this enquiry.
              </span>
            </label>

            {status === "ok" && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}
            {status === "err" && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                {feedback}
              </div>
            )}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span>
                {status === "submitting"
                  ? "Sending Enquiry..."
                  : "Request Property Assistance"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* MOBILE QUICK ACTION BAR (Avoids floating AI Chat button on bottom-right)   */
/* -------------------------------------------------------------------------- */

export function MobileStickyActionBar() {
  return (
    <div className="sm:hidden fixed bottom-3 left-3 right-20 z-20 flex items-center justify-around rounded-2xl border border-[#E2E8F0] bg-white/95 p-1.5 shadow-lg backdrop-blur-sm">
      <a
        href={`tel:+91${BRANDING.phone}`}
        className="flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-bold text-[#0F172A]"
      >
        <Phone className="h-3.5 w-3.5 text-[#2563EB]" />
        <span>Call</span>
      </a>
      <a
        href={`https://wa.me/91${BRANDING.phone}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-bold text-emerald-700"
      >
        <MessageCircle className="h-3.5 w-3.5" />
        <span>WhatsApp</span>
      </a>
      <a
        href="#property-solutions"
        className="flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-bold text-[#0F172A]"
      >
        <BookOpen className="h-3.5 w-3.5 text-[#2563EB]" />
        <span>Services</span>
      </a>
      <a
        href="#consultation-section"
        className="rounded-xl bg-[#2563EB] px-3 py-1.5 text-[11px] font-bold text-white"
      >
        Enquiry
      </a>
    </div>
  );
}

