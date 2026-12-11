import { useMemo, useState } from "react";
import { ArrowRight, Info, MapPin, Search } from "lucide-react";
import { Link } from "react-router-dom";
import type { BlogPostSummary } from "../../services/api/blogApi";
import { BIHAR_DISTRICTS, formatDistrictLabel } from "../../constants/biharDistricts";
import { BLOG_COPY, translateCategory, type BlogLang } from "../../constants/blogI18n";

interface BiharDistrictExplorerProps {
  posts: BlogPostSummary[];
  lang: BlogLang;
  selectedDistrict: string;
  onSelectDistrict: (districtEn: string) => void;
}

export function BiharDistrictExplorer({
  posts,
  lang,
  selectedDistrict,
  onSelectDistrict,
}: BiharDistrictExplorerProps) {
  const copy = BLOG_COPY[lang];
  const fontClass = lang === "hi" ? "font-hindi" : "";
  const [districtFilter, setDistrictFilter] = useState("");

  const filteredDistricts = useMemo(() => {
    const q = districtFilter.trim().toLowerCase();
    if (!q) return BIHAR_DISTRICTS;
    return BIHAR_DISTRICTS.filter(
      (d) =>
        d.nameEn.toLowerCase().includes(q) ||
        d.nameHi.includes(districtFilter.trim()) ||
        d.division.toLowerCase().includes(q),
    );
  }, [districtFilter]);

  const matchingArticles = useMemo(() => {
    if (!selectedDistrict || selectedDistrict === "All") {
      return posts.slice(0, 4);
    }
    const tagged = posts.filter((p) =>
      p.districts?.some((d) => d.toLowerCase() === selectedDistrict.toLowerCase()),
    );
    return tagged.length > 0 ? tagged.slice(0, 4) : posts.slice(0, 4);
  }, [posts, selectedDistrict]);

  const hasExactDistrictMatch = useMemo(() => {
    if (!selectedDistrict || selectedDistrict === "All") return true;
    return posts.some((p) =>
      p.districts?.some((d) => d.toLowerCase() === selectedDistrict.toLowerCase()),
    );
  }, [posts, selectedDistrict]);

  return (
    <section
      id="bihar-district-knowledge"
      className={`rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-8 shadow-sm ${fontClass}`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 border border-amber-200">
            <MapPin className="h-3.5 w-3.5 text-amber-700" />
            <span>38 Districts · Bihar</span>
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0B2545] tracking-tight">
            {copy.districtSectionHeading}
          </h2>
          <p className="text-sm text-[#64748B] max-w-2xl">{copy.districtSectionDesc}</p>
        </div>

        {/* Search box for 38 districts */}
        <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 w-full lg:w-72 focus-within:border-[#155EEF] focus-within:bg-white transition-colors">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            type="search"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            placeholder={copy.sidebarDistrictPlaceholder}
            aria-label={copy.sidebarDistrictPlaceholder}
            className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Interactive 38-District Grid */}
      <div className="flex flex-wrap gap-2 max-h-52 overflow-y-auto p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
        <button
          type="button"
          onClick={() => onSelectDistrict("All")}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            selectedDistrict === "All"
              ? "bg-[#0B2545] text-white"
              : "bg-white text-[#64748B] border border-[#E2E8F0] hover:border-slate-300 hover:text-[#0F172A]"
          }`}
        >
          {copy.sidebarDistrictAll}
        </button>

        {filteredDistricts.map((dist) => {
          const active = selectedDistrict === dist.nameEn;
          const label = lang === "hi" ? dist.nameHi : dist.nameEn;
          return (
            <button
              key={dist.nameEn}
              type="button"
              onClick={() => onSelectDistrict(dist.nameEn)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-[#155EEF] text-white font-semibold shadow-xs"
                  : "bg-white text-[#0F172A] border border-[#E2E8F0] hover:border-[#155EEF] hover:text-[#155EEF]"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Notice + Selected District Resource Preview */}
      <div className="mt-5 space-y-4">
        {selectedDistrict !== "All" && (
          <div className="flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs sm:text-sm text-[#0B2545]">
            <Info className="h-4 w-4 text-[#155EEF] shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold">
                {formatDistrictLabel(selectedDistrict, lang)}:
              </strong>{" "}
              {hasExactDistrictMatch
                ? copy.districtStatewideNotice
                : copy.districtStatewideNotice}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {matchingArticles.map((post) => {
            const title = lang === "hi" && post.titleHi ? post.titleHi : post.title;
            return (
              <Link
                key={post.id}
                to={`/blog/${post.slug}`}
                className="group rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 hover:bg-white hover:border-[#155EEF] hover:shadow-xs transition-all flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <span className="inline-block text-[11px] font-bold text-[#155EEF]">
                    {translateCategory(post.category, lang)}
                  </span>
                  <h3 className="text-sm font-bold text-[#0F172A] group-hover:text-[#155EEF] line-clamp-2 leading-snug">
                    {title}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B2545] group-hover:text-[#155EEF]">
                  <span>{copy.readMore}</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

