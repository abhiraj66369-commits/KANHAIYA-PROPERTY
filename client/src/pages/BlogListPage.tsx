import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeftRight,
  ArrowRight,
  Building2,
  ChevronRight,
  Compass,
  Eye,
  FileCheck2,
  Flame,
  Globe,
  Hammer,
  Home,
  Landmark,
  LayoutGrid,
  Lightbulb,
  Mail,
  MapPin,
  PhoneCall,
  RefreshCw,
  Scale,
  ScrollText,
  Search,
  Tag,
  TrendingUp,
  X,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { BlogHero } from "../components/blog/BlogHero";
import { FeaturedArticleCarousel } from "../components/blog/FeaturedArticleCarousel";
import { BlogArticleCard } from "../components/blog/BlogArticleCard";
import { VideoKnowledgeCentre } from "../components/blog/VideoKnowledgeCentre";
import { BiharDistrictExplorer } from "../components/blog/BiharDistrictExplorer";
import { blogApi, type BlogPostSummary } from "../services/api/blogApi";
import {
  BLOG_CATEGORIES,
  BLOG_COPY,
  translateCategory,
  useBlogLanguage,
  type BlogCategoryMeta,
} from "../constants/blogI18n";
import { BIHAR_DISTRICTS, formatDistrictLabel } from "../constants/biharDistricts";
import { resolveBlogThumbnail } from "../constants/blogThumbnails";
import { BRANDING } from "../constants/branding";

const BOOKMARKS_KEY = "kanhaiya_blog_bookmarks";
const LIKES_KEY = "kanhaiya_blog_liked_ids";

const CATEGORY_ICONS: Record<BlogCategoryMeta["iconName"], typeof LayoutGrid> = {
  all: LayoutGrid,
  registration: FileCheck2,
  records: ScrollText,
  mutation: ArrowLeftRight,
  realestate: Building2,
  construction: Hammer,
  architecture: Compass,
  laws: Scale,
  finance: Landmark,
  investment: TrendingUp,
  eservices: Globe,
  tips: Lightbulb,
};

const POPULAR_TOPICS = [
  { labelEn: "Dakhil-Kharij", labelHi: "दाखिल-खारिज", query: "Mutation" },
  { labelEn: "Stamp Duty", labelHi: "स्टांप ड्यूटी", query: "Stamp Duty" },
  { labelEn: "Circle Rate / MVR", labelHi: "सर्किल रेट / MVR", query: "MVR" },
  { labelEn: "Khata & Khesra", labelHi: "खाता और खेसरा", query: "Khata" },
  { labelEn: "Parimarjan Plus", labelHi: "परिमार्जन प्लस", query: "Parimarjan" },
  { labelEn: "Home Construction Cost", labelHi: "निर्माण लागत", query: "Construction" },
  { labelEn: "Title Verification", labelHi: "मालिकाना हक जांच", query: "Title" },
  { labelEn: "Ancestral Partition", labelHi: "पुश्तैनी बंटवारा", query: "Ancestral" },
];

