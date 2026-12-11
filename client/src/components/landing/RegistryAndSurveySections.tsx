import { useMemo, useState } from "react";
import { ArrowRight, Calculator, CheckCircle2, Ruler, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

const DOCUMENTATION_CHECKLIST = [
  "Sale deed documentation",
  "Agreement preparation",
  "Gift deed",
  "Partition deed",
  "Lease documentation",
  "Document checklist preparation",
  "Stamp duty estimation",
  "Registry appointment guidance",
  "Registration process assistance",
];

interface RegistryMunshiProps {
  onRequestDocsAssistance: (serviceName: string) => void;
}

export function RegistryMunshiSection({
  onRequestDocsAssistance,
}: RegistryMunshiProps) {
  return (
    <section
      id="registry-munshi"
      className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 scroll-mt-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-10 shadow-xs">
        {/* Left: Photorealistic Office Documentation Image */}
        <div className="lg:col-span-6 space-y-4">
          <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] shadow-xs">
            <img
              src="https://res.cloudinary.com/xk4jdoao/image/upload/v1797018922/kanhaiya-landing/documentation-office.webp"
              alt="Indian property documentation professional reviewing sale deed papers in an office"
              loading="lazy"
              className="aspect-video w-full object-cover"
            />
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Important Notice:</strong> KANHAIYA PROPERTY provides
              private documentation & registration readiness assistance. Official
              property registration and certificates remain strictly with competent
              Government Sub-Registrar and Revenue authorities.
            </p>
          </div>
        </div>

        {/* Right: Editorial Details & 9-Point Service Checklist */}
        <div className="lg:col-span-6 space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563EB]">
            PROPERTY DOCUMENTATION
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            From Paperwork to Property Registration
          </h2>
          <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
            Get organized assistance with property documentation, deed preparation,
            and registration-related requirements.
          </p>
          <p className="rounded-xl bg-[#EFF6FF] border border-blue-100 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#1E40AF] font-hindi">
            जमीन की रजिस्ट्री से जुड़े दस्तावेज़ों और प्रक्रियाओं में सहायता।
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {DOCUMENTATION_CHECKLIST.map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 text-xs sm:text-[13px] font-medium text-[#0F172A]"
              >
                <CheckCircle2 className="h-4 w-4 text-[#2563EB] shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-3">
            <button
              type="button"
              onClick={() =>
                onRequestDocsAssistance("Registration & Munshi Documentation")
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              <span>Request Documentation Assistance</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <Link
              to="/rate-calculator"
              className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
            >
              <Calculator className="h-4 w-4 text-[#2563EB]" />
              <span>Calculate Registration Charges</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const SURVEY_ITEMS = [
  "Land measurement",
  "Plot demarcation",
  "Boundary verification",
  "Land map assistance",
  "Khata and Khesra verification",
  "Area calculation",
  "Survey appointment enquiry",
];

type AreaUnit =
  | "sqft"
  | "sqm"
  | "acre"
  | "decimal"
  | "hectare"
  | "katha"
  | "bigha";

const KATHA_REGIONAL_PRESETS = [
  { label: "Standard Bihar (1361.25 sq.ft/Katha)", value: 1361.25 },
  { label: "Saran / Chhapra Belt (~1742.4 sq.ft/Katha)", value: 1742.4 },
  { label: "Darbhanga / Mithila (~1901 sq.ft/Katha)", value: 1901 },
  { label: "Gaya / Magadh Belt (~1361.25 sq.ft/Katha)", value: 1361.25 },
  { label: "Patna 5.5 Hath Laggi (~1361.25 sq.ft)", value: 1361.25 },
  { label: "Custom Regional Value", value: 0 },
];

export function SurveyAminSection({
  onRequestSurvey,
}: {
  onRequestSurvey: (serviceName: string) => void;
}) {
  const [inputValue, setInputValue] = useState("1");
  const [inputUnit, setInputUnit] = useState<AreaUnit>("decimal");
  const [presetSqFtPerKatha, setPresetSqFtPerKatha] = useState<number>(1361.25);
  const [customKathaSqFt, setCustomKathaSqFt] = useState<string>("1361.25");

  const effectiveSqFtPerKatha = useMemo(() => {
    const raw =
      presetSqFtPerKatha === 0 ? Number(customKathaSqFt) : presetSqFtPerKatha;
    return Number.isFinite(raw) && raw > 0 ? raw : 1361.25;
  }, [presetSqFtPerKatha, customKathaSqFt]);

  const effectiveSqFtPerBigha = effectiveSqFtPerKatha * 20;

  const conversions = useMemo(() => {
    const n = Number(inputValue);
    if (!Number.isFinite(n) || n < 0) return null;

    let sqFt = 0;
    switch (inputUnit) {
      case "sqft":
        sqFt = n;
        break;
      case "sqm":
        sqFt = n * 10.7639104;
        break;
      case "acre":
        sqFt = n * 43560;
        break;
      case "decimal":
        sqFt = n * 435.6;
        break;
      case "hectare":
        sqFt = n * 107639.104;
        break;
      case "katha":
        sqFt = n * effectiveSqFtPerKatha;
        break;
      case "bigha":
        sqFt = n * effectiveSqFtPerBigha;
        break;
    }

    return {
      sqft: sqFt,
      sqm: sqFt / 10.7639104,
      acre: sqFt / 43560,
      decimal: sqFt / 435.6,
      hectare: sqFt / 107639.104,
      katha: sqFt / effectiveSqFtPerKatha,
      bigha: sqFt / effectiveSqFtPerBigha,
    };
  }, [inputValue, inputUnit, effectiveSqFtPerKatha, effectiveSqFtPerBigha]);

  return (
    <section
      id="survey-amin"
      className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 scroll-mt-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Left 6 Cols: Surveyor Image & Services */}
        <div className="lg:col-span-6 rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-[#E2E8F0]">
              <img
                src="https://res.cloudinary.com/xk4jdoao/image/upload/v1797014744/kanhaiya-blog/09-land-survey-amin.webp"
                alt="Indian land surveyor measuring boundary lines on an agricultural and residential plot"
                loading="lazy"
                className="aspect-video w-full object-cover"
              />
            </div>
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563EB]">
                SURVEY & AMIN COORDINATION
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                Know Your Land. Know Your Boundaries.
              </h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                Explore partner-assisted measurement, boundary identification, and
                property record verification across Bihar.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SURVEY_ITEMS.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-xs font-medium text-[#0F172A]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRequestSurvey("Land Survey & Amin Assistance")}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3 text-sm font-bold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
          >
            <Ruler className="h-4 w-4 text-[#C9A66B]" />
            <span>Request Amin / Survey Assistance</span>
          </button>
        </div>

        {/* Right 6 Cols: Interactive Bihar Land Area Converter */}
        <div
          id="land-area-converter"
          className="lg:col-span-6 rounded-3xl border border-[#E2E8F0] bg-[#0F172A] text-white p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-5"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#C9A66B]">
                <Ruler className="h-3.5 w-3.5" />
                Interactive Land Area Converter
              </span>
            </div>

            <h3 className="text-xl font-bold">
              Instant Area Conversion (Standard + Regional Laggi)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Enter Value
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white focus:border-[#C9A66B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  From Unit
                </label>
                <select
                  value={inputUnit}
                  onChange={(e) => setInputUnit(e.target.value as AreaUnit)}
                  className="w-full rounded-xl border border-white/20 bg-[#1E293B] px-3.5 py-2.5 text-sm font-semibold text-white focus:border-[#C9A66B] focus:outline-none"
                >
                  <option value="decimal">Decimal (1/100 Acre)</option>
                  <option value="sqft">Square Feet (Sq. Ft.)</option>
                  <option value="sqm">Square Metre (Sq. m.)</option>
                  <option value="acre">Acre</option>
                  <option value="hectare">Hectare</option>
                  <option value="katha">Katha (Local Laggi)</option>
                  <option value="bigha">Bigha (20 Katha)</option>
                </select>
              </div>
            </div>

            {/* Regional Katha/Bigha Laggi Selector */}
            <div className="rounded-xl border border-white/15 bg-white/5 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[#C9A66B]">
                  Regional 1 Katha Standard (Required for Katha/Bigha)
                </label>
                <span className="text-[11px] text-slate-300">
                  1 Bigha = 20 Katha
                </span>
              </div>
              <select
                value={presetSqFtPerKatha}
                onChange={(e) => setPresetSqFtPerKatha(Number(e.target.value))}
                className="w-full rounded-lg border border-white/20 bg-[#1E293B] px-3 py-2 text-xs text-white focus:border-[#C9A66B] focus:outline-none"
              >
                {KATHA_REGIONAL_PRESETS.map((p) => (
                  <option key={p.label} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              {presetSqFtPerKatha === 0 && (
                <input
                  type="number"
                  min={100}
                  step="any"
                  value={customKathaSqFt}
                  onChange={(e) => setCustomKathaSqFt(e.target.value)}
                  placeholder="Enter exact Sq. Ft. per 1 Katha in your Anchal"
                  className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-white focus:outline-none"
                />
              )}
            </div>

            {/* Live Converted Grid */}
            {conversions && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                {[
                  { label: "Square Feet", val: conversions.sqft.toFixed(2) },
                  { label: "Square Metre", val: conversions.sqm.toFixed(2) },
                  { label: "Decimal", val: conversions.decimal.toFixed(3) },
                  { label: "Acre", val: conversions.acre.toFixed(4) },
                  { label: "Hectare", val: conversions.hectare.toFixed(4) },
                  {
                    label: `Katha (@ ${effectiveSqFtPerKatha})`,
                    val: conversions.katha.toFixed(3),
                  },
                  {
                    label: "Bigha (20 Katha)",
                    val: conversions.bigha.toFixed(4),
                  },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-xl border border-white/15 bg-white/10 px-3 py-2.5"
                  >
                    <div className="text-[10px] font-medium text-slate-300">
                      {c.label}
                    </div>
                    <div className="text-sm font-extrabold text-white mt-0.5">
                      {c.val}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="text-[11px] leading-relaxed text-slate-300 border-t border-white/15 pt-3">
            Note: In Bihar, 1 Acre = 100 Decimals = 43,560 sq. ft. uniformly, while{" "}
            <strong>Katha and Bigha vary by local Laggi measurement</strong>.
            Always specify Decimal/Sq. Ft. inside registration deeds.
          </p>
        </div>
      </div>
    </section>
  );
}

