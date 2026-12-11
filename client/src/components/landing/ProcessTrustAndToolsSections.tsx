import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Calculator,
  CheckSquare,
  ClipboardCheck,
  Compass,
  FileCheck2,
  FileSearch,
  Hammer,
  Headphones,
  Landmark,
  Layers,
  MapPin,
  Percent,
  Ruler,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

const JOURNEY_STEPS = [
  {
    step: "1",
    title: "Tell Us Your Requirement",
    desc: "Choose the service category and provide basic location & requirement details.",
  },
  {
    step: "2",
    title: "Connect With Our Team",
    desc: "Receive responsive guidance tailored to your property needs.",
  },
  {
    step: "3",
    title: "Documentation & Coordination",
    desc: "Review required checklists, applicable regulations, and practical next steps.",
  },
  {
    step: "4",
    title: "Service Progress & Completion",
    desc: "Track updates and complete applicable procedures smoothly with competent offices.",
  },
];

const CORPORATE_PILLARS = [
  {
    icon: Layers,
    title: "Comprehensive Property Assistance",
    desc: "Unified support from initial land verification to house planning.",
  },
  {
    icon: MapPin,
    title: "Bihar-Focused Knowledge",
    desc: "Built around Khata, Khesra, Jamabandi, MVR, and Bihar Bhumi workflows.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent Communication",
    desc: "Clear distinction between government charges and private assistance fees.",
  },
  {
    icon: FileCheck2,
    title: "Convenient Digital Access",
    desc: "Online calculators, document guides, and structured enquiry submissions.",
  },
  {
    icon: Users,
    title: "Professional Coordination",
    desc: "Structured routing for legal referrals, survey assistance, and planning.",
  },
  {
    icon: Headphones,
    title: "Customer Support",
    desc: "Accessible phone and email desk supporting citizens across all 38 districts.",
  },
];

