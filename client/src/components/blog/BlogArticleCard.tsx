import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  Calendar,
  Clock,
  Eye,
  ThumbsUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { BlogPostSummary } from "../../services/api/blogApi";
import { BLOG_COPY, translateCategory, type BlogLang } from "../../constants/blogI18n";
import { resolveBlogThumbnail } from "../../constants/blogThumbnails";

interface BlogArticleCardProps {
  post: BlogPostSummary;
  lang: BlogLang;
  index?: number;
  isBookmarked: boolean;
  isLiked: boolean;
  onToggleBookmark: (slug: string) => void;
  onLike: (id: string) => void;
}

export function BlogArticleCard({
  post,
  lang,
  index = 0,
  isBookmarked,
  isLiked,
  onToggleBookmark,
  onLike,
}: BlogArticleCardProps) {
  const prefersReduced = useReducedMotion();
  const copy = BLOG_COPY[lang];
  const fontClass = lang === "hi" ? "font-hindi" : "";

  const title = lang === "hi" && post.titleHi ? post.titleHi : post.title;
  const excerpt =
    lang === "hi" && post.excerptHi
      ? post.excerptHi
      : post.excerpt || "";
  const coverUrl = resolveBlogThumbnail(post.coverImageUrl, post.slug);
  const coverAlt =
    lang === "hi" && post.coverAltHi ? post.coverAltHi : post.coverAlt || title;
  const readingMinutes = lang === "hi" ? post.readingTimeHi : post.readingTimeEn;
  const formattedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString(
        lang === "hi" ? "hi-IN" : "en-IN",
        { day: "2-digit", month: "short", year: "numeric" },
      )
    : "";

  return (
    <motion.article
      initial={prefersReduced ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.22,
        delay: Math.min((index % 4) * 0.04, 0.16),
        ease: "easeOut",
      }}
      className={`group flex flex-col overflow-hidden rounded-[14px] border border-[#E2E8F0] bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ${fontClass}`}
    >
      {/* 16:9 Thumbnail */}
      <Link
        to={`/blog/${post.slug}`}
        className="relative block aspect-video w-full overflow-hidden bg-slate-100"
      >
        <img
          src={coverUrl}
          alt={coverAlt}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
        <span className="absolute top-3 left-3 inline-flex items-center rounded-md bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#155EEF] shadow-sm backdrop-blur-xs">
          {translateCategory(post.category, lang)}
        </span>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-[#64748B]">
          {formattedDate && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3 text-slate-400" />
              {formattedDate}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3 text-slate-400" />
            {readingMinutes} {copy.minRead}
          </span>
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3 w-3 text-slate-400" />
            {post.views}
          </span>
        </div>

        <Link to={`/blog/${post.slug}`} className="block mb-2">
          <h3 className="text-[15px] sm:text-base font-bold leading-snug text-[#0F172A] group-hover:text-[#155EEF] transition-colors line-clamp-2">
            {title}
          </h3>
        </Link>

        <p className="text-xs sm:text-[13px] leading-relaxed text-[#64748B] line-clamp-3 flex-1">
          {excerpt}
        </p>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
          <Link
            to={`/blog/${post.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#155EEF] hover:text-[#0B2545] transition-colors"
          >
            <span>{copy.readMore}</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onLike(post.id)}
              disabled={isLiked}
              aria-label={copy.likeLabel}
              title={copy.likeLabel}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                isLiked
                  ? "border-blue-200 bg-blue-50 text-[#155EEF]"
                  : "border-[#E2E8F0] text-[#64748B] hover:border-slate-300 hover:text-[#0F172A]"
              }`}
            >
              <ThumbsUp className="h-3 w-3" />
              <span>{post.likes}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(post.slug)}
              aria-label={isBookmarked ? copy.savedLabel : copy.saveLabel}
              title={isBookmarked ? copy.savedLabel : copy.saveLabel}
              className={`inline-flex items-center justify-center rounded-md p-1.5 border transition-colors cursor-pointer ${
                isBookmarked
                  ? "border-[#EABF58] bg-amber-50 text-amber-700"
                  : "border-[#E2E8F0] text-[#64748B] hover:border-slate-300 hover:text-[#0F172A]"
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? "fill-current" : ""}`} />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

