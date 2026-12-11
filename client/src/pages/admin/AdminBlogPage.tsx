import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Eye,
  FileText,
  Film,
  Image as ImageIcon,
  Languages,
  Mail,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { AdminTopbar } from "../../components/layout/AdminTopbar";
import { BlogMarkdownRenderer } from "../../components/blog/BlogMarkdownRenderer";
import { adminContentApi } from "../../services/api/adminContentApi";
import type {
  BlogPostDetail,
  BlogPostStatus,
  VideoResource,
} from "../../services/api/blogApi";
import { BLOG_CATEGORIES, VIDEO_CATEGORIES } from "../../constants/blogI18n";
import { BIHAR_DISTRICTS } from "../../constants/biharDistricts";
import {
  BLOG_THUMBNAIL_ASSETS,
  resolveBlogThumbnail,
} from "../../constants/blogThumbnails";

const inputClass =
  "w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#155EEF] focus:outline-none";
const labelClass = "mb-1 block text-xs font-semibold text-[#0F172A]";

interface ArticleFormState {
  id: string | null;
  title: string;
  titleHi: string;
  slug: string;
  excerpt: string;
  excerptHi: string;
  content: string;
  contentHi: string;
  seoTitle: string;
  seoTitleHi: string;
  seoDescription: string;
  seoDescriptionHi: string;
  category: string;
  tagsInput: string;
  districts: string[];
  coverImageUrl: string;
  coverAlt: string;
  coverAltHi: string;
  isFeatured: boolean;
  status: BlogPostStatus;
  displayOrder: number;
}

const EMPTY_ARTICLE_FORM: ArticleFormState = {
  id: null,
  title: "",
  titleHi: "",
  slug: "",
  excerpt: "",
  excerptHi: "",
  content: "",
  contentHi: "",
  seoTitle: "",
  seoTitleHi: "",
  seoDescription: "",
  seoDescriptionHi: "",
  category: "Registration",
  tagsInput: "",
  districts: ["Patna", "Lakhisarai"],
  coverImageUrl:
    "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014719/kanhaiya-blog/01-property-buying-bihar.webp",
  coverAlt: "",
  coverAltHi: "",
  isFeatured: false,
  status: "DRAFT",
  displayOrder: 21,
};

interface VideoFormState {
  id: string | null;
  title: string;
  titleHi: string;
  description: string;
  descriptionHi: string;
  youtubeId: string;
  creatorName: string;
  category: string;
  isFeatured: boolean;
  displayOrder: number;
  isActive: boolean;
}

const EMPTY_VIDEO_FORM: VideoFormState = {
  id: null,
  title: "",
  titleHi: "",
  description: "",
  descriptionHi: "",
  youtubeId: "",
  creatorName: "",
  category: "Registry & Stamp Duty",
  isFeatured: false,
  displayOrder: 4,
  isActive: true,
};