export function HowItWorksAndTrustSections() {
  const prefersReduced = useReducedMotion();

  return (
    <>
      {/* SECTION 09 — HOW IT WORKS */}
      <section className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16">
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-9 shadow-xs">
          <div className="text-center max-w-2xl mx-auto mb-8 space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563EB]">
              HOW IT WORKS
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              Your Property Journey, Made Simpler
            </h2>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-7 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-blue-100 via-[#2563EB]/40 to-blue-100"
            />
            {JOURNEY_STEPS.map((st, idx) => (
              <motion.div
                key={st.step}
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.24, delay: idx * 0.06 }}
                className="relative z-10 flex flex-col items-center text-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2563EB] text-sm font-extrabold text-white shadow-sm ring-4 ring-white mb-3">
                  {st.step}
                </span>
                <h3 className="text-sm font-bold text-[#0F172A] mb-1.5">
                  {st.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#64748B]">{st.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10 — WHY CHOOSE KANHAIYA PROPERTY */}
      <section className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl border border-[#E2E8F0] bg-[#EFF6FF] p-6 sm:p-9">
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563EB]">
                WHY CHOOSE KANHAIYA PROPERTY
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                Built Around Your Property Needs
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {CORPORATE_PILLARS.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-xs"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB] shrink-0">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-[#0F172A]">
                      {title}
                    </h3>
                    <p className="mt-0.5 text-[11px] sm:text-xs leading-snug text-[#64748B]">
                      {desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
              <img
                src="https://res.cloudinary.com/xk4jdoao/image/upload/v1797018936/kanhaiya-landing/consultation-advisor.webp"
                alt="Property consultation meeting reviewing floor plans and documents"
                loading="lazy"
                className="aspect-video w-full object-cover"
              />
              <div className="p-4 flex items-center justify-between gap-2 bg-white">
                <div>
                  <div className="text-xs font-extrabold text-[#0F172A]">
                    From Land to Landmark.
                  </div>
                  <div className="text-[11px] text-[#64748B]">
                    One Platform. Complete Property Solutions.
                  </div>
                </div>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E40AF]"
                >
                  <span>Connect</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

const TOOL_CHECKLIST_ITEMS = [
  "Seller's Original Sale Deed (Kewala) & 30-Year Chain Deeds",
  "Khatiyan Extract matching Khata & Khesra Numbers",
  "Active Online Jamabandi Panji with remaining Rakba balance",
  "Up-to-date Bhu-Lagan (Land Revenue) Receipt",
  "Non-Encumbrance Certificate (EC) / Bank NOC if previously mortgaged",
  "Bhu-Naksha verifying road frontage and parcel boundaries",
  "Buyer, Seller & 2 Witnesses' Aadhaar and PAN Cards",
];

type InlineToolTab = "emi" | "construction" | "checklist";

export function SmartToolsSection() {
  const [activeTool, setActiveTool] = useState<InlineToolTab>("emi");

  const [loanAmount, setLoanAmount] = useState("2500000");
  const [annualRate, setAnnualRate] = useState("8.75");
  const [tenureYears, setTenureYears] = useState("20");

  const [buildArea, setBuildArea] = useState("1200");
  const [ratePerSqFt, setRatePerSqFt] = useState("1650");

  const [checkedItems, setCheckedItems] = useState<string[]>([
    TOOL_CHECKLIST_ITEMS[0],
  ]);

  const emiResult = useMemo(() => {
    const P = Number(loanAmount);
    const rYear = Number(annualRate);
    const years = Number(tenureYears);
    if (
      !Number.isFinite(P) ||
      P <= 0 ||
      !Number.isFinite(rYear) ||
      rYear <= 0 ||
      !Number.isFinite(years) ||
      years <= 0
    ) {
      return null;
    }
    const r = rYear / 12 / 100;
    const n = years * 12;
    const pow = Math.pow(1 + r, n);
    const emi = (P * r * pow) / (pow - 1);
    const totalPayment = emi * n;
    const totalInterest = totalPayment - P;
    return {
      emi: Math.round(emi),
      totalPayment: Math.round(totalPayment),
      totalInterest: Math.round(totalInterest),
      principal: Math.round(P),
    };
  }, [loanAmount, annualRate, tenureYears]);

  const constructionEstimate = useMemo(() => {
    const area = Number(buildArea);
    const rate = Number(ratePerSqFt);
    if (!Number.isFinite(area) || area <= 0 || !Number.isFinite(rate) || rate <= 0) {
      return null;
    }
    const base = area * rate;
    const contingency = base * 0.1;
    return {
      base: Math.round(base),
      contingency: Math.round(contingency),
      total: Math.round(base + contingency),
    };
  }, [buildArea, ratePerSqFt]);

  const toolsGrid = [
    {
      title: "Property Rate Calculator",
      desc: "Estimate district valuation cleanly",
      icon: Calculator,
      to: "/rate-calculator",
    },
    {
      title: "Stamp Duty Calculator",
      desc: "Check statutory registration estimate",
      icon: Percent,
      to: "/e-services/stamp-duty",
    },
    {
      title: "Land Area Converter",
      desc: "Sq.Ft., Decimal, Acre & local Katha",
      icon: Ruler,
      href: "#land-area-converter",
    },
    {
      title: "Construction Cost Estimator",
      desc: "Preliminary built-up planning worksheet",
      icon: Hammer,
      onClick: () => setActiveTool("construction"),
    },
    {
      title: "Home Loan EMI Calculator",
      desc: "Monthly EMI & interest breakdown",
      icon: Landmark,
      onClick: () => setActiveTool("emi"),
    },
    {
      title: "Property Document Checklist",
      desc: "Interactive registry verification list",
      icon: ClipboardCheck,
      onClick: () => setActiveTool("checklist"),
    },
    {
      title: "Land Record Search",
      desc: "Direct portal links & Khata lookup",
      icon: FileSearch,
      to: "/land-records",
    },
    {
      title: "MVR / Circle Rate Lookup",
      desc: "Read how official Bihar MVR works",
      icon: Compass,
      to: "/blog/circle-rate-mvr-calculation-bihar",
    },
  ];

  return (
    <section
      id="smart-tools"
      className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16 scroll-mt-20 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563EB]">
            SMART PROPERTY TOOLS
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Make Informed Property Decisions
          </h2>
          <p className="text-sm text-[#64748B]">
            Interactive planning calculators and verified portal links. (Estimates differ
            from official government challans; verify live rates on e-Nibandhan.)
          </p>
        </div>
        <span className="text-[11px] font-medium text-[#64748B]">
          Last Verified Framework: December 2026
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        {toolsGrid.map((t) => {
          const Icon = t.icon;
          const body = (
            <div className="h-full rounded-2xl border border-[#E2E8F0] bg-white p-4 hover:border-[#2563EB] hover:shadow-sm transition-all flex flex-col justify-between gap-2 text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-[#0F172A]">
                  {t.title}
                </h3>
                <p className="text-[11px] text-[#64748B] mt-0.5">{t.desc}</p>
              </div>
            </div>
          );

          if (t.to) {
            return (
              <Link key={t.title} to={t.to} className="block">
                {body}
              </Link>
            );
          }
          if (t.href) {
            return (
              <a key={t.title} href={t.href} className="block">
                {body}
              </a>
            );
          }
          return (
            <button
              key={t.title}
              type="button"
              onClick={t.onClick}
              className="block w-full cursor-pointer"
            >
              {body}
            </button>
          );
        })}
      </div>

      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-3">
          {[
            { id: "emi", label: "Home Loan EMI Calculator" },
            { id: "construction", label: "Construction Cost Estimator" },
            { id: "checklist", label: "Property Document Checklist" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTool(tab.id as InlineToolTab)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                activeTool === tab.id
                  ? "bg-[#2563EB] text-white"
                  : "bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTool === "emi" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Loan Amount (₹)
                </label>
                <input
                  type="number"
                  min={50000}
                  step={50000}
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm font-semibold focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Interest Rate (% p.a.)
                </label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  step={0.1}
                  value={annualRate}
                  onChange={(e) => setAnnualRate(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm font-semibold focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Tenure (Years)
                </label>
                <input
                  type="number"
                  min={1}
                  max={35}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm font-semibold focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {emiResult ? (
              <div className="lg:col-span-5 grid grid-cols-3 gap-3 rounded-2xl bg-[#EFF6FF] p-4 border border-blue-100">
                <div>
                  <div className="text-[11px] font-medium text-[#64748B]">Monthly EMI</div>
                  <div className="text-base sm:text-lg font-extrabold text-[#1E40AF]">
                    ₹{emiResult.emi.toLocaleString("en-IN")}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-medium text-[#64748B]">Total Interest</div>
                  <div className="text-sm sm:text-base font-bold text-[#0F172A]">
                    ₹{emiResult.totalInterest.toLocaleString("en-IN")}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-medium text-[#64748B]">Total Outlay</div>
                  <div className="text-sm sm:text-base font-bold text-[#0F172A]">
                    ₹{emiResult.totalPayment.toLocaleString("en-IN")}
                  </div>
                </div>
              </div>
            ) : (
              <div className="lg:col-span-5 text-xs text-red-600 font-semibold">
                Enter positive loan values to compute EMI.
              </div>
            )}
          </div>
        )}

        {activeTool === "construction" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Proposed Built-Up Area (Sq. Ft.)
                </label>
                <input
                  type="number"
                  min={100}
                  value={buildArea}
                  onChange={(e) => setBuildArea(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm font-semibold focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Assumed Rate per Sq. Ft. (₹ — Local Quote Benchmark)
                </label>
                <input
                  type="number"
                  min={500}
                  value={ratePerSqFt}
                  onChange={(e) => setRatePerSqFt(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm font-semibold focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            {constructionEstimate && (
              <div className="lg:col-span-6 grid grid-cols-3 gap-3 rounded-2xl bg-[#EFF6FF] p-4 border border-blue-100">
                <div>
                  <div className="text-[11px] text-[#64748B]">Base Structure+Finish</div>
                  <div className="text-sm sm:text-base font-bold text-[#0F172A]">
                    ₹{constructionEstimate.base.toLocaleString("en-IN")}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#64748B]">10% Contingency</div>
                  <div className="text-sm sm:text-base font-bold text-[#0F172A]">
                    ₹{constructionEstimate.contingency.toLocaleString("en-IN")}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#64748B]">Planning Estimate</div>
                  <div className="text-base sm:text-lg font-extrabold text-[#1E40AF]">
                    ₹{constructionEstimate.total.toLocaleString("en-IN")}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTool === "checklist" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {TOOL_CHECKLIST_ITEMS.map((item) => {
              const checked = checkedItems.includes(item);
              return (
                <label
                  key={item}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-xs font-medium cursor-pointer transition-colors ${
                    checked
                      ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setCheckedItems((prev) =>
                        prev.includes(item)
                          ? prev.filter((x) => x !== item)
                          : [...prev, item],
                      )
                    }
                    className="accent-emerald-600 h-4 w-4 shrink-0"
                  />
                  <span>{item}</span>
                  {checked && (
                    <CheckSquare className="h-3.5 w-3.5 text-emerald-600 ml-auto shrink-0" />
                  )}
                </label>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

