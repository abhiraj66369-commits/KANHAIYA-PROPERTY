import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  BookOpen,
  ChevronRight,
  Eye,
  Heart,
  LayoutGrid,
  Newspaper,
  FileText,
  Map,
  Scale,
  Lightbulb,
  RefreshCw,
  BookMarked,
  Mail,
  Send,
  Play,
  ShieldCheck,
  Zap,
  ListChecks,
} from "lucide-react";
import { blogApi } from "../services/api/blogApi";

// ─── Config ──────────────────────────────────────────────────────────────────
// Replace this URL with your actual YouTube embed URL when ready.
const YOUTUBE_VIDEO_ID = "kKZN-EpB3rc"; // ← change to your real video ID

// ─── Types ───────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { key: "all", label: "All Categories", icon: LayoutGrid },
  { key: "Guides", label: "Guides", icon: BookOpen },
  { key: "Updates", label: "Updates", icon: Newspaper },
  { key: "News", label: "News", icon: FileText },
  { key: "Land Records", label: "Land Records", icon: Map },
  { key: "Property Laws", label: "Property Laws", icon: Scale },
  { key: "Tips & Tricks", label: "Tips & Tricks", icon: Lightbulb },
] as const;

type CategoryKey = (typeof CATEGORIES)[number]["key"];

// ─── Category badge colors ────────────────────────────────────────────────────
const CATEGORY_COLORS: Record<string, string> = {
  Guides: "bg-blue-100 text-blue-700",
  Updates: "bg-orange-100 text-orange-700",
  News: "bg-purple-100 text-purple-700",
  "Land Records": "bg-green-100 text-green-700",
  "Property Laws": "bg-indigo-100 text-indigo-700",
  "Tips & Tricks": "bg-pink-100 text-pink-700",
};