export function AdminBlogPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"articles" | "videos" | "subscribers">(
    "articles",
  );
  const [articleFilter, setArticleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | BlogPostStatus>("ALL");
  const [editorMode, setEditorMode] = useState<"en" | "hi" | "preview">("en");
  const [previewLang, setPreviewLang] = useState<"en" | "hi">("en");

  const [form, setForm] = useState<ArticleFormState>(EMPTY_ARTICLE_FORM);
  const [videoForm, setVideoForm] = useState<VideoFormState>(EMPTY_VIDEO_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<{
    type: "article" | "video";
    id: string;
    label: string;
  } | null>(null);

  const { data: posts = [], isLoading: loadingPosts } = useQuery({
    queryKey: ["admin-blog-posts"],
    queryFn: () => adminContentApi.listAllBlogPosts(),
  });

  const { data: videos = [], isLoading: loadingVideos } = useQuery({
    queryKey: ["admin-blog-videos"],
    queryFn: () => adminContentApi.listAllVideos(),
  });

  const { data: subscribers = [], isLoading: loadingSubscribers } = useQuery({
    queryKey: ["admin-blog-subscribers"],
    queryFn: () => adminContentApi.listNewsletterSubscribers(),
  });

  const stats = useMemo(() => {
    const published = posts.filter((p) => p.status === "PUBLISHED").length;
    const drafts = posts.filter((p) => p.status !== "PUBLISHED").length;
    const totalViews = posts.reduce((acc, p) => acc + (p.views || 0), 0);
    return {
      total: posts.length,
      published,
      drafts,
      totalViews,
      videosCount: videos.filter((v) => v.isActive).length,
      subscribersCount: subscribers.filter((s) => s.isActive).length,
    };
  }, [posts, videos, subscribers]);

  const filteredPosts = useMemo(() => {
    const q = articleFilter.trim().toLowerCase();
    return posts.filter((p) => {
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        (p.titleHi?.toLowerCase().includes(q) ?? false) ||
        p.slug.toLowerCase().includes(q) ||
        (p.category?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [posts, articleFilter, statusFilter]);

  const bilingualCheck = useMemo(() => {
    const enTitleOk = form.title.trim().length >= 5;
    const enBodyOk = form.content.trim().length >= 20;
    const hiTitleOk = form.titleHi.trim().length >= 5;
    const hiBodyOk = form.contentHi.trim().length >= 20;
    const readyToPublish = enTitleOk && enBodyOk && hiTitleOk && hiBodyOk;
    return { enTitleOk, enBodyOk, hiTitleOk, hiBodyOk, readyToPublish };
  }, [form]);

  const invalidateBlogQueries = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
    queryClient.invalidateQueries({ queryKey: ["blog-posts-all"] });
    queryClient.invalidateQueries({ queryKey: ["blog-posts-filtered"] });
  };

  const handleEditArticle = (post: BlogPostDetail) => {
    setFeedback(null);
    setForm({
      id: post.id,
      title: post.title,
      titleHi: post.titleHi ?? "",
      slug: post.slug,
      excerpt: post.excerpt ?? "",
      excerptHi: post.excerptHi ?? "",
      content: post.content,
      contentHi: post.contentHi ?? "",
      seoTitle: post.seoTitle ?? "",
      seoTitleHi: post.seoTitleHi ?? "",
      seoDescription: post.seoDescription ?? "",
      seoDescriptionHi: post.seoDescriptionHi ?? "",
      category: post.category ?? "Registration",
      tagsInput: post.tags.join(", "),
      districts: post.districts ?? [],
      coverImageUrl: post.coverImageUrl ?? "",
      coverAlt: post.coverAlt ?? "",
      coverAltHi: post.coverAltHi ?? "",
      isFeatured: post.isFeatured,
      status: post.status,
      displayOrder: post.displayOrder ?? 0,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleThumbnailUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    setFeedback(null);
    try {
      const { fileUrl } = await adminContentApi.uploadBlogThumbnail(file);
      setForm((prev) => ({ ...prev, coverImageUrl: fileUrl }));
      setFeedback({ type: "ok", text: "Thumbnail uploaded to Cloudinary." });
    } catch (err) {
      const msg =
        err instanceof AxiosError
          ? err.response?.data?.message ?? "Cloudinary thumbnail upload failed."
          : "Thumbnail upload failed.";
      setFeedback({ type: "err", text: msg });
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleToggleDistrict = (districtName: string) => {
    setForm((prev) => ({
      ...prev,
      districts: prev.districts.includes(districtName)
        ? prev.districts.filter((d) => d !== districtName)
        : [...prev.districts, districtName],
    }));
  };

  const handleSaveArticle = async (targetStatus: BlogPostStatus) => {
    setFeedback(null);
    if (targetStatus === "PUBLISHED" && !bilingualCheck.readyToPublish) {
      setFeedback({
        type: "err",
        text: "Bilingual completeness check failed: Both English and Hindi titles and article bodies must be filled before publishing.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: form.title,
        titleHi: form.titleHi || undefined,
        slug: form.slug || undefined,
        excerpt: form.excerpt || undefined,
        excerptHi: form.excerptHi || undefined,
        content: form.content,
        contentHi: form.contentHi || undefined,
        seoTitle: form.seoTitle || undefined,
        seoTitleHi: form.seoTitleHi || undefined,
        seoDescription: form.seoDescription || undefined,
        seoDescriptionHi: form.seoDescriptionHi || undefined,
        category: form.category || undefined,
        tags: form.tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        districts: form.districts,
        coverImageUrl: form.coverImageUrl || undefined,
        coverAlt: form.coverAlt || undefined,
        coverAltHi: form.coverAltHi || undefined,
        isFeatured: form.isFeatured,
        status: targetStatus,
        displayOrder: Number(form.displayOrder) || 0,
      };

      if (form.id) {
        await adminContentApi.updateBlogPost(form.id, payload);
        setFeedback({ type: "ok", text: `Article updated (${targetStatus}).` });
      } else {
        await adminContentApi.createBlogPost(payload);
        setFeedback({ type: "ok", text: `Article created (${targetStatus}).` });
        setForm(EMPTY_ARTICLE_FORM);
      }
      invalidateBlogQueries();
    } catch (err) {
      const msg =
        err instanceof AxiosError
          ? err.response?.data?.message ?? "Could not save article"
          : "Could not save article";
      setFeedback({ type: "err", text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickToggleFeatured = async (post: BlogPostDetail) => {
    try {
      await adminContentApi.updateBlogPost(post.id, {
        isFeatured: !post.isFeatured,
      });
      invalidateBlogQueries();
    } catch {
      // ignore
    }
  };

  const handleQuickToggleStatus = async (post: BlogPostDetail) => {
    const nextStatus: BlogPostStatus =
      post.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    setFeedback(null);
    try {
      await adminContentApi.updateBlogPost(post.id, { status: nextStatus });
      invalidateBlogQueries();
      setFeedback({ type: "ok", text: `Updated status to ${nextStatus}.` });
    } catch (err) {
      const msg =
        err instanceof AxiosError
          ? err.response?.data?.message ?? "Could not change status"
          : "Could not change status";
      setFeedback({ type: "err", text: msg });
    }
  };

  const handleSaveVideo = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const payload = {
        title: videoForm.title,
        titleHi: videoForm.titleHi || undefined,
        description: videoForm.description || undefined,
        descriptionHi: videoForm.descriptionHi || undefined,
        youtubeId: videoForm.youtubeId,
        creatorName: videoForm.creatorName,
        category: videoForm.category,
        isFeatured: videoForm.isFeatured,
        displayOrder: Number(videoForm.displayOrder) || 0,
        isActive: videoForm.isActive,
      };
      if (videoForm.id) {
        await adminContentApi.updateVideo(videoForm.id, payload);
        setFeedback({ type: "ok", text: "YouTube video updated." });
      } else {
        await adminContentApi.createVideo(payload);
        setFeedback({ type: "ok", text: "YouTube video added to Knowledge Centre." });
      }
      setVideoForm(EMPTY_VIDEO_FORM);
      queryClient.invalidateQueries({ queryKey: ["admin-blog-videos"] });
      queryClient.invalidateQueries({ queryKey: ["blog-videos"] });
    } catch (err) {
      const msg =
        err instanceof AxiosError
          ? err.response?.data?.message ?? "Could not save video"
          : "Could not save video";
      setFeedback({ type: "err", text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      if (deleteTarget.type === "article") {
        await adminContentApi.deleteBlogPost(deleteTarget.id);
        invalidateBlogQueries();
        if (form.id === deleteTarget.id) setForm(EMPTY_ARTICLE_FORM);
        setFeedback({ type: "ok", text: "Article deleted." });
      } else {
        await adminContentApi.deleteVideo(deleteTarget.id);
        queryClient.invalidateQueries({ queryKey: ["admin-blog-videos"] });
        queryClient.invalidateQueries({ queryKey: ["blog-videos"] });
        if (videoForm.id === deleteTarget.id) setVideoForm(EMPTY_VIDEO_FORM);
        setFeedback({ type: "ok", text: "Video deleted." });
      }
      setDeleteTarget(null);
    } catch (err) {
      const msg =
        err instanceof AxiosError
          ? err.response?.data?.message ?? "Delete failed"
          : "Delete failed";
      setFeedback({ type: "err", text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <AdminTopbar title="Bilingual Knowledge Centre & Blog CMS" />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1440px] mx-auto">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
          {[
            { label: "Total Articles", value: stats.total, icon: FileText },
            { label: "Published", value: stats.published, icon: CheckCircle2 },
            { label: "Draft / Review", value: stats.drafts, icon: Edit3 },
            { label: "Total Article Views", value: stats.totalViews, icon: Eye },
            { label: "Active Videos", value: stats.videosCount, icon: Film },
            { label: "Subscribers", value: stats.subscribersCount, icon: Mail },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-xl border border-[#E2E8F0] bg-white p-4 flex items-center gap-3 shadow-xs"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#155EEF] shrink-0">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-lg font-extrabold text-[#0B2545]">
                    {stat.value}
                  </div>
                  <div className="text-[11px] font-medium text-[#64748B]">
                    {stat.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Workspace Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("articles")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === "articles"
                  ? "bg-[#0B2545] text-white"
                  : "bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Languages className="h-4 w-4" />
              <span>Bilingual Articles ({posts.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("videos")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === "videos"
                  ? "bg-[#0B2545] text-white"
                  : "bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Film className="h-4 w-4" />
              <span>YouTube Videos ({videos.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("subscribers")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === "subscribers"
                  ? "bg-[#0B2545] text-white"
                  : "bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Mail className="h-4 w-4" />
              <span>Newsletter Subscribers ({subscribers.length})</span>
            </button>
          </div>

          {feedback && (
            <div
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
                feedback.type === "ok"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-red-50 text-red-700 border border-red-200"
              }`}
            >
              {feedback.text}
            </div>
          )}
        </div>

        {/* TAB 1: BILINGUAL ARTICLES CMS */}
        {activeTab === "articles" && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Left: Editor Form & Preview (7 cols) */}
            <div className="xl:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                <div>
                  <h2 className="text-lg font-bold text-[#0B2545]">
                    {form.id ? "Edit Bilingual Article" : "Create New Bilingual Article"}
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    English and Hindi titles + article bodies are required before publishing.
                  </p>
                </div>
                {form.id && (
                  <button
                    type="button"
                    onClick={() => setForm(EMPTY_ARTICLE_FORM)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>New Article</span>
                  </button>
                )}
              </div>

              {/* Translation Completeness Guard Indicator */}
              <div
                className={`rounded-xl border px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2 ${
                  bilingualCheck.readyToPublish
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-amber-200 bg-amber-50 text-amber-900"
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  {bilingualCheck.readyToPublish ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                  )}
                  <span>
                    {bilingualCheck.readyToPublish
                      ? "Bilingual Check Passed: Ready for Published Status"
                      : "Translation Incomplete: Fill both English & Hindi Title + Body to Publish"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span
                    className={
                      bilingualCheck.enTitleOk && bilingualCheck.enBodyOk
                        ? "font-bold text-emerald-700"
                        : ""
                    }
                  >
                    EN {bilingualCheck.enTitleOk && bilingualCheck.enBodyOk ? "✓" : "○"}
                  </span>
                  <span
                    className={
                      bilingualCheck.hiTitleOk && bilingualCheck.hiBodyOk
                        ? "font-bold text-emerald-700"
                        : ""
                    }
                  >
                    HI {bilingualCheck.hiTitleOk && bilingualCheck.hiBodyOk ? "✓" : "○"}
                  </span>
                </div>
              </div>

              {/* Editor Mode Sub-tabs */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { key: "en", label: "English Content & SEO" },
                  { key: "hi", label: "हिन्दी सामग्री एवं SEO" },
                  { key: "preview", label: "Live Bilingual Preview" },
                ].map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setEditorMode(m.key as "en" | "hi" | "preview")}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      editorMode === m.key
                        ? "bg-[#155EEF] text-white"
                        : "bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {editorMode === "en" && (
                <div className="space-y-3.5">
                  <div>
                    <label className={labelClass}>English Title *</label>
                    <input
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="Complete Guide to Buying Land in Bihar"
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>URL Slug (optional)</label>
                      <input
                        value={form.slug}
                        onChange={(e) => setForm({ ...form, slug: e.target.value })}
                        placeholder="auto-generated-from-title"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>SEO Title (English)</label>
                      <input
                        value={form.seoTitle}
                        onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>English Excerpt</label>
                    <textarea
                      rows={2}
                      value={form.excerpt}
                      onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>SEO Description (English)</label>
                    <input
                      value={form.seoDescription}
                      onChange={(e) =>
                        setForm({ ...form, seoDescription: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      English Content (Markdown: ## H2, ### H3, Tables, Lists, FAQs) *
                    </label>
                    <textarea
                      rows={10}
                      value={form.content}
                      onChange={(e) => setForm({ ...form, content: e.target.value })}
                      className={`${inputClass} font-mono text-xs`}
                    />
                  </div>
                </div>
              )}

              {editorMode === "hi" && (
                <div className="space-y-3.5 font-hindi">
                  <div>
                    <label className={labelClass}>हिन्दी शीर्षक (Hindi Title) *</label>
                    <input
                      value={form.titleHi}
                      onChange={(e) => setForm({ ...form, titleHi: e.target.value })}
                      placeholder="बिहार में जमीन खरीदने की संपूर्ण जानकारी"
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>SEO शीर्षक (हिन्दी)</label>
                      <input
                        value={form.seoTitleHi}
                        onChange={(e) =>
                          setForm({ ...form, seoTitleHi: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>थंबनेल Alt टेक्स्ट (हिन्दी)</label>
                      <input
                        value={form.coverAltHi}
                        onChange={(e) =>
                          setForm({ ...form, coverAltHi: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>हिन्दी सारांश (Hindi Excerpt)</label>
                    <textarea
                      rows={2}
                      value={form.excerptHi}
                      onChange={(e) => setForm({ ...form, excerptHi: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>SEO विवरण (हिन्दी)</label>
                    <input
                      value={form.seoDescriptionHi}
                      onChange={(e) =>
                        setForm({ ...form, seoDescriptionHi: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      हिन्दी पूरा लेख (Markdown फॉर्मेट) *
                    </label>
                    <textarea
                      rows={10}
                      value={form.contentHi}
                      onChange={(e) => setForm({ ...form, contentHi: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {editorMode === "preview" && (
                <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 max-h-[540px] overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                    <span className="text-xs font-bold uppercase text-[#64748B]">
                      Article Preview
                    </span>
                    <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => setPreviewLang("en")}
                        className={`rounded px-2.5 py-1 text-xs font-bold cursor-pointer ${
                          previewLang === "en"
                            ? "bg-[#0B2545] text-white"
                            : "text-[#64748B]"
                        }`}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewLang("hi")}
                        className={`rounded px-2.5 py-1 text-xs font-bold font-hindi cursor-pointer ${
                          previewLang === "hi"
                            ? "bg-[#155EEF] text-white"
                            : "text-[#64748B]"
                        }`}
                      >
                        हिन्दी
                      </button>
                    </div>
                  </div>
                  <div className={previewLang === "hi" ? "font-hindi" : ""}>
                    <h3 className="text-xl font-bold text-[#0B2545] mb-3">
                      {previewLang === "hi"
                        ? form.titleHi || "(Hindi title missing)"
                        : form.title || "(English title missing)"}
                    </h3>
                    <BlogMarkdownRenderer
                      content={
                        previewLang === "hi"
                          ? form.contentHi || "कोई हिन्दी सामग्री नहीं लिखी गई है।"
                          : form.content || "No English content yet."
                      }
                    />
                  </div>
                </div>
              )}

              {/* Shared Metadata: Category, Thumbnail, Districts, Tags, Workflow */}
              <div className="pt-4 border-t border-[#E2E8F0] space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelClass}>Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className={inputClass}
                    >
                      {BLOG_CATEGORIES.filter((c) => c.value !== "All").map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Display Order</label>
                    <input
                      type="number"
                      min={0}
                      value={form.displayOrder}
                      onChange={(e) =>
                        setForm({ ...form, displayOrder: Number(e.target.value) })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Tags (comma separated)</label>
                    <input
                      value={form.tagsInput}
                      onChange={(e) => setForm({ ...form, tagsInput: e.target.value })}
                      placeholder="bihar land, registry, mvr"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Thumbnail Upload (Cloudinary) + 01..20 Preset Selector */}
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B2545]">
                      <ImageIcon className="h-4 w-4 text-[#155EEF]" />
                      <span>16:9 Blog Thumbnail Asset (Cloudinary Upload or Preset 01–20)</span>
                    </span>
                    <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0B46C2] cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingThumb ? "Uploading..." : "Upload to Cloudinary"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleThumbnailUpload}
                        disabled={uploadingThumb}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                    <div className="space-y-2">
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            setForm({ ...form, coverImageUrl: e.target.value });
                          }
                        }}
                        className={inputClass}
                      >
                        <option value="">Choose supplied thumbnail asset (01–20)...</option>
                        {BLOG_THUMBNAIL_ASSETS.map((a) => (
                          <option key={a.key} value={a.path}>
                            {a.label}
                          </option>
                        ))}
                      </select>
                      <input
                        value={form.coverImageUrl}
                        onChange={(e) =>
                          setForm({ ...form, coverImageUrl: e.target.value })
                        }
                        placeholder="/images/blog/01-property-buying-bihar.jpg or Cloudinary URL"
                        className={inputClass}
                      />
                      <input
                        value={form.coverAlt}
                        onChange={(e) => setForm({ ...form, coverAlt: e.target.value })}
                        placeholder="English image alt text"
                        className={inputClass}
                      />
                    </div>
                    <div className="aspect-video overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
                      <img
                        src={resolveBlogThumbnail(form.coverImageUrl, form.slug)}
                        alt="Thumbnail preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                {/* Districts Tagged */}
                <div>
                  <label className={labelClass}>
                    Tagged Bihar Districts ({form.districts.length} selected)
                  </label>
                  <div className="max-h-28 overflow-y-auto flex flex-wrap gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                    {BIHAR_DISTRICTS.map((d) => {
                      const active = form.districts.includes(d.nameEn);
                      return (
                        <button
                          key={d.nameEn}
                          type="button"
                          onClick={() => handleToggleDistrict(d.nameEn)}
                          className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                            active
                              ? "bg-[#155EEF] text-white font-semibold"
                              : "bg-white border border-[#E2E8F0] text-[#64748B]"
                          }`}
                        >
                          {d.nameEn}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Featured Checkbox + Status Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) =>
                        setForm({ ...form, isFeatured: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#155EEF]"
                    />
                    <span>Show in Featured Carousel</span>
                  </label>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleSaveArticle("DRAFT")}
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      Save Draft
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleSaveArticle("IN_REVIEW")}
                      className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 cursor-pointer"
                    >
                      Mark In Review
                    </button>
                    <button
                      type="button"
                      disabled={submitting || !bilingualCheck.readyToPublish}
                      onClick={() => handleSaveArticle("PUBLISHED")}
                      className="rounded-lg bg-[#155EEF] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B46C2] disabled:opacity-50 cursor-pointer"
                    >
                      {form.id ? "Update & Publish" : "Publish Article"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Existing Articles List (5 cols) */}
            <div className="xl:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#0B2545]">
                  Knowledge Centre Catalogue
                </h2>
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as "ALL" | BlogPostStatus)
                  }
                  className="rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-semibold text-[#0F172A]"
                >
                  <option value="ALL">All Status</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="IN_REVIEW">In Review</option>
                  <option value="DRAFT">Draft</option>
                </select>
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="search"
                  value={articleFilter}
                  onChange={(e) => setArticleFilter(e.target.value)}
                  placeholder="Filter by title, slug or category..."
                  className="w-full bg-transparent text-xs focus:outline-none"
                />
              </div>

              {loadingPosts ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="h-20 rounded-xl bg-slate-100 animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[760px] overflow-y-auto pr-1">
                  {filteredPosts.map((post) => {
                    const hasHi =
                      Boolean(post.titleHi && post.titleHi.trim().length > 4) &&
                      Boolean(post.contentHi && post.contentHi.trim().length > 20);
                    return (
                      <div
                        key={post.id}
                        className={`rounded-xl border p-3 transition-colors ${
                          form.id === post.id
                            ? "border-[#155EEF] bg-blue-50/40"
                            : "border-[#E2E8F0] hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={resolveBlogThumbnail(post.coverImageUrl, post.slug)}
                            alt={post.title}
                            className="h-14 w-24 rounded-lg object-cover bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  post.status === "PUBLISHED"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : post.status === "IN_REVIEW"
                                      ? "bg-amber-50 text-amber-800"
                                      : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {post.status}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  hasHi
                                    ? "bg-blue-50 text-[#155EEF]"
                                    : "bg-red-50 text-red-700"
                                }`}
                              >
                                {hasHi ? "EN+HI" : "HI Missing"}
                              </span>
                              <span className="text-[10px] text-[#64748B]">
                                {post.views} views
                              </span>
                            </div>
                            <h3 className="text-xs font-bold text-[#0F172A] line-clamp-1">
                              #{post.displayOrder} · {post.title}
                            </h3>
                            <p className="text-[11px] font-hindi text-[#64748B] line-clamp-1">
                              {post.titleHi || "—"}
                            </p>
                          </div>
                        </div>

                        <div className="mt-2.5 pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEditArticle(post)}
                              className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] px-2 py-1 text-[11px] font-semibold text-[#0F172A] hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer"
                            >
                              <Edit3 className="h-3 w-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickToggleStatus(post)}
                              className="rounded-md border border-[#E2E8F0] px-2 py-1 text-[11px] font-semibold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                            >
                              {post.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickToggleFeatured(post)}
                              title="Toggle Featured Carousel"
                              className={`rounded-md border p-1 cursor-pointer ${
                                post.isFeatured
                                  ? "border-amber-300 bg-amber-50 text-amber-600"
                                  : "border-[#E2E8F0] text-slate-400"
                              }`}
                            >
                              <Star
                                className={`h-3.5 w-3.5 ${
                                  post.isFeatured ? "fill-current" : ""
                                }`}
                              />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                type: "article",
                                id: post.id,
                                label: post.title,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: YOUTUBE VIDEOS CMS */}
        {activeTab === "videos" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveVideo}
              className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <h2 className="text-base font-bold text-[#0B2545]">
                  {videoForm.id ? "Edit YouTube Guide" : "Add Verified YouTube Video"}
                </h2>
                {videoForm.id && (
                  <button
                    type="button"
                    onClick={() => setVideoForm(EMPTY_VIDEO_FORM)}
                    className="text-xs font-semibold text-[#155EEF] cursor-pointer"
                  >
                    + New Video
                  </button>
                )}
              </div>

              <div>
                <label className={labelClass}>YouTube Video URL or ID *</label>
                <input
                  required
                  value={videoForm.youtubeId}
                  onChange={(e) =>
                    setVideoForm({ ...videoForm, youtubeId: e.target.value })
                  }
                  placeholder="https://www.youtube.com/watch?v=Nv-g26BbiGk or Nv-g26BbiGk"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Video Title (English) *</label>
                <input
                  required
                  value={videoForm.title}
                  onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>वीडियो शीर्षक (हिन्दी)</label>
                <input
                  value={videoForm.titleHi}
                  onChange={(e) =>
                    setVideoForm({ ...videoForm, titleHi: e.target.value })
                  }
                  className={`${inputClass} font-hindi`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Actual Creator / Channel *</label>
                  <input
                    required
                    value={videoForm.creatorName}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, creatorName: e.target.value })
                    }
                    placeholder="e.g. WAVE GLOBAL ACADEMY"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Video Category *</label>
                  <select
                    value={videoForm.category}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, category: e.target.value })
                    }
                    className={inputClass}
                  >
                    {VIDEO_CATEGORIES.filter((c) => c !== "All").map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Description (English)</label>
                <textarea
                  rows={2}
                  value={videoForm.description}
                  onChange={(e) =>
                    setVideoForm({ ...videoForm, description: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>विवरण (हिन्दी)</label>
                <textarea
                  rows={2}
                  value={videoForm.descriptionHi}
                  onChange={(e) =>
                    setVideoForm({ ...videoForm, descriptionHi: e.target.value })
                  }
                  className={`${inputClass} font-hindi`}
                />
              </div>

              <div className="grid grid-cols-3 gap-3 items-center">
                <div>
                  <label className={labelClass}>Order</label>
                  <input
                    type="number"
                    min={0}
                    value={videoForm.displayOrder}
                    onChange={(e) =>
                      setVideoForm({
                        ...videoForm,
                        displayOrder: Number(e.target.value),
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold pt-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={videoForm.isFeatured}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, isFeatured: e.target.checked })
                    }
                    className="accent-[#155EEF]"
                  />
                  <span>Featured</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold pt-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={videoForm.isActive}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, isActive: e.target.checked })
                    }
                    className="accent-[#155EEF]"
                  />
                  <span>Active</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-[#155EEF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0B46C2] disabled:opacity-50 cursor-pointer"
              >
                {videoForm.id ? "Update Video" : "Add Video to Knowledge Centre"}
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-[#0B2545]">
                Published & Scheduled Video Guides
              </h2>
              {loadingVideos ? (
                <div className="h-40 rounded-xl bg-slate-100 animate-pulse" />
              ) : (
                <div className="space-y-3">
                  {videos.map((v: VideoResource) => (
                    <div
                      key={v.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-[#E2E8F0] p-3"
                    >
                      <img
                        src={`https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`}
                        alt={v.title}
                        className="w-full sm:w-36 aspect-video rounded-lg object-cover shrink-0 bg-slate-100"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                          <span className="rounded bg-blue-50 px-2 py-0.5 text-[#155EEF]">
                            {v.category}
                          </span>
                          {v.isFeatured && (
                            <span className="rounded bg-amber-50 px-2 py-0.5 text-amber-800">
                              Featured
                            </span>
                          )}
                          <span className="text-[#64748B]">
                            #{v.displayOrder} · {v.creatorName}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-[#0F172A] truncate">
                          {v.title}
                        </div>
                        <div className="text-xs font-hindi text-[#64748B] truncate">
                          {v.titleHi || "—"}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setVideoForm({
                              id: v.id,
                              title: v.title,
                              titleHi: v.titleHi ?? "",
                              description: v.description ?? "",
                              descriptionHi: v.descriptionHi ?? "",
                              youtubeId: v.youtubeId,
                              creatorName: v.creatorName,
                              category: v.category,
                              isFeatured: v.isFeatured,
                              displayOrder: v.displayOrder,
                              isActive: v.isActive,
                            })
                          }
                          className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-semibold hover:border-[#155EEF] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              type: "video",
                              id: v.id,
                              label: v.title,
                            })
                          }
                          className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: NEWSLETTER SUBSCRIBERS */}
        {activeTab === "subscribers" && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-xs">
            <h2 className="text-base font-bold text-[#0B2545] mb-4">
              Newsletter Subscribers ({subscribers.length})
            </h2>
            {loadingSubscribers ? (
              <div className="h-32 rounded-xl bg-slate-100 animate-pulse" />
            ) : subscribers.length === 0 ? (
              <p className="text-sm text-[#64748B]">No newsletter subscribers yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                      <th className="py-2.5 px-3 font-semibold">Email Address</th>
                      <th className="py-2.5 px-3 font-semibold">Language</th>
                      <th className="py-2.5 px-3 font-semibold">Status</th>
                      <th className="py-2.5 px-3 font-semibold">Subscribed Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {subscribers.map((s) => (
                      <tr key={s.id}>
                        <td className="py-2.5 px-3 font-medium text-[#0F172A]">
                          {s.email}
                        </td>
                        <td className="py-2.5 px-3 uppercase">{s.language}</td>
                        <td className="py-2.5 px-3">
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            {s.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[#64748B]">
                          {new Date(s.createdAt).toLocaleDateString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-[#0B2545]">Confirm Deletion</h3>
            <p className="text-sm text-[#64748B]">
              Are you sure you want to delete{" "}
              <strong className="text-[#0F172A]">{deleteTarget.label}</strong>?
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-bold text-[#0F172A] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 cursor-pointer"
              >
                {submitting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
