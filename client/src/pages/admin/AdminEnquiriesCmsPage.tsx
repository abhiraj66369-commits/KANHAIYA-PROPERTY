import { useMemo, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Briefcase,
  CheckCircle2,
  ClipboardList,
  HelpCircle,
  MapPin,
  Megaphone,
  MessageSquare,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { AdminTopbar } from "../../components/layout/AdminTopbar";
import {
  landingApi,
  type EnquiryStatus,
  type EnquiryType,
  type PropertyEnquiryRecord,
  type ServiceAvailability,
  type ServiceOffering,
} from "../../services/api/landingApi";

const inputClass =
  "w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none";

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  "NEW",
  "CONTACTED",
  "UNDER_REVIEW",
  "IN_PROGRESS",
  "COMPLETED",
  "CLOSED",
];

const AVAILABILITY_OPTIONS: ServiceAvailability[] = [
  "AVAILABLE",
  "ENQUIRY_BASED",
  "PARTNER_ASSISTED",
  "COMING_SOON",
];

export function AdminEnquiriesCmsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<
    "enquiries" | "services" | "districts" | "notices" | "faqs" | "reviews"
  >("enquiries");

  // Enquiry filters
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [searchFilter, setSearchFilter] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Notice quick create
  const [noticeForm, setNoticeForm] = useState({
    title: "",
    category: "Registration",
    summary: "",
    sourceName: "",
    sourceUrl: "",
    isExternal: true,
  });

  // FAQ quick create
  const [faqForm, setFaqForm] = useState({
    question: "",
    answer: "",
    category: "General",
  });

  // Verified review create
  const [reviewForm, setReviewForm] = useState({
    clientName: "",
    district: "Lakhisarai",
    serviceReceived: "Registration Assistance",
    rating: 5,
    reviewText: "",
    isVerified: false,
    isApproved: false,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["admin-landing-cms"],
    queryFn: landingApi.getAdminOverview,
  });

  const enquiries = useMemo(() => {
    const list = data?.enquiries ?? [];
    const q = searchFilter.trim().toLowerCase();
    return list.filter((e) => {
      if (statusFilter !== "ALL" && e.status !== statusFilter) return false;
      if (typeFilter !== "ALL" && e.enquiryType !== typeFilter) return false;
      if (!q) return true;
      return (
        e.fullName.toLowerCase().includes(q) ||
        e.mobile.includes(q) ||
        e.district.toLowerCase().includes(q) ||
        e.requirementText.toLowerCase().includes(q)
      );
    });
  }, [data?.enquiries, statusFilter, typeFilter, searchFilter]);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["admin-landing-cms"] });

  const handleUpdateEnquiry = async (
    item: PropertyEnquiryRecord,
    status: EnquiryStatus,
    adminNotes?: string,
  ) => {
    await landingApi.updateEnquiry(item.id, { status, adminNotes });
    setFeedback(`Updated enquiry from ${item.fullName} to ${status}.`);
    invalidate();
  };

  const handleToggleServiceActive = async (svc: ServiceOffering) => {
    await landingApi.updateService(svc.id, { isActive: !svc.isActive });
    setFeedback(`Service "${svc.title}" is now ${!svc.isActive ? "Active" : "Hidden"}.`);
    invalidate();
  };

  const handleServiceAvailabilityChange = async (
    svc: ServiceOffering,
    availability: ServiceAvailability,
  ) => {
    await landingApi.updateService(svc.id, { availability });
    setFeedback(`Service "${svc.title}" updated to ${availability}.`);
    invalidate();
  };

  const handleCreateNotice = async (e: FormEvent) => {
    e.preventDefault();
    await landingApi.createNotice({ ...noticeForm, isActive: true });
    setNoticeForm({
      title: "",
      category: "Registration",
      summary: "",
      sourceName: "",
      sourceUrl: "",
      isExternal: true,
    });
    setFeedback("Notice added.");
    invalidate();
  };

  const handleCreateFaq = async (e: FormEvent) => {
    e.preventDefault();
    await landingApi.createFaq({
      ...faqForm,
      displayOrder: (data?.faqs.length ?? 0) + 1,
      isActive: true,
    });
    setFaqForm({ question: "", answer: "", category: "General" });
    setFeedback("FAQ added.");
    invalidate();
  };

  const handleCreateReview = async (e: FormEvent) => {
    e.preventDefault();
    await landingApi.createTestimonial(reviewForm);
    setReviewForm({
      clientName: "",
      district: "Lakhisarai",
      serviceReceived: "Registration Assistance",
      rating: 5,
      reviewText: "",
      isVerified: false,
      isApproved: false,
    });
    setFeedback("Verified review saved.");
    invalidate();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <AdminTopbar title="Enquiries & Enterprise Landing CMS" />

      <div className="p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto space-y-6">
        {/* Tabs + Feedback */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "enquiries", label: `Enquiries (${data?.enquiries.length ?? 0})`, icon: ClipboardList },
              { id: "services", label: `Services (${data?.services.length ?? 0})`, icon: Briefcase },
              { id: "districts", label: `Districts (${data?.districts.length ?? 0})`, icon: MapPin },
              { id: "notices", label: `Notices (${data?.notices.length ?? 0})`, icon: Megaphone },
              { id: "faqs", label: `FAQs (${data?.faqs.length ?? 0})`, icon: HelpCircle },
              { id: "reviews", label: `Reviews (${data?.testimonials.length ?? 0})`, icon: MessageSquare },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as typeof tab)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    tab === item.id
                      ? "bg-[#0F172A] text-white"
                      : "bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {feedback && (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{feedback}</span>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="h-48 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse" />
        ) : (
          <>
            {/* TAB 1: PROPERTY ENQUIRIES */}
            {tab === "enquiries" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4">
                  <div className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 flex-1 min-w-[200px]">
                    <Search className="h-4 w-4 text-slate-400" />
                    <input
                      value={searchFilter}
                      onChange={(e) => setSearchFilter(e.target.value)}
                      placeholder="Search by name, mobile, district, or notes..."
                      className="w-full bg-transparent text-xs focus:outline-none"
                    />
                  </div>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold"
                  >
                    <option value="ALL">All Types</option>
                    {(
                      [
                        "GENERAL_CONSULTATION",
                        "BUY_SELL_RENT",
                        "CONSTRUCTION",
                        "SURVEY_AMIN",
                        "DOCUMENTATION",
                        "DISTRICT_ENQUIRY",
                      ] as EnquiryType[]
                    ).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold"
                  >
                    <option value="ALL">All Statuses</option>
                    {ENQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3">
                  {enquiries.length === 0 ? (
                    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B]">
                      No enquiries matching current filters.
                    </div>
                  ) : (
                    enquiries.map((eq) => (
                      <div
                        key={eq.id}
                        className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-xs space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-[#0F172A]">
                                {eq.fullName}
                              </span>
                              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#1E40AF]">
                                {eq.enquiryType}
                              </span>
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                                {eq.district}
                                {eq.locality ? ` · ${eq.locality}` : ""}
                              </span>
                            </div>
                            <div className="text-xs text-[#64748B]">
                              Mobile: <strong>{eq.mobile}</strong> · Preferred:{" "}
                              {eq.preferredContact}
                              {eq.email ? ` · ${eq.email}` : ""} ·{" "}
                              {new Date(eq.createdAt).toLocaleString("en-IN")}
                            </div>
                          </div>

                          <select
                            value={eq.status}
                            onChange={(e) =>
                              handleUpdateEnquiry(
                                eq,
                                e.target.value as EnquiryStatus,
                                eq.adminNotes ?? undefined,
                              )
                            }
                            className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#0F172A]"
                          >
                            {ENQUIRY_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>

                        <p className="text-xs sm:text-sm text-[#334155] rounded-xl bg-[#F8FAFC] p-3 border border-[#E2E8F0]">
                          {eq.requirementText}
                        </p>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={noteDrafts[eq.id] ?? eq.adminNotes ?? ""}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({
                                ...prev,
                                [eq.id]: e.target.value,
                              }))
                            }
                            placeholder="Write Admin response remark visible to client on /dashboard..."
                            className="flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs focus:border-[#2563EB] focus:bg-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateEnquiry(
                                eq,
                                eq.status,
                                noteDrafts[eq.id] ?? eq.adminNotes ?? "",
                              )
                            }
                            className="rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#1E40AF] cursor-pointer shrink-0"
                          >
                            Send Reply &amp; Notify Client
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: SERVICES CONFIG */}
            {tab === "services" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data?.services.map((svc) => (
                    <div
                      key={svc.id}
                      className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex items-center gap-4"
                    >
                      <img
                        src={svc.imageUrl}
                        alt={svc.title}
                        className="h-16 w-24 rounded-xl object-cover bg-slate-100 shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase text-[#2563EB]">
                            {svc.category}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              svc.isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {svc.isActive ? "Visible on Home & Dashboard" : "Hidden"}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-[#0F172A] truncate">
                          {svc.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={svc.availability}
                            onChange={(e) =>
                              handleServiceAvailabilityChange(
                                svc,
                                e.target.value as ServiceAvailability,
                              )
                            }
                            className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold"
                          >
                            {AVAILABILITY_OPTIONS.map((a) => (
                              <option key={a} value={a}>
                                {a}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => handleToggleServiceActive(svc)}
                            className="rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-semibold text-[#0F172A] hover:border-[#2563EB] cursor-pointer"
                          >
                            {svc.isActive ? "Hide" : "Activate"}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await landingApi.deleteService(svc.id);
                              setFeedback(`Removed service "${svc.title}".`);
                              invalidate();
                            }}
                            className="rounded-lg px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: DISTRICT COVERAGE */}
            {tab === "districts" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {data?.districts.map((dist) => (
                  <div
                    key={dist.id}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-[#0F172A]">
                          {dist.districtName}
                        </span>
                        {dist.isHeadOffice && (
                          <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                            Head Office
                          </span>
                        )}
                      </div>
                      <select
                        value={dist.availability}
                        onChange={async (e) => {
                          await landingApi.updateDistrictCoverage(dist.id, {
                            availability: e.target.value as ServiceAvailability,
                          });
                          setFeedback(`Updated ${dist.districtName} availability.`);
                          invalidate();
                        }}
                        className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[11px] font-semibold"
                      >
                        {AVAILABILITY_OPTIONS.map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      {dist.division} Division · {dist.districtHi}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: NOTICES */}
            {tab === "notices" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleCreateNotice}
                  className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3 self-start"
                >
                  <h3 className="font-bold text-sm text-[#0F172A] flex items-center gap-1.5">
                    <Plus className="h-4 w-4 text-[#2563EB]" />
                    <span>Add Notice / Official Resource</span>
                  </h3>
                  <input
                    required
                    value={noticeForm.title}
                    onChange={(e) =>
                      setNoticeForm({ ...noticeForm, title: e.target.value })
                    }
                    placeholder="Notice title *"
                    className={inputClass}
                  />
                  <input
                    required
                    value={noticeForm.category}
                    onChange={(e) =>
                      setNoticeForm({ ...noticeForm, category: e.target.value })
                    }
                    placeholder="Category (e.g. Registration, Land Records)"
                    className={inputClass}
                  />
                  <textarea
                    required
                    rows={3}
                    value={noticeForm.summary}
                    onChange={(e) =>
                      setNoticeForm({ ...noticeForm, summary: e.target.value })
                    }
                    placeholder="Clear summary *"
                    className={inputClass}
                  />
                  <input
                    value={noticeForm.sourceName}
                    onChange={(e) =>
                      setNoticeForm({ ...noticeForm, sourceName: e.target.value })
                    }
                    placeholder="Source Name (e.g. Bihar Bhumi .gov.in)"
                    className={inputClass}
                  />
                  <input
                    value={noticeForm.sourceUrl}
                    onChange={(e) =>
                      setNoticeForm({ ...noticeForm, sourceUrl: e.target.value })
                    }
                    placeholder="Source URL (https://...)"
                    className={inputClass}
                  />
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#2563EB] py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Publish Notice
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  {data?.notices.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-[#E2E8F0] bg-white p-4 flex items-start justify-between gap-3"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-[#2563EB]">
                          {n.category}
                        </span>
                        <h4 className="text-sm font-bold text-[#0F172A]">{n.title}</h4>
                        <p className="text-xs text-[#64748B] mt-1">{n.summary}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await landingApi.deleteNotice(n.id);
                          invalidate();
                        }}
                        className="text-red-600 p-1 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: FAQS */}
            {tab === "faqs" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleCreateFaq}
                  className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3 self-start"
                >
                  <h3 className="font-bold text-sm text-[#0F172A]">Add Landing FAQ</h3>
                  <input
                    required
                    value={faqForm.question}
                    onChange={(e) =>
                      setFaqForm({ ...faqForm, question: e.target.value })
                    }
                    placeholder="Question *"
                    className={inputClass}
                  />
                  <textarea
                    required
                    rows={4}
                    value={faqForm.answer}
                    onChange={(e) =>
                      setFaqForm({ ...faqForm, answer: e.target.value })
                    }
                    placeholder="Accurate non-misleading answer *"
                    className={inputClass}
                  />
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#2563EB] py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Save FAQ
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-2.5">
                  {data?.faqs.map((f) => (
                    <div
                      key={f.id}
                      className="rounded-xl border border-[#E2E8F0] bg-white p-4 flex items-start justify-between gap-3"
                    >
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-[#0F172A]">
                          {f.question}
                        </h4>
                        <p className="text-xs text-[#64748B] mt-1">{f.answer}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await landingApi.deleteFaq(f.id);
                          invalidate();
                        }}
                        className="text-red-600 p-1 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 6: GENUINE VERIFIED REVIEWS */}
            {tab === "reviews" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleCreateReview}
                  className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3 self-start"
                >
                  <h3 className="font-bold text-sm text-[#0F172A]">
                    Add Consented Verified Client Review
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Only reviews marked BOTH Verified & Approved appear publicly.
                  </p>
                  <input
                    required
                    value={reviewForm.clientName}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, clientName: e.target.value })
                    }
                    placeholder="Client Name (with consent) *"
                    className={inputClass}
                  />
                  <input
                    required
                    value={reviewForm.district}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, district: e.target.value })
                    }
                    placeholder="District *"
                    className={inputClass}
                  />
                  <input
                    required
                    value={reviewForm.serviceReceived}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, serviceReceived: e.target.value })
                    }
                    placeholder="Service Received *"
                    className={inputClass}
                  />
                  <textarea
                    required
                    rows={3}
                    value={reviewForm.reviewText}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, reviewText: e.target.value })
                    }
                    placeholder="Authentic client feedback *"
                    className={inputClass}
                  />
                  <div className="flex gap-4 text-xs font-semibold">
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={reviewForm.isVerified}
                        onChange={(e) =>
                          setReviewForm({ ...reviewForm, isVerified: e.target.checked })
                        }
                      />
                      <span>Verified Identity & Consent</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={reviewForm.isApproved}
                        onChange={(e) =>
                          setReviewForm({ ...reviewForm, isApproved: e.target.checked })
                        }
                      />
                      <span>Approve on Homepage</span>
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#2563EB] py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Save Client Review
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  {(data?.testimonials.length ?? 0) === 0 ? (
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-xs text-[#64748B]">
                      No verified testimonials published yet. Client Experiences section on
                      homepage stays automatically hidden until verified reviews exist.
                    </div>
                  ) : (
                    data?.testimonials.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-xl border border-[#E2E8F0] bg-white p-4 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                            <span>
                              {t.clientName} ({t.district} · {t.serviceReceived})
                            </span>
                          </div>
                          <p className="text-xs text-[#64748B]">{t.reviewText}</p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await landingApi.deleteTestimonial(t.id);
                            invalidate();
                          }}
                          className="text-red-600 p-1 hover:bg-red-50 rounded cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

