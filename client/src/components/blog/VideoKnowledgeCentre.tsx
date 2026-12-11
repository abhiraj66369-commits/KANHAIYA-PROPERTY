import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ExternalLink, Film, Play, UserCheck, Video } from "lucide-react";
import type { VideoResource } from "../../services/api/blogApi";
import { BLOG_COPY, VIDEO_CATEGORIES, type BlogLang } from "../../constants/blogI18n";

interface VideoKnowledgeCentreProps {
  videos: VideoResource[];
  lang: BlogLang;
  isLoading?: boolean;
}

const FALLBACK_VERIFIED_VIDEOS: VideoResource[] = [
  {
    id: "fallback-nv-g26bbigk",
    youtubeId: "Nv-g26BbiGk",
    title: "Bihar Land Registry Process: Stamp Duty, Kewala & SRO Verification",
    titleHi: "बिहार जमीन रजिस्ट्री प्रक्रिया: स्टांप ड्यूटी, केवाला और निबंधन सत्यापन",
    description:
      "Clear explanation of Bihar registry rules, stamp duty assessment against MVR, Kewala requirements, and document verification at the Sub-Registrar Office.",
    descriptionHi:
      "बिहार रजिस्ट्री नियमों, MVR के अनुसार स्टांप ड्यूटी आकलन, केवाला आवश्यकताएं और निबंधन कार्यालय सत्यापन की स्पष्ट व्याख्या।",
    category: "Registry & Stamp Duty",
    creatorName: "WAVE GLOBAL ACADEMY",
    isFeatured: true,
    displayOrder: 1,
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "fallback-kbkvy8ndixo",
    youtubeId: "kBKvY8nDIxo",
    title: "Online Dakhil-Kharij (Mutation) on Bihar Bhumi: Complete Walkthrough",
    titleHi: "बिहार भूमि पर ऑनलाइन दाखिल-खारिज (म्यूटेशन) आवेदन की पूरी प्रक्रिया",
    description:
      "Practical visual walkthrough showing how to submit a Bihar Bhumi Dakhil-Kharij application, upload scanned Kewala PDFs, and monitor Circle Officer approval.",
    descriptionHi:
      "बिहार भूमि पोर्टल पर दाखिल-खारिज आवेदन जमा करने, केवाला PDF अपलोड करने और अंचल अधिकारी स्वीकृति देखने की व्यावहारिक प्रक्रिया।",
    category: "Dakhil-Kharij (Mutation)",
    creatorName: "Umesh Talks",
    isFeatured: false,
    displayOrder: 2,
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "fallback-m01ozei6ivg",
    youtubeId: "M01OZeI6iVg",
    title: "Bihar Jamabandi Panji, Khata & Khesra Verification Online",
    titleHi: "बिहार जमाबंदी पंजी, खाता और खेसरा ऑनलाइन जांच करने का तरीका",
    description:
      "Learn how to look up digitized Register-II (Jamabandi Panji), check balance land area (Rakba), and verify Khata/Khesra records before buying land in Bihar.",
    descriptionHi:
      "बिहार में जमीन खरीदने से पहले ऑनलाइन जमाबंदी पंजी (रजिस्टर-II), शेष रकबा और खाता-खेसरा विवरण जांचना सीखें।",
    category: "Jamabandi Panji",
    creatorName: "Pura Studies",
    isFeatured: false,
    displayOrder: 3,
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
];

function YoutubeThumbnail({
  youtubeId,
  alt,
  className = "h-full w-full object-cover",
}: {
  youtubeId: string;
  alt: string;
  className?: string;
}) {
  const candidates = useMemo(
    () => [
      `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
      `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`,
      `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`,
    ],
    [youtubeId],
  );
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
  }, [youtubeId]);

  if (step >= candidates.length) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#071A33] to-[#155EEF] p-3 text-center text-white">
        <Video className="h-6 w-6 text-[#EABF58] mb-1" />
        <span className="text-[10px] font-semibold line-clamp-2 opacity-90">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={candidates[step]}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setStep((s) => s + 1)}
      className={className}
    />
  );
}

export function VideoKnowledgeCentre({
  videos,
  lang,
  isLoading = false,
}: VideoKnowledgeCentreProps) {
  const prefersReduced = useReducedMotion();
  const copy = BLOG_COPY[lang];
  const fontClass = lang === "hi" ? "font-hindi" : "";

  const resolvedVideos = useMemo(
    () => (videos && videos.length > 0 ? videos : FALLBACK_VERIFIED_VIDEOS),
    [videos],
  );

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [userClickedSwitch, setUserClickedSwitch] = useState(false);

  const filteredVideos = useMemo(() => {
    if (selectedCategory === "All") return resolvedVideos;
    return resolvedVideos.filter(
      (v) => v.category.toLowerCase() === selectedCategory.toLowerCase(),
    );
  }, [resolvedVideos, selectedCategory]);

  const activeVideo = useMemo(() => {
    if (selectedId) {
      const match = filteredVideos.find((v) => v.id === selectedId);
      if (match) return match;
    }
    return filteredVideos[0] ?? resolvedVideos[0] ?? null;
  }, [filteredVideos, selectedId, resolvedVideos]);

  const availableCategories = useMemo(() => {
    const present = new Set(resolvedVideos.map((v) => v.category.toLowerCase()));
    return VIDEO_CATEGORIES.filter(
      (c) => c === "All" || present.has(c.toLowerCase()),
    );
  }, [resolvedVideos]);

  if (!isLoading && resolvedVideos.length === 0) return null;

  const activeTitle = activeVideo
    ? lang === "hi" && activeVideo.titleHi
      ? activeVideo.titleHi
      : activeVideo.title
    : "";
  const activeDesc = activeVideo
    ? lang === "hi" && activeVideo.descriptionHi
      ? activeVideo.descriptionHi
      : activeVideo.description || ""
    : "";

  const handleSelectVideo = (id: string) => {
    setSelectedId(id);
    setUserClickedSwitch(true);
  };

  return (
    <section
      id="video-knowledge-centre"
      className={`rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-8 shadow-sm ${fontClass}`}
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#155EEF] border border-blue-100">
            <Video className="h-3.5 w-3.5" />
            <span>YouTube Knowledge Hub</span>
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0B2545] tracking-tight">
            {copy.videoSectionHeading}
          </h2>
          <p className="text-sm text-[#64748B] max-w-2xl">{copy.videoSectionDesc}</p>
        </div>

        {/* Category filter pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {availableCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setSelectedId(null);
                  setUserClickedSwitch(false);
                }}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#0B2545] text-white"
                    : "bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0] hover:text-[#0F172A] hover:border-slate-300"
                }`}
              >
                {cat === "All" ? (lang === "hi" ? "सभी वीडियो" : "All Videos") : cat}
              </button>
            );
          })}
        </div>
      </div>

      {isLoading && (!videos || videos.length === 0) ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 aspect-video rounded-xl bg-slate-100 animate-pulse" />
          <div className="lg:col-span-4 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        </div>
      ) : (
        activeVideo && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Featured Player (Left 8 cols) — Direct interactive YouTube embed (no autoplay on initial load) */}
              <div className="lg:col-span-8 space-y-4">
                <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#071A33] shadow-sm">
                  <iframe
                    key={`${activeVideo.youtubeId}-${userClickedSwitch ? "play" : "idle"}`}
                    title={activeTitle}
                    src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?rel=0&modestbranding=1&playsinline=1${
                      userClickedSwitch ? "&autoplay=1" : ""
                    }`}
                    className="h-full w-full"
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#155EEF] border border-blue-100">
                        {activeVideo.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B]">
                        <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                        {copy.videoCreatorPrefix}{" "}
                        <strong className="text-[#0F172A]">
                          {activeVideo.creatorName}
                        </strong>
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                      {activeTitle}
                    </h3>
                    {activeDesc && (
                      <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                        {activeDesc}
                      </p>
                    )}
                  </div>

                  <a
                    href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-bold text-[#0B2545] hover:border-[#155EEF] hover:text-[#155EEF] transition-colors shrink-0"
                  >
                    <span>{copy.videoWatchBtn}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {/* Scrollable Playlist (Right 4 cols) */}
              <div className="lg:col-span-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="flex items-center justify-between px-1 pb-2.5 mb-2 border-b border-[#E2E8F0]">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B2545]">
                    <Film className="h-3.5 w-3.5 text-[#155EEF]" />
                    {copy.videoPlaylistTitle}
                  </span>
                  <span className="text-[11px] font-semibold text-[#64748B]">
                    {filteredVideos.length}
                  </span>
                </div>

                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {filteredVideos.map((vid) => {
                    const isSelected = vid.id === activeVideo.id;
                    const vidTitle =
                      lang === "hi" && vid.titleHi ? vid.titleHi : vid.title;
                    return (
                      <button
                        key={vid.id}
                        type="button"
                        onClick={() => handleSelectVideo(vid.id)}
                        className={`w-full flex items-start gap-3 rounded-xl p-2.5 text-left transition-all cursor-pointer border ${
                          isSelected
                            ? "border-[#155EEF] bg-blue-50/70 shadow-xs"
                            : "border-transparent bg-white hover:border-[#E2E8F0] hover:shadow-xs"
                        }`}
                      >
                        <div className="relative w-28 aspect-video rounded-lg overflow-hidden bg-slate-200 shrink-0">
                          <YoutubeThumbnail youtubeId={vid.youtubeId} alt={vidTitle} />
                          <span
                            className={`absolute inset-0 flex items-center justify-center ${
                              isSelected ? "bg-[#155EEF]/35" : "bg-black/20"
                            }`}
                          >
                            <Play className="h-5 w-5 text-white fill-current drop-shadow" />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="text-[10px] font-bold uppercase tracking-wide text-[#155EEF]">
                            {vid.category}
                          </div>
                          <div className="text-xs font-bold text-[#0F172A] line-clamp-2 leading-snug">
                            {vidTitle}
                          </div>
                          <div className="text-[11px] text-[#64748B] truncate">
                            {vid.creatorName}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Responsive Video Cards Grid below */}
            {filteredVideos.length > 1 && (
              <div className="mt-6 pt-6 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredVideos.map((vid) => {
                  const isSelected = vid.id === activeVideo.id;
                  const vidTitle =
                    lang === "hi" && vid.titleHi ? vid.titleHi : vid.title;
                  const vidDesc =
                    lang === "hi" && vid.descriptionHi
                      ? vid.descriptionHi
                      : vid.description || "";
                  return (
                    <motion.div
                      key={vid.id}
                      whileHover={prefersReduced ? undefined : { y: -2 }}
                      transition={{ duration: 0.16 }}
                      onClick={() => handleSelectVideo(vid.id)}
                      className={`group cursor-pointer rounded-xl border p-3 transition-all ${
                        isSelected
                          ? "border-[#155EEF] bg-blue-50/40"
                          : "border-[#E2E8F0] bg-white hover:border-slate-300 hover:shadow-xs"
                      }`}
                    >
                      <div className="relative aspect-video rounded-lg overflow-hidden bg-slate-100 mb-3">
                        <YoutubeThumbnail
                          youtubeId={vid.youtubeId}
                          alt={vidTitle}
                          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                        <span className="absolute bottom-2 left-2 rounded bg-[#071A33]/85 px-2 py-0.5 text-[10px] font-semibold text-white">
                          {vid.category}
                        </span>
                        <span className="absolute inset-0 flex items-center justify-center bg-black/15 group-hover:bg-black/25 transition-colors">
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#155EEF] shadow">
                            <Play className="h-4 w-4 fill-current ml-0.5" />
                          </span>
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-[#0F172A] line-clamp-2 group-hover:text-[#155EEF] transition-colors">
                        {vidTitle}
                      </h4>
                      {vidDesc && (
                        <p className="mt-1 text-xs text-[#64748B] line-clamp-2">
                          {vidDesc}
                        </p>
                      )}
                      <div className="mt-2 text-[11px] font-medium text-[#64748B]">
                        {copy.videoCreatorPrefix} {vid.creatorName}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </>
        )
      )}
    </section>
  );
}
