import { type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  FileText,
  Languages,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import { BLOG_COPY, type BlogLang } from "../../constants/blogI18n";
import { BLOG_HERO_IMAGE } from "../../constants/blogThumbnails";

interface BlogHeroProps {
  lang: BlogLang;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit: (e: FormEvent) => void;
  onQuickTag: (query: string) => void;
  publishedCount: number;
}

export function BlogHero({
  lang,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onQuickTag,
  publishedCount,
}: BlogHeroProps) {
  const prefersReduced = useReducedMotion();
  const copy = BLOG_COPY[lang];
  const fontClass = lang === "hi" ? "font-hindi" : "";

  const headlineLine1 =
    lang === "hi" ? "बिहार में जमीन, मकान और" : "Your Complete Guide to";
  const headlineLine2 =
    lang === "hi" ? "संपत्ति की संपूर्ण जानकारी" : "Property in Bihar";

  return (
    <section
      className={`relative w-full overflow-hidden bg-[#0A254D] text-white ${fontClass}`}
    >
      {/* Bright Full-Bleed Architectural Background Photo */}
      <img
        src={BLOG_HERO_IMAGE}
        alt={
          lang === "hi"
            ? "बिहार में आधुनिक आवासीय भवन एवं निर्माण विकास"
            : "Modern residential property and construction development in Bihar"
        }
        className="absolute inset-0 h-full w-full object-cover object-right select-none"
        loading="eager"
      />

      {/* Curved Navy Sweep + Crisp Golden Separator matching reference banner */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
      >
        <defs>
          <linearGradient id="heroNavySweep" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#071C3B" stopOpacity="0.98" />
            <stop offset="68%" stopColor="#0B2852" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#123A70" stopOpacity="0.88" />
          </linearGradient>
        </defs>
        {/* Solid Navy Curved Left Backdrop */}
        <path
          d="M0,0 L745,0 C695,120 645,240 580,360 L0,360 Z"
          fill="url(#heroNavySweep)"
        />
        {/* Crisp Accent Gold Curve Seam */}
        <path
          d="M745,0 C695,120 645,240 580,360"
          fill="none"
          stroke="#EABF58"
          strokeWidth="3.5"
        />
      </svg>

      {/* Mobile / Tablet Scrim & Subtle Center-Bottom Readability Scrim for Stats */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 lg:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(7,28,59,0.92) 0%, rgba(11,40,82,0.84) 62%, rgba(7,26,51,0.90) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-28 lg:block"
        style={{
          background:
            "linear-gradient(to top, rgba(7,26,51,0.82) 0%, rgba(7,26,51,0.35) 55%, transparent 100%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 py-7 sm:py-9 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          {/* Left Editorial Column */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="lg:col-span-6 space-y-3.5"
          >
            <span className="inline-flex items-center rounded-full border border-white/30 bg-[#123668]/85 px-3.5 py-1 text-[11px] font-semibold tracking-wide text-slate-100">
              {copy.heroBadge}
            </span>

            <h1 className="text-[26px] sm:text-[34px] lg:text-[38px] font-extrabold leading-[1.15] tracking-tight">
              <span className="block text-white">{headlineLine1}</span>
              <span className="block text-[#EABF58]">{headlineLine2}</span>
            </h1>

            <p className="max-w-[490px] text-xs sm:text-[13.5px] leading-relaxed text-slate-200">
              {copy.heroDescription}
            </p>

            {/* White Rounded Search Input + Royal Blue Search Button */}
            <form
              onSubmit={onSearchSubmit}
              className="flex items-center gap-1.5 max-w-[490px] rounded-xl bg-white p-1 shadow-lg ring-1 ring-white/25 focus-within:ring-2 focus-within:ring-[#EABF58] transition-all"
            >
              <div className="flex flex-1 items-center gap-2 pl-3 pr-1">
                <Search className="h-4 w-4 text-slate-400 shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  aria-label={copy.searchPlaceholder}
                  className="w-full bg-transparent py-1.5 text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-lg bg-[#155EEF] px-5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#0B46C2] active:scale-[0.98] transition-all cursor-pointer shrink-0"
              >
                {copy.searchButton}
              </button>
            </form>

            {/* Popular Tags Row */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px]">
              <span className="font-medium text-slate-300 mr-0.5">
                {copy.popularLabel}
              </span>
              {copy.popularTags.map((tag) => (
                <button
                  key={tag.query}
                  type="button"
                  onClick={() => onQuickTag(tag.query)}
                  className="rounded-full border border-white/25 bg-[#0B2852]/70 px-2.5 py-0.5 font-medium text-slate-100 hover:bg-[#EABF58] hover:text-[#071A33] hover:border-[#EABF58] transition-colors cursor-pointer"
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Center-Bottom Inline 4 Stats Row (exact open icon style matching reference) */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.06, ease: "easeOut" }}
            className="lg:col-span-4 lg:pb-1"
          >
            <div className="grid grid-cols-4 gap-2 sm:gap-4 text-center">
              <div className="flex flex-col items-center">
                <MapPin className="h-5 w-5 text-[#EABF58] mb-1" />
                <div className="text-lg sm:text-xl font-extrabold text-white leading-none">
                  {copy.statDistrictsValue}
                </div>
                <div className="mt-1 text-[10px] sm:text-[11px] font-medium text-slate-200 leading-tight">
                  {copy.statDistrictsLabel}
                </div>
              </div>

              <div className="flex flex-col items-center">
                <FileText className="h-5 w-5 text-[#EABF58] mb-1" />
                <div className="text-lg sm:text-xl font-extrabold text-white leading-none">
                  {publishedCount}
                </div>
                <div className="mt-1 text-[10px] sm:text-[11px] font-medium text-slate-200 leading-tight">
                  {copy.statArticlesLabel}
                </div>
              </div>

              <div className="flex flex-col items-center">
                <Languages className="h-5 w-5 text-[#EABF58] mb-1" />
                <div className="text-sm sm:text-base font-extrabold text-white leading-tight pt-0.5">
                  {copy.statLangValue}
                </div>
                <div className="mt-1 text-[10px] sm:text-[11px] font-medium text-slate-200 leading-tight">
                  {copy.statLangLabel}
                </div>
              </div>

              <div className="flex flex-col items-center">
                <ShieldCheck className="h-5 w-5 text-[#EABF58] mb-1" />
                <div className="text-sm sm:text-base font-extrabold text-white leading-tight pt-0.5">
                  {copy.statFocusValue}
                </div>
                <div className="mt-1 text-[10px] sm:text-[11px] font-medium text-slate-200 leading-tight">
                  {copy.statFocusLabel}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right 2 Cols deliberately open so the sunlit villa stays completely clear */}
          <div className="hidden lg:block lg:col-span-2" />
        </div>
      </div>
    </section>
  );
}
