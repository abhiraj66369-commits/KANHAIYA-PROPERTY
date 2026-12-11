import { type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  FileText,
  Languages,
  MapPin,
  PhoneCall,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { BLOG_COPY, type BlogLang } from "../../constants/blogI18n";
import { BLOG_HERO_IMAGE } from "../../constants/blogThumbnails";

interface BlogHeroProps {
  lang: BlogLang;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit: (e: FormEvent) => void;
  onQuickTag: (query: string) => void;
  onExploreClick: () => void;
  publishedCount: number;
}

export function BlogHero({
  lang,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onQuickTag,
  onExploreClick,
  publishedCount,
}: BlogHeroProps) {
  const prefersReduced = useReducedMotion();
  const copy = BLOG_COPY[lang];
  const fontClass = lang === "hi" ? "font-hindi" : "";

  return (
    <section
      className={`relative overflow-hidden rounded-2xl bg-[#071A33] text-white shadow-lg border border-[#0B2545]/40 ${fontClass}`}
    >
      {/* Background photographic architecture image */}
      <img
        src={BLOG_HERO_IMAGE}
        alt={
          lang === "hi"
            ? "बिहार में आधुनिक आवासीय भवन एवं निर्माण विकास"
            : "Modern residential property and construction development in Bihar"
        }
        className="absolute inset-0 h-full w-full object-cover object-right opacity-85 select-none"
        loading="eager"
      />
      {/* Refined Navy gradient overlay ensuring crisp contrast over photo */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(7,26,51,0.96) 0%, rgba(11,37,69,0.88) 48%, rgba(11,37,69,0.52) 76%, rgba(7,26,51,0.28) 100%)",
        }}
      />

      <div className="relative z-10 px-5 py-8 sm:px-8 sm:py-11 lg:px-12 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          {/* Left Hero Editorial Column */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="lg:col-span-7 space-y-5"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#EABF58]/40 bg-[#0B2545]/80 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#EABF58]">
              <BookOpen className="h-3.5 w-3.5" />
              {copy.heroBadge}
            </span>

            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.18] tracking-tight text-white">
              {copy.heroHeading}
            </h1>

            <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-slate-200">
              {copy.heroDescription}
            </p>

            {/* Search bar */}
            <form
              onSubmit={onSearchSubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl rounded-xl bg-white p-1.5 shadow-xl ring-1 ring-white/20 focus-within:ring-2 focus-within:ring-[#EABF58] transition-all duration-200"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3">
                <Search className="h-4 w-4 text-slate-400 shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  aria-label={copy.searchPlaceholder}
                  className="w-full bg-transparent py-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#155EEF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B46C2] active:scale-[0.98] transition-all duration-150 cursor-pointer shrink-0"
              >
                <Search className="h-4 w-4" />
                <span>{copy.searchButton}</span>
              </button>
            </form>

            {/* Popular search pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-slate-300">{copy.popularLabel}</span>
              {copy.popularTags.map((tag) => (
                <button
                  key={tag.query}
                  type="button"
                  onClick={() => onQuickTag(tag.query)}
                  className="rounded-md border border-white/20 bg-white/10 px-2.5 py-1 font-medium text-slate-100 hover:bg-[#EABF58] hover:text-[#071A33] hover:border-[#EABF58] transition-colors duration-150 cursor-pointer"
                >
                  {tag.label}
                </button>
              ))}
            </div>

            {/* Hero Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onExploreClick}
                className="inline-flex items-center gap-2 rounded-lg bg-[#EABF58] px-4 py-2.5 text-sm font-bold text-[#071A33] hover:bg-[#f2ce74] transition-colors duration-150 cursor-pointer"
              >
                <span>{copy.exploreBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/help/contact"
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-[#0B2545]/75 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/15 transition-colors duration-150"
              >
                <PhoneCall className="h-4 w-4 text-[#EABF58]" />
                <span>{copy.consultBtn}</span>
              </Link>
            </div>
          </motion.div>

          {/* Right Real Info Stats Bar matching reference banner */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.08, ease: "easeOut" }}
            className="lg:col-span-5"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 rounded-xl border border-white/15 bg-[#071A33]/80 p-4 backdrop-blur-sm">
              <div className="flex items-start gap-2.5 rounded-lg bg-white/5 p-2.5">
                <MapPin className="h-5 w-5 text-[#EABF58] shrink-0 mt-0.5" />
                <div>
                  <div className="text-lg sm:text-xl font-extrabold text-white leading-tight">
                    {copy.statDistrictsValue}
                  </div>
                  <div className="text-[11px] font-medium text-slate-300 leading-snug">
                    {copy.statDistrictsLabel}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-lg bg-white/5 p-2.5">
                <FileText className="h-5 w-5 text-[#EABF58] shrink-0 mt-0.5" />
                <div>
                  <div className="text-lg sm:text-xl font-extrabold text-white leading-tight">
                    {publishedCount}
                  </div>
                  <div className="text-[11px] font-medium text-slate-300 leading-snug">
                    {copy.statArticlesLabel}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-lg bg-white/5 p-2.5">
                <Languages className="h-5 w-5 text-[#EABF58] shrink-0 mt-0.5" />
                <div>
                  <div className="text-base sm:text-lg font-extrabold text-white leading-tight">
                    {copy.statLangValue}
                  </div>
                  <div className="text-[11px] font-medium text-slate-300 leading-snug">
                    {copy.statLangLabel}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-lg bg-white/5 p-2.5">
                <ShieldCheck className="h-5 w-5 text-[#EABF58] shrink-0 mt-0.5" />
                <div>
                  <div className="text-base sm:text-lg font-extrabold text-white leading-tight">
                    {copy.statFocusValue}
                  </div>
                  <div className="text-[11px] font-medium text-slate-300 leading-snug">
                    {copy.statFocusLabel}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