// ─── Gradient fallback by category ───────────────────────────────────────────
const CARD_GRADIENTS: Record<string, string> = {
  Guides: "from-blue-600 to-blue-800",
  Updates: "from-orange-500 to-orange-700",
  News: "from-purple-600 to-purple-800",
  "Land Records": "from-green-600 to-green-800",
  "Property Laws": "from-indigo-600 to-indigo-800",
  "Tips & Tricks": "from-pink-500 to-pink-700",
  default: "from-blue-700 to-blue-900",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function BlogSkeleton() {
  return (
    <div className="animate-pulse">
      {/* hero skeleton */}
      <div className="mb-6 h-72 rounded-2xl bg-gray-200" />
      {/* filter */}
      <div className="mb-8 flex gap-3">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="h-9 w-24 rounded-full bg-gray-200" />
        ))}
      </div>
      {/* cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="h-44 bg-gray-200" />
            <div className="space-y-3 p-5">
              <div className="h-4 w-20 rounded bg-gray-200" />
              <div className="h-5 rounded bg-gray-200" />
              <div className="h-4 w-3/4 rounded bg-gray-200" />
              <div className="h-3 w-1/2 rounded bg-gray-200" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BlogEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50">
        <BookMarked className="h-10 w-10 text-blue-400" aria-hidden="true" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900">No Articles Published Yet</h3>
      <p className="mt-2 max-w-sm text-sm text-gray-500">
        Our team is working on bringing you the latest guides and news. Check back soon!
      </p>
    </div>
  );
}

function BlogErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50">
        <RefreshCw className="h-10 w-10 text-red-400" aria-hidden="true" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900">Unable to Load Articles</h3>
      <p className="mt-2 max-w-sm text-sm text-gray-500">
        Something went wrong while fetching articles. Please try again.
      </p>
      <button
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        Try Again
      </button>
    </div>
  );
}

interface Post {
  id: string | number;
  slug: string;
  category?: string | null;
  coverImageUrl?: string | null;
  title: string;
  author: { fullName: string };
  publishedAt: string;
  views: number;
  likes: number;
}

function ArticleCard({ post }: { post: Post }) {
  const gradient = CARD_GRADIENTS[post.category ?? ""] ?? CARD_GRADIENTS.default;
  const categoryColor = CATEGORY_COLORS[post.category ?? ""] ?? "bg-blue-100 text-blue-700";

  return (
    <Link
      to={`/blog/${post.slug}`}
      aria-label={`Read article: ${post.title}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      {/* Thumbnail Image or Gradient fallback */}
      <div className={`relative h-44 w-full bg-gradient-to-br ${gradient} overflow-hidden`}>
        {post.coverImageUrl ? (
          <img
            src={post.coverImageUrl}
            alt={post.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center opacity-20">
            <BookOpen className="h-20 w-20 text-white" aria-hidden="true" />
          </div>
        )}
        {/* Category badge overlay */}
        {post.category && (
          <span
            className={`absolute bottom-3 left-3 rounded-full px-3 py-1 text-xs font-semibold ${categoryColor} shadow`}
          >
            {post.category}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <h2 className="mb-2 text-[15px] font-bold leading-snug text-gray-900 transition-colors duration-200 group-hover:text-blue-700">
          {post.title}
        </h2>
        <p className="mb-3 text-xs text-gray-500">
          By {post.author.fullName} •{" "}
          {new Date(post.publishedAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </p>

        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {post.views} views
            </span>
            <span className="flex items-center gap-1">
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              {post.likes} likes
            </span>
          </div>
          <ChevronRight
            className="h-4 w-4 text-blue-500 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}

function PopularArticleItem({ post, rank }: { post: Post; rank: number }) {
  const gradient = CARD_GRADIENTS[post.category ?? ""] ?? CARD_GRADIENTS.default;
  return (
    <Link
      to={`/blog/${post.slug}`}
      aria-label={`Popular article ${rank}: ${post.title}`}
      className="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      {/* Rank */}
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
        {rank}
      </span>

      {/* Thumbnail */}
      {post.coverImageUrl ? (
        <img
          src={post.coverImageUrl}
          alt={post.title}
          className="h-12 w-16 shrink-0 rounded-lg object-cover shadow-sm"
        />
      ) : (
        <div
          className={`h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br ${gradient}`}
          aria-hidden="true"
        />
      )}

      {/* Text */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold text-gray-900 transition-colors group-hover:text-blue-700">
          {post.title}
        </p>
        <p className="flex items-center gap-1 text-xs text-gray-400">
          <Eye className="h-3 w-3" aria-hidden="true" />
          {post.views} views
        </p>
      </div>
    </Link>
  );
}

function NewsletterCard() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
        <Mail className="h-7 w-7 text-blue-600" aria-hidden="true" />
      </div>
      <h3 className="mb-1 text-base font-bold text-gray-900">Subscribe to our Newsletter</h3>
      <p className="mb-4 text-sm text-gray-500">
        Get the latest updates, guides and news delivered to your inbox.
      </p>
      {submitted ? (
        <div className="rounded-lg bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
          Newsletter subscription will be available soon.
        </div>
      ) : (
        <form onSubmit={handleSubscribe} className="space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            aria-label="Email address for newsletter"
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Subscribe
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function BlogListPage() {
  // ── Existing logic preserved exactly ────────────────────────────────────
  const {
    data: posts,
    isLoading,
    isError,
    refetch,
  } = useQuery({ queryKey: ["blog"], queryFn: blogApi.list });

  // ── Category filter state (frontend only, no backend change) ────────────
  const [activeCategory, setActiveCategory] = useState<CategoryKey>("all");

  const filteredPosts =
    activeCategory === "all"
      ? (posts ?? [])
      : (posts ?? []).filter((p) => p.category === activeCategory);

  // Popular = sorted by views descending, top 5
  const popularPosts = [...(posts ?? [])]
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 5);

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* ═══════════════════════════════════════════════════
          HERO SECTION
      ═══════════════════════════════════════════════════ */}
      <section
        className="mx-4 mt-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#1a3a8f] via-[#1e4bb8] to-[#1a3a8f] px-6 py-8 shadow-xl sm:px-10 sm:py-10 lg:mx-6 xl:mx-8"
        aria-label="Blog Hero"
      >
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-10">
          {/* LEFT SIDE */}
          <div className="flex-1">
            {/* Official Blog badge */}
            <span className="mb-4 inline-flex items-center rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
              Official Blog
            </span>

            <h1 className="mb-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-[2.6rem]">
              Knowledge. Guidance.
              <br />
              Empowerment.
            </h1>

            <p className="mb-6 max-w-md text-sm leading-relaxed text-blue-100 sm:text-base">
              Insights, updates, and step-by-step guides to help you with property registration and
              land records in Bihar.
            </p>

            {/* Feature points */}
            <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  icon: ShieldCheck,
                  title: "Expert Guidance",
                  subtitle: "Well-researched property information",
                },
                {
                  icon: Zap,
                  title: "Stay Updated",
                  subtitle: "Latest news & government updates",
                },
                {
                  icon: ListChecks,
                  title: "Step-by-Step",
                  subtitle: "Easy guides for every citizen",
                },
              ].map(({ icon: Icon, title, subtitle }) => (
                <div key={title} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15">
                    <Icon className="h-4 w-4 text-white" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{title}</p>
                    <p className="text-xs text-blue-200">{subtitle}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA */}
            <a
              href="#latest-articles"
              className="group inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white px-6 py-3 text-sm font-bold text-blue-700 shadow-md transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Explore all articles"
            >
              Explore All Articles
              <ChevronRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
          </div>

          {/* RIGHT SIDE — YouTube video */}
          <div className="w-full flex-1 lg:max-w-[520px]">
            <div className="overflow-hidden rounded-2xl shadow-2xl">
              {/* YouTube-style top bar */}
              <div className="flex items-center justify-between bg-white px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    K
                  </span>
                  <p className="text-[11px] font-medium text-gray-700 leading-tight">
                    KANHAIYA Property Registration Portal
                    <br />
                    <span className="text-[10px] text-gray-400">
                      Simplifying Property Services in Bihar
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <button
                    className="transition hover:text-gray-600 focus-visible:outline-none"
                    aria-label="Watch later"
                  >
                    Watch later
                  </button>
                  <button
                    className="transition hover:text-gray-600 focus-visible:outline-none"
                    aria-label="Share video"
                  >
                    Share
                  </button>
                </div>
              </div>

              {/* Iframe embed */}
              <div className="relative aspect-video w-full bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}?autoplay=1&mute=1&playsinline=1&rel=0`}
                  title="KANHAIYA Property Registration Portal — Simplifying Property Services in Bihar"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full"
                  loading="lazy"
                />
                {/* Fallback play overlay in case iframe is blocked */}
                <noscript>
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                    <Play className="h-16 w-16 text-white" aria-hidden="true" />
                  </div>
                </noscript>
              </div>

              {/* YouTube footer bar */}
              <div className="flex items-center justify-between bg-gray-900 px-4 py-2">
                <span className="text-xs text-gray-400">Watch on</span>
                <span className="flex items-center gap-1 text-xs font-bold text-white">
                  <svg viewBox="0 0 90 20" className="h-4 w-auto fill-white" aria-label="YouTube">
                    <path d="M27.9727 3.12324C27.6435 1.89323 26.6768 0.926623 25.4468 0.597366C23.2197 7.62939e-07 14.285 0 14.285 0C14.285 0 5.35042 7.62939e-07 3.12323 0.597366C1.89323 0.926623 0.926623 1.89323 0.597366 3.12324C0 5.35042 0 10 0 10C0 10 0 14.6496 0.597366 16.8768C0.926623 18.1068 1.89323 19.0734 3.12323 19.4026C5.35042 20 14.285 20 14.285 20C14.285 20 23.2197 20 25.4468 19.4026C26.6768 19.0734 27.6435 18.1068 27.9727 16.8768C28.5701 14.6496 28.5701 10 28.5701 10C28.5701 10 28.5677 5.35042 27.9727 3.12324ZM11.4253 14.2854V5.71458L18.8477 10.0027L11.4253 14.2854Z" />
                    <path d="M36.6024 12.084L34.9622 6.49398H32.3194L34.8948 14.2248C34.6773 14.9136 34.4409 15.4422 34.1858 15.8105C33.9374 16.1718 33.6913 16.4143 33.4475 16.538C33.2104 16.6618 32.9124 16.7538 32.5535 16.8141C32.2013 16.8745 31.8558 16.9167 31.5171 16.9408V19.0746C31.8692 19.0921 32.2078 19.1025 32.5331 19.1062C33.7098 19.1062 34.6617 18.9 35.3892 18.4875C36.1233 18.075 36.746 17.4178 37.2572 16.5159C37.7684 15.6141 38.3285 14.2948 38.9375 12.5582L41.5603 6.49398H39.0347L36.6024 12.084Z" />
                  </svg>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          CATEGORY FILTER BAR
      ═══════════════════════════════════════════════════ */}
      <div className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur-sm">
        <div
          className="flex items-center gap-2 overflow-x-auto px-4 py-3 lg:px-6 xl:px-8"
          role="navigation"
          aria-label="Blog categories"
        >
          {CATEGORIES.map(({ key, label, icon: Icon }) => {
            const isActive = activeCategory === key;
            return (
              <button
                key={key}
                onClick={() => setActiveCategory(key)}
                aria-pressed={isActive}
                aria-label={`Filter by ${label}`}
                className={`
                  flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                  ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md"
                      : "border border-gray-200 bg-white text-gray-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                  }
                `}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════
          MAIN CONTENT — ARTICLES + SIDEBAR
      ═══════════════════════════════════════════════════ */}
      <div className="px-4 py-8 lg:px-6 xl:px-8">
        {isLoading ? (
          <BlogSkeleton />
        ) : isError ? (
          <BlogErrorState onRetry={refetch} />
        ) : (
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
            {/* LEFT — Latest Articles */}
            <main className="min-w-0 flex-1" id="latest-articles">
              <div className="mb-5 flex items-end justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">Latest Articles</h2>
                  <p className="text-sm text-gray-500">
                    Stay informed with the latest guides, updates and news.
                  </p>
                </div>
                <Link
                  to="/blog"
                  className="group hidden items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 sm:flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  aria-label="View all articles"
                >
                  View all articles
                  <ChevronRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              {filteredPosts.length === 0 ? (
                <BlogEmptyState />
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredPosts.map((post) => (
                    <ArticleCard key={post.id} post={post} />
                  ))}
                </div>
              )}

              {/* Mobile view all link */}
              <div className="mt-5 flex sm:hidden">
                <Link
                  to="/blog"
                  className="group flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  aria-label="View all articles"
                >
                  View all articles
                  <ChevronRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </main>

            {/* RIGHT — Sidebar */}
            <aside
              className="flex w-full shrink-0 flex-col gap-6 lg:w-72 xl:w-80"
              aria-label="Blog sidebar"
            >
              {/* Popular Articles */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h3 className="mb-4 text-base font-bold text-gray-900">Popular Articles</h3>
                {popularPosts.length === 0 ? (
                  <p className="text-sm text-gray-500">No articles yet.</p>
                ) : (
                  <div className="space-y-1">
                    {popularPosts.map((post, i) => (
                      <PopularArticleItem key={post.id} post={post} rank={i + 1} />
                    ))}
                  </div>
                )}
              </div>

              {/* Newsletter */}
              <NewsletterCard />
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}