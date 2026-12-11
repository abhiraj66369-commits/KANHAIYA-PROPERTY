import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  Home,
  List,
  MapPin,
  MessageCircle,
  PhoneCall,
  RefreshCw,
  ShieldAlert,
  ThumbsUp,
} from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Navbar } from "../components/navbar/Navbar";
import { Footer } from "../components/footer/Footer";
import {
  BlogMarkdownRenderer,
  extractBlogHeadings,
} from "../components/blog/BlogMarkdownRenderer";
import { blogApi, type BlogPostDetail } from "../services/api/blogApi";
import {
  BLOG_COPY,
  translateCategory,
  useBlogLanguage,
} from "../constants/blogI18n";
import { formatDistrictLabel } from "../constants/biharDistricts";
import { resolveBlogThumbnail } from "../constants/blogThumbnails";
import { BRANDING } from "../constants/branding";

const BOOKMARKS_KEY = "kanhaiya_blog_bookmarks";
const LIKES_KEY = "kanhaiya_blog_liked_ids";

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang, setLang, copy } = useBlogLanguage();
  const queryClient = useQueryClient();

  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [likedIds, setLikedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LIKES_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const urlLang = searchParams.get("lang");
    if (urlLang === "hi" || urlLang === "en") {
      setLang(urlLang);
    }
  }, [searchParams, setLang]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      setScrollProgress(pct);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const {
    data: post,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["blog-post", slug],
    queryFn: () => blogApi.get(slug!),
    enabled: Boolean(slug),
  });

  const { data: allPosts = [] } = useQuery({
    queryKey: ["blog-posts-all"],
    queryFn: () => blogApi.list({ sort: "latest" }),
    staleTime: 60_000,
  });

  const activeTitle = useMemo(() => {
    if (!post) return "";
    return lang === "hi" && post.titleHi ? post.titleHi : post.title;
  }, [post, lang]);

  const activeContent = useMemo(() => {
    if (!post) return "";
    return lang === "hi" && post.contentHi ? post.contentHi : post.content;
  }, [post, lang]);

  const headings = useMemo(
    () => extractBlogHeadings(activeContent),
    [activeContent],
  );

  const { prevPost, nextPost, relatedPosts } = useMemo(() => {
    if (!post || allPosts.length === 0) {
      return { prevPost: null, nextPost: null, relatedPosts: [] };
    }
    const idx = allPosts.findIndex((p) => p.slug === post.slug);
    const prev = idx > 0 ? allPosts[idx - 1] : null;
    const next = idx >= 0 && idx < allPosts.length - 1 ? allPosts[idx + 1] : null;
    const related = allPosts
      .filter((p) => p.slug !== post.slug)
      .sort((a, b) => {
        const aSame = a.category === post.category ? 1 : 0;
        const bSame = b.category === post.category ? 1 : 0;
        return bSame - aSame || b.views - a.views;
      })
      .slice(0, 3);
    return { prevPost: prev, nextPost: next, relatedPosts: related };
  }, [post, allPosts]);

  // Localized SEO tags + hreflang + Article & BreadcrumbList JSON-LD
  useEffect(() => {
    if (!post) return;
    const seoTitle =
      (lang === "hi" ? post.seoTitleHi || post.titleHi : post.seoTitle || post.title) ||
      post.title;
    const seoDesc =
      (lang === "hi"
        ? post.seoDescriptionHi || post.excerptHi
        : post.seoDescription || post.excerpt) || "";
    const thumb = resolveBlogThumbnail(post.coverImageUrl, post.slug);
    const fullThumb = thumb.startsWith("http")
      ? thumb
      : `https://www.kanhaiya-property.online${thumb}`;
    const canonicalUrl = `https://www.kanhaiya-property.online/blog/${post.slug}`;

    document.title = seoTitle;

    const ensureMeta = (name: string, content: string, isProp = false) => {
      const selector = isProp ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        if (isProp) el.setAttribute("property", name);
        else el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    ensureMeta("description", seoDesc);
    ensureMeta("og:title", seoTitle, true);
    ensureMeta("og:description", seoDesc, true);
    ensureMeta("og:type", "article", true);
    ensureMeta("og:url", canonicalUrl, true);
    ensureMeta("og:image", fullThumb, true);

    const setLink = (rel: string, href: string, hreflang?: string) => {
      const selector = hreflang
        ? `link[rel="${rel}"][hreflang="${hreflang}"]`
        : `link[rel="${rel}"]:not([hreflang])`;
      let link = document.querySelector(selector) as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", rel);
        if (hreflang) link.setAttribute("hreflang", hreflang);
        document.head.appendChild(link);
      }
      link.setAttribute("href", href);
    };

    setLink("canonical", canonicalUrl);
    setLink("alternate", `${canonicalUrl}?lang=en`, "en");
    setLink("alternate", `${canonicalUrl}?lang=hi`, "hi");
    setLink("alternate", canonicalUrl, "x-default");

    // Structured data JSON-LD
    const ldId = "kanhaiya-blog-jsonld";
    let script = document.getElementById(ldId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = ldId;
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify([
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: activeTitle,
        description: seoDesc,
        inLanguage: lang,
        image: fullThumb,
        datePublished: post.publishedAt ?? post.updatedAt,
        dateModified: post.lastReviewedAt ?? post.updatedAt,
        author: {
          "@type": "Organization",
          name: "KANHAIYA PROPERTY",
        },
        publisher: {
          "@type": "Organization",
          name: "KANHAIYA PROPERTY",
        },
        mainEntityOfPage: canonicalUrl,
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://www.kanhaiya-property.online/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: "https://www.kanhaiya-property.online/blog",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: activeTitle,
            item: canonicalUrl,
          },
        ],
      },
    ]);

    return () => {
      document.getElementById(ldId)?.remove();
    };
  }, [post, lang, activeTitle]);

  const handleLanguageChange = (next: "en" | "hi") => {
    setLang(next);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("lang", next);
    setSearchParams(nextParams, { replace: true });
  };

  const handleToggleBookmark = () => {
    if (!post) return;
    setBookmarks((prev) => {
      const next = prev.includes(post.slug)
        ? prev.filter((s) => s !== post.slug)
        : [...prev, post.slug];
      try {
        localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleLike = async () => {
    if (!post || likedIds.includes(post.id)) return;
    try {
      const res = await blogApi.like(post.id);
      const nextLiked = [...likedIds, post.id];
      setLikedIds(nextLiked);
      try {
        localStorage.setItem(LIKES_KEY, JSON.stringify(nextLiked));
      } catch {
        // ignore
      }
      queryClient.setQueryData<BlogPostDetail>(["blog-post", slug], (prev) =>
        prev ? { ...prev, likes: res.likes } : prev,
      );
    } catch {
      // ignore
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  const fontClass = lang === "hi" ? "font-hindi" : "";

  return (
    <div className={`min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] ${fontClass}`}>
      {/* Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-1 bg-slate-200/70"
      >
        <div
          className="h-full bg-[#155EEF] transition-[width] duration-100"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <Navbar />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Top Breadcrumb + Bilingual Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#64748B]"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-1 hover:text-[#155EEF] font-medium"
            >
              <Home className="h-3.5 w-3.5" />
              <span>{copy.breadcrumbHome}</span>
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <Link to="/blog" className="hover:text-[#155EEF] font-medium">
              {copy.breadcrumbBlog}
            </Link>
            {post && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                <span className="text-[#155EEF] font-semibold">
                  {translateCategory(post.category, lang)}
                </span>
              </>
            )}
          </nav>

          <div
            role="group"
            aria-label={copy.languageLabel}
            className="inline-flex items-center rounded-xl border border-[#E2E8F0] bg-white p-1 shadow-xs"
          >
            <button
              type="button"
              onClick={() => handleLanguageChange("en")}
              aria-pressed={lang === "en"}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                lang === "en"
                  ? "bg-[#0B2545] text-white"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => handleLanguageChange("hi")}
              aria-pressed={lang === "hi"}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold font-hindi transition-all cursor-pointer ${
                lang === "hi"
                  ? "bg-[#155EEF] text-white"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-10 space-y-5 animate-pulse">
            <div className="h-5 w-32 bg-slate-200 rounded" />
            <div className="h-10 w-3/4 bg-slate-200 rounded" />
            <div className="aspect-video w-full rounded-xl bg-slate-200" />
            <div className="space-y-2.5 pt-4">
              <div className="h-4 w-full bg-slate-100 rounded" />
              <div className="h-4 w-5/6 bg-slate-100 rounded" />
              <div className="h-4 w-4/6 bg-slate-100 rounded" />
            </div>
          </div>
        ) : isError || !post ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center space-y-4">
            <h1 className="text-xl font-bold text-[#0F172A]">{copy.errorTitle}</h1>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => refetch()}
                className="inline-flex items-center gap-2 rounded-lg bg-[#155EEF] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>{copy.retryBtn}</span>
              </button>
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#0F172A]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{copy.detailBackToAll}</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Main Editorial Article Column */}
            <article className="lg:col-span-8 space-y-6">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-8 lg:p-10 shadow-xs">
                {/* Category & Districts */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="inline-flex items-center rounded-md bg-[#155EEF] px-3 py-1 text-xs font-bold text-white">
                    {translateCategory(post.category, lang)}
                  </span>
                  {post.districts?.slice(0, 4).map((d) => (
                    <span
                      key={d}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#64748B]"
                    >
                      <MapPin className="h-3 w-3 text-[#155EEF]" />
                      {formatDistrictLabel(d, lang)}
                    </span>
                  ))}
                </div>

                {/* H1 Title */}
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight text-[#0B2545] tracking-tight">
                  {activeTitle}
                </h1>

                {/* Meta Row */}
                <div className="mt-5 pb-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span className="font-semibold text-[#0F172A]">
                      {post.author?.fullName || copy.detailAuthorRole}
                    </span>
                    {post.publishedAt && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#155EEF]" />
                        {copy.detailPublished}:{" "}
                        {new Date(post.publishedAt).toLocaleDateString(
                          lang === "hi" ? "hi-IN" : "en-IN",
                          { day: "2-digit", month: "short", year: "numeric" },
                        )}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#155EEF]" />
                      {lang === "hi" ? post.readingTimeHi : post.readingTimeEn}{" "}
                      {copy.minRead}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5 text-[#155EEF]" />
                      {post.views} {copy.viewsLabel}
                    </span>
                  </div>

                  {/* Quick Actions: Like & Bookmark */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleLike}
                      disabled={likedIds.includes(post.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold transition-colors cursor-pointer ${
                        likedIds.includes(post.id)
                          ? "border-blue-200 bg-blue-50 text-[#155EEF]"
                          : "border-[#E2E8F0] text-[#0F172A] hover:border-[#155EEF]"
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span>
                        {copy.likeLabel} ({post.likes})
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleBookmark}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold transition-colors cursor-pointer ${
                        bookmarks.includes(post.slug)
                          ? "border-[#EABF58] bg-amber-50 text-amber-800"
                          : "border-[#E2E8F0] text-[#0F172A] hover:border-slate-300"
                      }`}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${
                          bookmarks.includes(post.slug) ? "fill-current" : ""
                        }`}
                      />
                      <span>
                        {bookmarks.includes(post.slug)
                          ? copy.savedLabel
                          : copy.saveLabel}
                      </span>
                    </button>
                  </div>
                </div>

                {/* 16:9 Cover Image */}
                <div className="my-6 overflow-hidden rounded-xl border border-[#E2E8F0] bg-slate-100 aspect-video">
                  <img
                    src={resolveBlogThumbnail(post.coverImageUrl, post.slug)}
                    alt={
                      (lang === "hi" ? post.coverAltHi : post.coverAlt) || activeTitle
                    }
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Mobile Table of Contents */}
                {headings.length > 0 && (
                  <div className="lg:hidden mb-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B2545] mb-2.5">
                      <List className="h-4 w-4 text-[#155EEF]" />
                      <span>{copy.detailToc}</span>
                    </div>
                    <ul className="space-y-1.5 text-xs">
                      {headings
                        .filter((h) => h.level === 2)
                        .map((h) => (
                          <li key={h.id}>
                            <a
                              href={`#${h.id}`}
                              className="text-[#155EEF] hover:underline font-medium"
                            >
                              {h.text}
                            </a>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}

                {/* Main Article Typography */}
                <BlogMarkdownRenderer content={activeContent} />

                {/* Last Reviewed & Educational Disclaimer Bar */}
                <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950 flex items-start gap-2.5">
                  <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                  <div className="space-y-1 leading-relaxed">
                    {post.lastReviewedAt && (
                      <div className="font-bold">
                        {copy.detailReviewed}:{" "}
                        {new Date(post.lastReviewedAt).toLocaleDateString(
                          lang === "hi" ? "hi-IN" : "en-IN",
                          { day: "2-digit", month: "short", year: "numeric" },
                        )}
                      </div>
                    )}
                    <div>{copy.ctaDisclaimer}</div>
                  </div>
                </div>

                {/* Tags */}
                {post.tags?.length > 0 && (
                  <div className="mt-6 flex flex-wrap items-center gap-2">
                    {post.tags.map((tag) => (
                      <Link
                        key={tag}
                        to={`/blog?q=${encodeURIComponent(tag)}`}
                        className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#64748B] hover:border-[#155EEF] hover:text-[#155EEF]"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                )}

                {/* Share Strip */}
                <div className="mt-6 pt-5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm font-bold text-[#0B2545]">
                    {copy.detailShareTitle}
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `${activeTitle} - https://www.kanhaiya-property.online/blog/${post.slug}`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>{copy.detailWhatsapp}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-bold text-[#0F172A] hover:border-[#155EEF] transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span>{copy.detailCopied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#155EEF]" />
                          <span>{copy.detailCopyLink}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Previous / Next Article Navigation */}
              {(prevPost || nextPost) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {prevPost ? (
                    <Link
                      to={`/blog/${prevPost.slug}`}
                      className="group rounded-xl border border-[#E2E8F0] bg-white p-4 hover:border-[#155EEF] transition-colors"
                    >
                      <div className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        <ArrowLeft className="h-3 w-3" />
                        <span>{copy.detailPrev}</span>
                      </div>
                      <div className="text-sm font-bold text-[#0F172A] group-hover:text-[#155EEF] line-clamp-2">
                        {lang === "hi" && prevPost.titleHi
                          ? prevPost.titleHi
                          : prevPost.title}
                      </div>
                    </Link>
                  ) : (
                    <div />
                  )}

                  {nextPost && (
                    <Link
                      to={`/blog/${nextPost.slug}`}
                      className="group rounded-xl border border-[#E2E8F0] bg-white p-4 text-right hover:border-[#155EEF] transition-colors"
                    >
                      <div className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        <span>{copy.detailNext}</span>
                        <ArrowRight className="h-3 w-3" />
                      </div>
                      <div className="text-sm font-bold text-[#0F172A] group-hover:text-[#155EEF] line-clamp-2">
                        {lang === "hi" && nextPost.titleHi
                          ? nextPost.titleHi
                          : nextPost.title}
                      </div>
                    </Link>
                  )}
                </div>
              )}

              {/* Related Articles */}
              {relatedPosts.length > 0 && (
                <section className="space-y-4 pt-2">
                  <h2 className="text-xl font-bold text-[#0B2545]">
                    {copy.detailRelated}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {relatedPosts.map((rel) => {
                      const relTitle =
                        lang === "hi" && rel.titleHi ? rel.titleHi : rel.title;
                      return (
                        <Link
                          key={rel.id}
                          to={`/blog/${rel.slug}`}
                          className="group overflow-hidden rounded-xl border border-[#E2E8F0] bg-white hover:border-[#155EEF] transition-all"
                        >
                          <div className="aspect-video bg-slate-100 overflow-hidden">
                            <img
                              src={resolveBlogThumbnail(rel.coverImageUrl, rel.slug)}
                              alt={relTitle}
                              loading="lazy"
                              className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            />
                          </div>
                          <div className="p-3.5 space-y-1.5">
                            <span className="text-[10px] font-bold text-[#155EEF]">
                              {translateCategory(rel.category, lang)}
                            </span>
                            <h3 className="text-xs font-bold text-[#0F172A] group-hover:text-[#155EEF] line-clamp-2">
                              {relTitle}
                            </h3>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}
            </article>

            {/* Right Sticky Sidebar: TOC + Property Consultation CTA */}
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
              {headings.length > 0 && (
                <div className="hidden lg:block rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B2545] pb-2 border-b border-[#E2E8F0]">
                    <List className="h-4 w-4 text-[#155EEF]" />
                    <span>{copy.detailToc}</span>
                  </div>
                  <nav aria-label={copy.detailToc}>
                    <ul className="space-y-2 max-h-[52vh] overflow-y-auto pr-1 text-xs">
                      {headings.map((h) => (
                        <li key={h.id} className={h.level === 3 ? "pl-3" : ""}>
                          <a
                            href={`#${h.id}`}
                            className="block leading-snug text-[#475569] hover:text-[#155EEF] font-medium transition-colors"
                          >
                            {h.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              )}

              {/* Consultation CTA */}
              <div className="rounded-2xl bg-[#0B2545] p-6 text-white shadow-sm space-y-3.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#EABF58]">
                  {BRANDING.portalName} · {BRANDING.portalSubtitle}
                </div>
                <h3 className="text-base font-bold leading-snug">
                  {copy.detailCtaTitle}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {copy.sidebarAssistDesc}
                </p>
                <Link
                  to="/help/contact"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EABF58] px-4 py-2.5 text-xs font-bold text-[#071A33] hover:bg-[#f2ce74] transition-colors"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  <span>{copy.detailCtaBtn}</span>
                </Link>
                <div className="pt-2 border-t border-white/15 text-[11px] text-slate-300 space-y-0.5">
                  <div>
                    {BRANDING.founderName} · {BRANDING.phoneDisplay}
                  </div>
                  <div>{BRANDING.headOffice}</div>
                </div>
              </div>

              <Link
                to="/blog"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-bold text-[#0B2545] hover:border-[#155EEF] hover:text-[#155EEF] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{copy.detailBackToAll}</span>
              </Link>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