export function BlogListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang, setLang, copy } = useBlogLanguage();
  const prefersReduced = useReducedMotion();
  const queryClient = useQueryClient();
  const articlesSectionRef = useRef<HTMLDivElement | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get("category") || "All",
  );
  const [selectedDistrict, setSelectedDistrict] = useState<string>(
    searchParams.get("district") || "All",
  );
  const [searchInput, setSearchInput] = useState<string>(searchParams.get("q") || "");
  const [sortBy, setSortBy] = useState<"latest" | "popular">("latest");
  const [visibleCount, setVisibleCount] = useState<number>(9);
  const [districtSidebarFilter, setDistrictSidebarFilter] = useState("");

  // Bookmarks & Likes persisted locally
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

  // Newsletter state (sidebar + bottom CTA share handlers cleanly)
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<
    "idle" | "loading" | "success" | "already" | "error"
  >("idle");
  const [newsletterError, setNewsletterError] = useState("");

  // Sync URL query params if navigated externally (e.g. from /blog?district=... or ?q=...)
  useEffect(() => {
    const urlLang = searchParams.get("lang");
    if (urlLang === "hi" || urlLang === "en") {
      setLang(urlLang);
    }
    const urlCat = searchParams.get("category");
    if (urlCat) setSelectedCategory(urlCat);
    const urlDist = searchParams.get("district");
    if (urlDist) setSelectedDistrict(urlDist);
    const urlQ = searchParams.get("q");
    if (urlQ !== null) setSearchInput(urlQ);
  }, [searchParams, setLang]);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(9);
  }, [selectedCategory, selectedDistrict, searchInput, sortBy]);

  // Sync localized SEO metadata, canonical & hreflang tags
  useEffect(() => {
    const title =
      lang === "hi"
        ? "बिहार प्रॉपर्टी ज्ञान केंद्र और ब्लॉग | कन्हैया प्रॉपर्टी"
        : "Bihar Property Knowledge Centre & Blog | KANHAIYA PROPERTY";
    const desc = copy.heroDescription;
    document.title = title;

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

    ensureMeta("description", desc);
    ensureMeta("og:title", title, true);
    ensureMeta("og:description", desc, true);
    ensureMeta("og:type", "website", true);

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

    const baseUrl = "https://www.kanhaiya-property.online/blog";
    setLink("canonical", baseUrl);
    setLink("alternate", `${baseUrl}?lang=en`, "en");
    setLink("alternate", `${baseUrl}?lang=hi`, "hi");
    setLink("alternate", baseUrl, "x-default");
  }, [lang, copy.heroDescription]);

  // Full catalogue fetched once cleanly; all filtering/sorting responds in 0ms without skeleton flicker
  const {
    data: allPosts = [],
    isLoading: isLoadingList,
    isError: isListError,
    refetch: refetchList,
  } = useQuery({
    queryKey: ["blog-posts-all"],
    queryFn: () => blogApi.list({ sort: "latest" }),
    staleTime: 60_000,
  });
  const isLoadingAll = isLoadingList;

  const { filteredPosts, isDistrictStatewideFallback } = useMemo(() => {
    const normalize = (str: string) =>
      str
        .toLowerCase()
        .replace(/[-–—_/]+/g, " ")
        .trim();

    const searchTokens = normalize(searchInput).split(/\s+/).filter(Boolean);

    // 1. Category + Search filter first
    const byCatAndSearch = allPosts.filter((post) => {
      if (
        selectedCategory !== "All" &&
        (post.category ?? "").toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        return false;
      }

      if (searchTokens.length > 0) {
        const corpus = normalize(
          [
            post.title,
            post.titleHi ?? "",
            post.excerpt ?? "",
            post.excerptHi ?? "",
            post.category ?? "",
            translateCategory(post.category, "hi"),
            post.slug,
            ...(post.tags ?? []),
            ...(post.districts ?? []),
          ].join(" "),
        );
        if (!searchTokens.every((token) => corpus.includes(token))) {
          return false;
        }
      }

      return true;
    });

    // 2. District filter (gracefully fall back to statewide guides if no district-exclusive matches)
    let districtMatched = byCatAndSearch;
    let statewideFallback = false;

    if (selectedDistrict !== "All") {
      const exactDistrictPosts = byCatAndSearch.filter((post) =>
        post.districts?.some(
          (d) => d.toLowerCase() === selectedDistrict.toLowerCase(),
        ),
      );
      if (exactDistrictPosts.length > 0) {
        districtMatched = exactDistrictPosts;
      } else {
        districtMatched = byCatAndSearch;
        statewideFallback = byCatAndSearch.length > 0;
      }
    }

    // 3. Sort
    const sorted = [...districtMatched].sort((a, b) => {
      if (sortBy === "popular") {
        return b.views - a.views || b.likes - a.likes;
      }
      return (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
    });

    return {
      filteredPosts: sorted,
      isDistrictStatewideFallback: statewideFallback,
    };
  }, [allPosts, selectedCategory, selectedDistrict, searchInput, sortBy]);

  const { data: videos = [], isLoading: isLoadingVideos } = useQuery({
    queryKey: ["blog-videos"],
    queryFn: () => blogApi.listVideos(),
    staleTime: 120_000,
  });

  const featuredPosts = useMemo(() => {
    const featured = allPosts.filter((p) => p.isFeatured);
    return featured.length > 0 ? featured : allPosts.slice(0, 4);
  }, [allPosts]);

  // Genuine trending articles ordered by database view count
  const trendingPosts = useMemo(() => {
    return [...allPosts]
      .sort((a, b) => b.views - a.views || b.likes - a.likes)
      .slice(0, 4);
  }, [allPosts]);

  const sidebarDistricts = useMemo(() => {
    const q = districtSidebarFilter.trim().toLowerCase();
    if (!q) return BIHAR_DISTRICTS;
    return BIHAR_DISTRICTS.filter(
      (d) =>
        d.nameEn.toLowerCase().includes(q) ||
        d.nameHi.includes(districtSidebarFilter.trim()),
    );
  }, [districtSidebarFilter]);

  const displayedPosts = useMemo(
    () => filteredPosts.slice(0, visibleCount),
    [filteredPosts, visibleCount],
  );

  const debouncedSearch = searchInput.trim();
  const hasActiveFilter =
    selectedCategory !== "All" ||
    selectedDistrict !== "All" ||
    debouncedSearch.length > 0;

  const handleLanguageChange = (next: "en" | "hi") => {
    setLang(next);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("lang", next);
    setSearchParams(nextParams, { replace: true });
  };

  const handleToggleBookmark = (slug: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : [...prev, slug];
      try {
        localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleLikePost = async (id: string) => {
    if (likedIds.includes(id)) return;
    try {
      const res = await blogApi.like(id);
      const nextLiked = [...likedIds, id];
      setLikedIds(nextLiked);
      try {
        localStorage.setItem(LIKES_KEY, JSON.stringify(nextLiked));
      } catch {
        // ignore
      }
      const patchLikes = (list?: BlogPostSummary[]) =>
        list?.map((p) => (p.id === id ? { ...p, likes: res.likes } : p));
      queryClient.setQueryData(["blog-posts-all"], patchLikes);
    } catch {
      // silent fallback
    }
  };

  const handleClearFilters = () => {
    setSelectedCategory("All");
    setSelectedDistrict("All");
    setSearchInput("");
    setSortBy("latest");
    setVisibleCount(9);
  };

  const handleHeroSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    articlesSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleQuickTopic = (query: string) => {
    setSelectedCategory("All");
    setSelectedDistrict("All");
    setSearchInput(query);
    articlesSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleNewsletterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterStatus("error");
      setNewsletterError(
        lang === "hi"
          ? "कृपया एक मान्य ईमेल पता दर्ज करें।"
          : "Please enter a valid email address.",
      );
      return;
    }
    setNewsletterStatus("loading");
    setNewsletterError("");
    try {
      const resp = await blogApi.subscribeNewsletter(trimmed, lang);
      if (resp.data?.alreadySubscribed) {
        setNewsletterStatus("already");
      } else {
        setNewsletterStatus("success");
        setNewsletterEmail("");
      }
    } catch (err: unknown) {
      setNewsletterStatus("error");
      const msg =
        err instanceof Error
          ? err.message
          : lang === "hi"
            ? "सब्सक्रिप्शन में त्रुटि हुई। कृपया पुनः प्रयास करें।"
            : "Subscription failed. Please try again.";
      setNewsletterError(msg);
    }
  };

  const fontClass = lang === "hi" ? "font-hindi" : "";

  return (
    <div className={`bg-[#F8FAFC] text-[#0F172A] ${fontClass}`}>
      {/* Slim Breadcrumb + English | हिन्दी Switcher strip */}
      <div className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 py-2">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[#64748B]"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-1 hover:text-[#155EEF] transition-colors font-medium"
            >
              <Home className="h-3.5 w-3.5" />
              <span>{copy.breadcrumbHome}</span>
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <button
              type="button"
              onClick={handleClearFilters}
              className="hover:text-[#155EEF] transition-colors font-medium cursor-pointer"
            >
              {copy.breadcrumbBlog}
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-semibold text-[#0B2545]">{copy.breadcrumbCenter}</span>
          </nav>

          {/* Language Switcher */}
          <div
            role="group"
            aria-label={copy.languageLabel}
            className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5"
          >
            <button
              type="button"
              onClick={() => handleLanguageChange("en")}
              aria-pressed={lang === "en"}
              className={`rounded-md px-3 py-1 text-xs font-bold transition-all cursor-pointer ${
                lang === "en"
                  ? "bg-[#0B2545] text-white shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => handleLanguageChange("hi")}
              aria-pressed={lang === "hi"}
              className={`rounded-md px-3 py-1 text-xs font-bold font-hindi transition-all cursor-pointer ${
                lang === "hi"
                  ? "bg-[#155EEF] text-white shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </div>

      {/* Section 3 — Full-Bleed Reference Hero Banner */}
      <BlogHero
        lang={lang}
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={handleHeroSearchSubmit}
        onQuickTag={handleQuickTopic}
        publishedCount={allPosts.length || 20}
      />

      <div className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">

        {/* Section 4 — Interactive 12-Category Icon Navigation */}
        <section aria-label="Article categories" className="w-full">
          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-thin">
            {BLOG_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.iconName];
              const isActive = selectedCategory === cat.value;
              const label = lang === "hi" ? cat.labelHi : cat.labelEn;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.value);
                    setVisibleCount(9);
                  }}
                  aria-pressed={isActive}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2.5 text-xs sm:text-[13px] font-semibold transition-all duration-150 shrink-0 cursor-pointer ${
                    isActive
                      ? "border-[#155EEF] bg-[#155EEF] text-white shadow-sm"
                      : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#155EEF]/50 hover:text-[#155EEF]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${isActive ? "text-white" : "text-[#155EEF]"}`}
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 5 — Featured Article Carousel (when not searching narrowly) */}
        {!hasActiveFilter && !isLoadingAll && (
          <FeaturedArticleCarousel posts={featuredPosts} lang={lang} />
        )}

        {/* Section 6 & 7 — Main Article Grid (75%) + Professional Right Sidebar (25%) */}
        <section
          ref={articlesSectionRef}
          id="articles-listing"
          className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start scroll-mt-20"
        >
          {/* Main Articles Column (~75% -> 9 cols on lg) */}
          <div className="lg:col-span-9 space-y-5">
            {/* Toolbar: Heading + Active Filters + Latest / Popular Sort */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-[#E2E8F0]">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0B2545] tracking-tight">
                  {copy.latestHeading}
                </h2>
                {!isLoadingList && (
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {copy.showingCount(displayedPosts.length, filteredPosts.length)}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>{copy.filterClear}</span>
                  </button>
                )}

                <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => setSortBy("latest")}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      sortBy === "latest"
                        ? "bg-[#0B2545] text-white"
                        : "text-[#64748B] hover:text-[#0F172A]"
                    }`}
                  >
                    {copy.sortLatest}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortBy("popular")}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      sortBy === "popular"
                        ? "bg-[#0B2545] text-white"
                        : "text-[#64748B] hover:text-[#0F172A]"
                    }`}
                  >
                    {copy.sortPopular}
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Badges */}
            {hasActiveFilter && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {selectedCategory !== "All" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 font-semibold text-[#155EEF]">
                    {translateCategory(selectedCategory, lang)}
                    <button
                      type="button"
                      onClick={() => setSelectedCategory("All")}
                      aria-label="Remove category filter"
                      className="cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {selectedDistrict !== "All" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 font-semibold text-amber-800">
                    <MapPin className="h-3 w-3" />
                    {formatDistrictLabel(selectedDistrict, lang)}
                    <button
                      type="button"
                      onClick={() => setSelectedDistrict("All")}
                      aria-label="Remove district filter"
                      className="cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {debouncedSearch && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-[#E2E8F0] px-3 py-1 font-semibold text-[#0F172A]">
                    <Search className="h-3 w-3" />“{debouncedSearch}”
                    <button
                      type="button"
                      onClick={() => setSearchInput("")}
                      aria-label="Clear search query"
                      className="cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {isDistrictStatewideFallback && selectedDistrict !== "All" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 font-medium text-[#0B2545]">
                    {copy.districtStatewideNotice}
                  </span>
                )}
              </div>
            )}

            {/* Loading / Error / Empty / Grid States */}
            {isLoadingList ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="rounded-[14px] border border-[#E2E8F0] bg-white overflow-hidden animate-pulse"
                  >
                    <div className="aspect-video bg-slate-200" />
                    <div className="p-5 space-y-3">
                      <div className="h-3 w-24 bg-slate-200 rounded" />
                      <div className="h-5 w-4/5 bg-slate-200 rounded" />
                      <div className="h-3 w-full bg-slate-100 rounded" />
                      <div className="h-3 w-2/3 bg-slate-100 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : isListError ? (
              <div className="rounded-2xl border border-red-200 bg-white p-8 text-center space-y-3">
                <AlertCircle className="h-9 w-9 text-red-500 mx-auto" />
                <h3 className="text-lg font-bold text-[#0F172A]">{copy.errorTitle}</h3>
                <button
                  type="button"
                  onClick={() => refetchList()}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#155EEF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B46C2] cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>{copy.retryBtn}</span>
                </button>
              </div>
            ) : displayedPosts.length === 0 ? (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center space-y-3">
                <Search className="h-9 w-9 text-slate-400 mx-auto" />
                <h3 className="text-lg font-bold text-[#0F172A]">{copy.noArticlesTitle}</h3>
                <p className="text-sm text-[#64748B] max-w-md mx-auto">
                  {copy.noArticlesDesc}
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B2545] px-4 py-2 text-sm font-semibold text-white hover:bg-[#155EEF] transition-colors cursor-pointer"
                >
                  {copy.filterClear}
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {displayedPosts.map((post, idx) => (
                    <BlogArticleCard
                      key={post.id}
                      post={post}
                      lang={lang}
                      index={idx}
                      isBookmarked={bookmarks.includes(post.slug)}
                      isLiked={likedIds.includes(post.id)}
                      onToggleBookmark={handleToggleBookmark}
                      onLike={handleLikePost}
                    />
                  ))}
                </div>

                {visibleCount < filteredPosts.length && (
                  <div className="pt-4 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + 6)}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#0B2545] bg-white px-6 py-2.5 text-sm font-bold text-[#0B2545] hover:bg-[#0B2545] hover:text-white transition-colors cursor-pointer"
                    >
                      <span>{copy.loadMore}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Section 7 — Professional Right Sidebar (~25% -> 3 cols on lg) */}
          <motion.aside
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.06 }}
            className="lg:col-span-3 space-y-5"
          >
            {/* A. Trending Articles (genuine DB view counts) */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2545]">
                  <Flame className="h-4 w-4 text-amber-500" />
                  <span>{copy.sidebarTrending}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setSortBy("popular")}
                  className="text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer"
                >
                  {copy.sidebarViewAll}
                </button>
              </div>

              <div className="space-y-3">
                {trendingPosts.map((post) => {
                  const title =
                    lang === "hi" && post.titleHi ? post.titleHi : post.title;
                  const thumb = resolveBlogThumbnail(post.coverImageUrl, post.slug);
                  const readMins =
                    lang === "hi" ? post.readingTimeHi : post.readingTimeEn;
                  return (
                    <Link
                      key={post.id}
                      to={`/blog/${post.slug}`}
                      className="group flex items-start gap-3 rounded-xl p-1.5 -mx-1.5 hover:bg-[#F8FAFC] transition-colors"
                    >
                      <img
                        src={thumb}
                        alt={title}
                        loading="lazy"
                        className="h-14 w-20 rounded-lg object-cover bg-slate-100 shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <h4 className="text-xs font-bold text-[#0F172A] group-hover:text-[#155EEF] line-clamp-2 leading-snug">
                          {title}
                        </h4>
                        <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
                          <span className="inline-flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {post.views}
                          </span>
                          <span>·</span>
                          <span>
                            {readMins} {copy.minRead}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* B. Need Property Assistance? Card */}
            <div className="rounded-2xl border border-[#0B2545]/15 bg-[#0B2545] p-5 text-white shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-[#EABF58]">
                <PhoneCall className="h-4 w-4" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  {BRANDING.portalName} Desk
                </span>
              </div>
              <h3 className="text-base font-bold leading-snug">
                {copy.sidebarAssistTitle}
              </h3>
              <p className="text-xs leading-relaxed text-slate-200">
                {copy.sidebarAssistDesc}
              </p>
              <Link
                to="/contact"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EABF58] px-4 py-2.5 text-xs font-bold text-[#071A33] hover:bg-[#f2ce74] transition-colors"
              >
                <span>{copy.sidebarAssistCta}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <div className="pt-2 border-t border-white/15 text-[11px] text-slate-300 space-y-0.5">
                <div>{BRANDING.headOffice}</div>
                <div>{BRANDING.phoneDisplay}</div>
              </div>
            </div>

            {/* C. Browse by District (all 38 searchable districts) */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-xs space-y-3">
              <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2545]">
                <MapPin className="h-4 w-4 text-[#155EEF]" />
                <span>{copy.sidebarDistrictTitle}</span>
              </h3>

              <input
                type="search"
                value={districtSidebarFilter}
                onChange={(e) => setDistrictSidebarFilter(e.target.value)}
                placeholder={copy.sidebarDistrictPlaceholder}
                aria-label={copy.sidebarDistrictPlaceholder}
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#155EEF] focus:bg-white focus:outline-none"
              />

              <div className="max-h-44 overflow-y-auto space-y-1 pr-1">
                <button
                  type="button"
                  onClick={() => setSelectedDistrict("All")}
                  className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedDistrict === "All"
                      ? "bg-[#155EEF] text-white"
                      : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  }`}
                >
                  {copy.sidebarDistrictAll}
                </button>
                {sidebarDistricts.map((d) => {
                  const active = selectedDistrict === d.nameEn;
                  return (
                    <button
                      key={d.nameEn}
                      type="button"
                      onClick={() => setSelectedDistrict(d.nameEn)}
                      className={`w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                        active
                          ? "bg-[#155EEF] text-white font-semibold"
                          : "text-[#0F172A] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <span>{lang === "hi" ? d.nameHi : d.nameEn}</span>
                      <span
                        className={`text-[10px] ${
                          active ? "text-blue-100" : "text-slate-400"
                        }`}
                      >
                        {d.division}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* D. Popular Topics */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-xs space-y-3">
              <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2545]">
                <Tag className="h-4 w-4 text-[#155EEF]" />
                <span>{copy.sidebarTopicsTitle}</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_TOPICS.map((t) => (
                  <button
                    key={t.query}
                    type="button"
                    onClick={() => handleQuickTopic(t.query)}
                    className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#0F172A] hover:border-[#155EEF] hover:text-[#155EEF] transition-colors cursor-pointer"
                  >
                    {lang === "hi" ? t.labelHi : t.labelEn}
                  </button>
                ))}
              </div>
            </div>

            {/* E. Newsletter Subscription */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-xs space-y-3">
              <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2545]">
                <Mail className="h-4 w-4 text-[#155EEF]" />
                <span>{copy.sidebarNewsletterTitle}</span>
              </h3>
              <p className="text-xs leading-relaxed text-[#64748B]">
                {copy.sidebarNewsletterDesc}
              </p>

              <form onSubmit={handleNewsletterSubmit} className="space-y-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder={copy.sidebarNewsletterEmail}
                  aria-label={copy.sidebarNewsletterEmail}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#155EEF] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={newsletterStatus === "loading"}
                  className="w-full rounded-lg bg-[#155EEF] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B46C2] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {newsletterStatus === "loading" ? "..." : copy.sidebarNewsletterBtn}
                </button>
              </form>

              {newsletterStatus === "success" && (
                <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  {copy.sidebarNewsletterSuccess}
                </p>
              )}
              {newsletterStatus === "already" && (
                <p className="text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                  {copy.sidebarNewsletterAlready}
                </p>
              )}
              {newsletterStatus === "error" && newsletterError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {newsletterError}
                </p>
              )}
            </div>
          </motion.aside>
        </section>

        {/* Section 8 — Dedicated YouTube Video Knowledge Centre (below article listing) */}
        <VideoKnowledgeCentre
          videos={videos}
          lang={lang}
          isLoading={isLoadingVideos}
        />

        {/* Section 9 — Explore Property Knowledge Across All 38 Bihar Districts */}
        <BiharDistrictExplorer
          posts={allPosts}
          lang={lang}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={(d) => setSelectedDistrict(d)}
        />

        {/* Section 10 — Final Consultation & Newsletter CTA */}
        <section className="overflow-hidden rounded-2xl bg-[#071A33] text-white shadow-lg border border-[#0B2545]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#EABF58]/40 bg-[#0B2545] px-3.5 py-1 text-xs font-semibold text-[#EABF58]">
                <img
                  src={BRANDING.logoUrl}
                  alt={BRANDING.portalName}
                  className="h-4 w-4 rounded-full object-cover"
                />
                <span>
                  {BRANDING.portalName} · {BRANDING.portalSubtitle}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight">
                {copy.ctaBottomHeading}
              </h2>

              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                {copy.ctaBottomSub}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#EABF58] px-5 py-2.5 text-sm font-bold text-[#071A33] hover:bg-[#f2ce74] transition-colors"
                >
                  <span>{copy.ctaEnquiryBtn}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                >
                  <PhoneCall className="h-4 w-4 text-[#EABF58]" />
                  <span>{copy.ctaContactBtn}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-white/15 bg-[#0B2545]/90 p-5 space-y-3 text-xs sm:text-sm">
              <div className="font-bold text-[#EABF58] text-sm">
                {BRANDING.portalName} — {BRANDING.founderRole}: {BRANDING.founderName}
              </div>
              <div className="space-y-1.5 text-slate-200">
                <div>
                  <strong>{lang === "hi" ? "फ़ोन:" : "Phone:"}</strong>{" "}
                  {BRANDING.phoneDisplay}
                </div>
                <div>
                  <strong>{lang === "hi" ? "ईमेल:" : "Email:"}</strong>{" "}
                  {BRANDING.email}
                </div>
                <div>
                  <strong>{lang === "hi" ? "कार्यालय:" : "Head Office:"}</strong>{" "}
                  {BRANDING.headOffice}
                </div>
                <div>
                  <strong>{lang === "hi" ? "आगामी शाखा:" : "Upcoming:"}</strong>{" "}
                  {BRANDING.upcomingOffice}
                </div>
              </div>
              <p className="pt-2 border-t border-white/15 text-[11px] leading-relaxed text-slate-300">
                {copy.ctaDisclaimer}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
