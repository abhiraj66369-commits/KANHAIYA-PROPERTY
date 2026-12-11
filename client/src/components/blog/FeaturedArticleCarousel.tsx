import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pause,
  Play,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { BlogPostSummary } from "../../services/api/blogApi";
import { BLOG_COPY, translateCategory, type BlogLang } from "../../constants/blogI18n";
import { resolveBlogThumbnail } from "../../constants/blogThumbnails";

interface FeaturedArticleCarouselProps {
  posts: BlogPostSummary[];
  lang: BlogLang;
}

export function FeaturedArticleCarousel({ posts, lang }: FeaturedArticleCarouselProps) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(!prefersReduced);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const copy = BLOG_COPY[lang];
  const fontClass = lang === "hi" ? "font-hindi" : "";

  const safePosts = posts.slice(0, 6);
  const total = safePosts.length;
  const activeIndex = total > 0 ? index % total : 0;

  useEffect(() => {
    if (!autoplay || isPaused || total <= 1 || prefersReduced) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % total);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [autoplay, isPaused, total, prefersReduced]);

  if (total === 0) return null;

  const current = safePosts[activeIndex];
  const title = lang === "hi" && current.titleHi ? current.titleHi : current.title;
  const excerpt =
    lang === "hi" && current.excerptHi
      ? current.excerptHi
      : current.excerpt || "";
  const coverUrl = resolveBlogThumbnail(current.coverImageUrl, current.slug);
  const coverAlt =
    lang === "hi" && current.coverAltHi
      ? current.coverAltHi
      : current.coverAlt || title;
  const readingMinutes = lang === "hi" ? current.readingTimeHi : current.readingTimeEn;
  const formattedDate = current.publishedAt
    ? new Date(current.publishedAt).toLocaleDateString(
        lang === "hi" ? "hi-IN" : "en-IN",
        { day: "2-digit", month: "short", year: "numeric" },
      )
    : "";

  const goPrev = () => setIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setIndex((prev) => (prev + 1) % total);

  return (
    <section
      className={`space-y-4 ${fontClass}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        if (Math.abs(delta) > 45) {
          if (delta > 0) goPrev();
          else goNext();
        }
        touchStartX.current = null;
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
            {copy.featuredHeading}
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B]">{copy.featuredSub}</p>
        </div>

        {total > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoplay((v) => !v)}
              aria-label={autoplay ? copy.autoplayPaused : copy.autoplayOn}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A] hover:border-slate-300 transition-colors cursor-pointer"
            >
              {autoplay && !prefersReduced ? (
                <Pause className="h-3.5 w-3.5 text-[#155EEF]" />
              ) : (
                <Play className="h-3.5 w-3.5 text-[#155EEF]" />
              )}
              <span>{autoplay && !prefersReduced ? copy.autoplayOn : copy.autoplayPaused}</span>
            </button>
          </div>
        )}
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={prefersReduced ? false : { opacity: 0.45, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0.45, x: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="grid grid-cols-1 md:grid-cols-12 items-stretch"
          >
            {/* Left Photographic 16:9 Cover */}
            <div className="md:col-span-7 relative aspect-video md:aspect-auto md:min-h-[300px] lg:min-h-[340px] bg-slate-100 overflow-hidden">
              <img
                src={coverUrl}
                alt={coverAlt}
                className="h-full w-full object-cover"
                loading="eager"
              />
              <span className="absolute top-4 left-4 inline-flex items-center rounded-md bg-[#155EEF] px-3 py-1 text-xs font-semibold text-white shadow">
                {translateCategory(current.category, lang)}
              </span>

              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous featured article"
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#0F172A] shadow-md hover:bg-white hover:scale-105 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next featured article"
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#0F172A] shadow-md hover:bg-white hover:scale-105 transition-all cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Right Editorial Details */}
            <div className="md:col-span-5 flex flex-col justify-between p-6 sm:p-7 lg:p-8">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#64748B]">
                  {formattedDate && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#155EEF]" />
                      {formattedDate}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#155EEF]" />
                    {readingMinutes} {copy.minRead}
                  </span>
                </div>

                <Link to={`/blog/${current.slug}`} className="block group">
                  <h3 className="text-xl sm:text-2xl font-bold leading-snug text-[#0B2545] group-hover:text-[#155EEF] transition-colors">
                    {title}
                  </h3>
                </Link>

                <p className="text-sm leading-relaxed text-[#64748B] line-clamp-3">
                  {excerpt}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E2E8F0]">
                <Link
                  to={`/blog/${current.slug}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#155EEF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B46C2] transition-colors group"
                >
                  <span>{copy.readFullArticle}</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                {total > 1 && (
                  <div className="flex items-center gap-1.5" role="tablist" aria-label="Featured slides">
                    {safePosts.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setIndex(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        aria-selected={idx === activeIndex}
                        className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                          idx === activeIndex
                            ? "w-6 bg-[#155EEF]"
                            : "w-2 bg-slate-300 hover:bg-slate-400"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

