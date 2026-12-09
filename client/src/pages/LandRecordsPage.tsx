import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  ClipboardList,
  FileText,
  Map,
  ShieldCheck,
  FileEdit,
  MessageSquare,
  HelpCircle,
  Lock,
  FileMinus,
  AlertCircle,
  Info,
  FileSearch,
  Eye,
  Globe,
  User,
  Layers,
  MapPin,
  Bell,
  Building,
  Smartphone,
  Landmark,
  LayoutGrid,
  RefreshCw,
  FileOutput,
  BookMarked,
  Languages,
  ChevronDown,
  X,
} from "lucide-react";
import { rateCalculatorApi } from "../services/api/rateCalculatorApi";
import { landRecordsApi, type LandRecordResult } from "../services/api/landRecordsApi";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ServiceCard {
  id: string;
  label: string;
  icon: React.ElementType;
  isNew?: boolean;
  url: string;
}

// ─── Service Cards Data ───────────────────────────────────────────────────────

const SERVICE_CARDS: ServiceCard[] = [
  {
    id: "1",
    label: "स्थानांतरण हेतु आवेदन करें (राजस्व अमीन)",
    icon: FileEdit,
    isNew: true,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/",
  },
  {
    id: "2",
    label: "जन शिकायत पोर्टल",
    icon: MessageSquare,
    isNew: false,
    url: "https://biharbhumiplus.bihar.gov.in/pg",
  },
  {
    id: "3",
    label: "सहायता एवं प्रश्नोत्तर",
    icon: HelpCircle,
    isNew: false,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/FAQ_Help.aspx",
  },
  {
    id: "4",
    label: "नागरिक लॉगिन",
    icon: Lock,
    isNew: false,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx",
  },
  {
    id: "5",
    label: "ऑनलाइन दाखिल खारिज आवेदन करें",
    icon: FileText,
    isNew: false,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx",
  },
  {
    id: "6",
    label: "दाखिल खारिज त्रुटि जांच",
    icon: AlertCircle,
    isNew: false,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/trackapplication.aspx",
  },
  {
    id: "7",
    label: "दाखिल खारिज आवेदन स्थिति देखें (अंचलाधिकारी द्वारा वापस किया गया)",
    icon: FileSearch,
    isNew: false,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/MutationDefectCheckList.aspx",
  },
  {
    id: "8",
    label: "दाखिल खारिज आवेदन स्थिति देखें",
    icon: Eye,
    isNew: false,
    url: "https://emutation.bihar.gov.in/biharBhumireport/MutationStatusNew.aspx",
  },
  {
    id: "9",
    label: "आम सूचना",
    icon: Info,
    isNew: false,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/MutationReport.aspx",
  },
  {
    id: "10",
    label: "दाखिल-खारिज वाद पर आपत्ति दर्ज करें",
    icon: FileText,
    isNew: false,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx",
  },
  {
    id: "11",
    label: "कॉज लिस्ट-अंचलाधिकारी न्यायालय",
    icon: ClipboardList,
    isNew: true,
    url: "https://emutation.bihar.gov.in/biharBhumireport/View_Cause_List",
  },
  {
    id: "12",
    label: "ऑनलाइन एल०पी०सी० आवेदन करें",
    icon: FileText,
    isNew: false,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx",
  },
  {
    id: "13",
    label: "एल०पी०सी० आवेदन स्थिति देखें",
    icon: FileSearch,
    isNew: false,
    url: "https://emutation.bihar.gov.in/biharBhumireport/frm_LPC_StatusNew.aspx",
  },
  {
    id: "14",
    label: "भू-लगान",
    icon: Globe,
    isNew: false,
    url: "https://www.bhulagan.bihar.gov.in/",
  },
  {
    id: "15",
    label: "जमाबंदी पंजी देखें",
    icon: BookOpen,
    isNew: false,
    url: "https://emutation.bihar.gov.in/biharBhumireport/ViewJamabandi.aspx",
  },
  {
    id: "16",
    label: "जमाबंदी पंजी देखें ( भारत की सभी 22 भाषाओं में )",
    icon: Languages,
    isNew: false,
    url: "https://emutation.bihar.gov.in/LRCRoRGistDemo/",
  },
  {
    id: "17",
    label: "भू-मानचित्र (भू-नक्शा)",
    icon: Map,
    isNew: false,
    url: "https://bhunaksha.bihar.gov.in/",
  },
  {
    id: "18",
    label: "निबंधन के साथ दाखिल खारिज का प्रपत्र",
    icon: FileOutput,
    isNew: false,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/SuoMotuForm.pdf",
  },
  {
    id: "19",
    label: "भूमि-अभिलेख एवं परिमाप निदेशालय",
    icon: Landmark,
    isNew: false,
    url: "https://dlrs.bihar.gov.in/Default.aspx",
  },
  {
    id: "20",
    label: "बिहार भूमि न्यायाधिकरण",
    icon: Building,
    isNew: false,
    url: "https://land.bihar.gov.in/LandTribunal/Default.aspx",
  },
  {
    id: "21",
    label: "डिजिटल सेवा कनेक्ट के साथ लॉगिन करें",
    icon: User,
    isNew: false,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx",
  },
  {
    id: "22",
    label: "SMS अलर्ट सेवा प्राप्त करें",
    icon: Smartphone,
    isNew: false,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx",
  },
  {
    id: "23",
    label: "आधार / मोबाइल सीडिंग स्थिति जांचें",
    icon: ShieldCheck,
    isNew: false,
    url: "https://emutation.bihar.gov.in/biharBhumireport/Aadhar_Mobile_Seeding_Status.aspx",
  },
  {
    id: "24",
    label: "ई-मापी",
    icon: MapPin,
    isNew: false,
    url: "https://emapi.bihar.gov.in/",
  },
  {
    id: "25",
    label: "भूमि-अभिलेख",
    icon: Layers,
    isNew: false,
    url: "https://bhuabhilekh.bihar.gov.in/",
  },
  {
    id: "26",
    label: "सरकारी भूमि का दाखिल खारिज",
    icon: FileText,
    isNew: false,
    url: "https://parimarjanplus.bihar.gov.in/ejamabandi/Authority/GovLandLogin.aspx",
  },
  {
    id: "27",
    label: "राजस्व न्यायालय प्रबंधन प्रणाली",
    icon: LayoutGrid,
    isNew: false,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/RCMS/RCMSDefault.aspx",
  },
  {
    id: "28",
    label: "परिमार्जन प्लस",
    icon: RefreshCw,
    isNew: false,
    url: "https://parimarjanplus.bihar.gov.in/ParimarjanNew/userDashboard.aspx",
  },
  {
    id: "29",
    label: "परिमार्जन प्लस आवेदन स्थिति देखें",
    icon: FileSearch,
    isNew: false,
    url: "https://parimarjanplus.bihar.gov.in/ParimarjanNew/trackapplication.aspx",
  },
  {
    id: "30",
    label: "नागरिक सुविधाओं के बारे में जानकारी",
    icon: Info,
    isNew: false,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/CitizenInfo.aspx",
  },
  {
    id: "31",
    label: "परिमार्जन प्लस आवेदन स्थिति देखें (अंचलाधिकारी द्वारा वापस किया गया)",
    icon: FileSearch,
    isNew: false,
    url: "https://parimarjanplus.bihar.gov.in/ParimarjanNew/ParimarjanDefectCheckAppDetails.aspx",
  },
  {
    id: "32",
    label: "राजस्व मानचित्रों की दरवाजे तक वितरण सेवा",
    icon: BookMarked,
    isNew: false,
    url: "https://dlrs.bihar.gov.in/dms1/Default.aspx",
  },
  {
    id: "33",
    label: "कैथी दस्तावेज अनुवाद सेवा",
    icon: FileText,
    isNew: true,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx",
  },
  {
    id: "34",
    label: "राजस्व महा-अभियान आवेदन की स्थिति देखें",
    icon: Eye,
    isNew: true,
    url: "https://parimarjanplus.bihar.gov.in/ParimarjanNew/trackapplicationmah.aspx",
  },
];

// ─── Existing Tabs (kept for logic) ──────────────────────────────────────────

const TABS = [
  { key: "ROR", label: "Record of Rights", icon: ClipboardList },
  { key: "KHATA_KHASRA", label: "Khata & Khasra Details", icon: FileText },
  { key: "OWNERSHIP", label: "Land Ownership Record", icon: BookOpen },
  { key: "MAP", label: "Land Map & Plot Location", icon: Map },
  { key: "VERIFICATION", label: "Ownership Verification", icon: ShieldCheck },
] as const;

// ─── Sub-components ───────────────────────────────────────────────────────────

function GovernmentIllustration() {
  return (
    <div className="pointer-events-none absolute bottom-0 right-0 top-0 hidden w-[520px] select-none overflow-hidden lg:block">
      <svg
        viewBox="0 0 520 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        aria-hidden="true"
      >
        {/* Bihar map silhouette */}
        <ellipse cx="320" cy="110" rx="130" ry="75" fill="#1e40af" fillOpacity="0.07" />
        <ellipse cx="320" cy="110" rx="95" ry="55" fill="#1e40af" fillOpacity="0.07" />

        {/* Document lines */}
        <rect x="60" y="40" width="110" height="130" rx="6" fill="white" stroke="#bfdbfe" strokeWidth="1.5" />
        <rect x="74" y="58" width="82" height="6" rx="2" fill="#bfdbfe" />
        <rect x="74" y="72" width="60" height="4" rx="2" fill="#dbeafe" />
        <rect x="74" y="84" width="70" height="4" rx="2" fill="#dbeafe" />
        <rect x="74" y="96" width="50" height="4" rx="2" fill="#dbeafe" />
        <rect x="74" y="108" width="65" height="4" rx="2" fill="#dbeafe" />
        <rect x="74" y="120" width="45" height="4" rx="2" fill="#dbeafe" />
        <rect x="74" y="140" width="82" height="20" rx="3" fill="#1e40af" fillOpacity="0.15" />

        {/* Temple dome */}
        <rect x="230" y="80" width="60" height="80" rx="2" fill="white" stroke="#bfdbfe" strokeWidth="1.5" />
        <path d="M225 80 Q260 40 295 80Z" fill="white" stroke="#bfdbfe" strokeWidth="1.5" />
        <line x1="260" y1="40" x2="260" y2="20" stroke="#93c5fd" strokeWidth="2" />
        <circle cx="260" cy="17" r="4" fill="#1e40af" fillOpacity="0.4" />
        <rect x="245" y="120" width="30" height="40" rx="2" fill="#dbeafe" />
        {/* Pillars */}
        <rect x="237" y="80" width="8" height="80" fill="#dbeafe" />
        <rect x="252" y="80" width="8" height="80" fill="#dbeafe" />
        <rect x="267" y="80" width="8" height="80" fill="#dbeafe" />
        <rect x="282" y="80" width="8" height="80" fill="#dbeafe" />
        {/* Stairs */}
        <rect x="220" y="158" width="80" height="6" rx="1" fill="#93c5fd" />
        <rect x="215" y="163" width="90" height="5" rx="1" fill="#bfdbfe" />

        {/* Government emblem circle */}
        <circle cx="430" cy="50" r="38" fill="white" stroke="#bfdbfe" strokeWidth="1.5" />
        <circle cx="430" cy="50" r="30" fill="#eff6ff" stroke="#93c5fd" strokeWidth="1" />
        {/* Ashoka chakra simplified */}
        <circle cx="430" cy="50" r="14" fill="none" stroke="#1e40af" strokeWidth="1.5" strokeOpacity="0.5" />
        <circle cx="430" cy="50" r="4" fill="#1e40af" fillOpacity="0.4" />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <line
            key={deg}
            x1={430 + 6 * Math.cos((deg * Math.PI) / 180)}
            y1={50 + 6 * Math.sin((deg * Math.PI) / 180)}
            x2={430 + 14 * Math.cos((deg * Math.PI) / 180)}
            y2={50 + 14 * Math.sin((deg * Math.PI) / 180)}
            stroke="#1e40af"
            strokeWidth="1"
            strokeOpacity="0.5"
          />
        ))}
        {/* Bihar Sarkar text */}
        <text x="430" y="97" textAnchor="middle" fontSize="9" fill="#1e40af" fontWeight="600" fontFamily="sans-serif">
          बिहार सरकार
        </text>

        {/* Land plot grid */}
        <g transform="translate(360, 85)">
          <rect width="50" height="50" rx="3" fill="white" stroke="#bfdbfe" strokeWidth="1.2" />
          <line x1="25" y1="0" x2="25" y2="50" stroke="#bfdbfe" strokeWidth="1" />
          <line x1="0" y1="25" x2="50" y2="25" stroke="#bfdbfe" strokeWidth="1" />
          <rect x="2" y="2" width="22" height="22" rx="2" fill="#dbeafe" />
          <rect x="27" y="27" width="21" height="21" rx="2" fill="#bfdbfe" />
          <rect x="27" y="2" width="21" height="22" rx="2" fill="#eff6ff" />
        </g>
      </svg>
    </div>
  );
}

function ServiceCardItem({ card }: { card: ServiceCard }) {
  const Icon = card.icon;
  return (
    <a
      href={card.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={card.label}
      className="
        group relative flex cursor-pointer items-center gap-3
        rounded-lg border border-blue-700/40
        bg-[#0f3460] px-4 py-3.5
        text-white shadow-md
        transition-all duration-200
        hover:-translate-y-0.5 hover:border-blue-400/60
        hover:bg-[#164080] hover:shadow-lg
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f3460]
      "
    >
      {/* NEW badge */}
      {card.isNew && (
        <span
          className="absolute -right-1 -top-1 z-10 rounded-sm bg-red-500 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide text-white shadow"
          aria-label="New service"
        >
          NEW
        </span>
      )}

      {/* Icon wrapper */}
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white/10 transition-colors duration-200 group-hover:bg-white/20">
        <Icon className="h-4 w-4 text-white" aria-hidden="true" />
      </span>

      {/* Label */}
      <span className="text-[13px] font-medium leading-snug text-white/95">
        {card.label}
      </span>
    </a>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function LandRecordsPage() {
  // ── All original state & queries kept exactly as-is ──────────────────────
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]["key"]>("ROR");
  const [district, setDistrict] = useState("");
  const [tehsil, setTehsil] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LandRecordResult[] | null>(null);
  const [searching, setSearching] = useState(false);

  const { data: locationData } = useQuery({
    queryKey: ["locations"],
    queryFn: rateCalculatorApi.getLocations,
  });

  async function handleSearch() {
    if (!district) return;
    setSearching(true);
    try {
      const res = await landRecordsApi.search({
        searchType: activeTab,
        district,
        tehsil,
        khataOrPlotOrOwner: query || undefined,
      });
      setResults(res.results);
    } finally {
      setSearching(false);
    }
  }

  // ── UI ────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">
      {/* ═══════════════════════════════════════════════════
          HERO SECTION
      ═══════════════════════════════════════════════════ */}
      <section
        className="relative mx-4 mt-6 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-blue-50 px-6 py-8 shadow-sm lg:mx-6 xl:mx-8"
        aria-label="Land Records Services Hero"
      >
        <GovernmentIllustration />

        <div className="relative z-10 max-w-xl">
          <h1 className="mb-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Land Records Services
          </h1>
          <p className="mb-4 text-sm text-gray-600">
            Access all land related services and records for Bihar
          </p>

          {/* State selector row */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm">
              <span className="text-xs text-gray-500">Current State:</span>
              <span className="font-semibold text-blue-700">Bihar</span>
            </div>

            <div className="relative">
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-600 shadow-sm transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-label="Change State"
              >
                <X className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
                Change State
                <ChevronDown className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
              </button>
            </div>

            <p className="text-xs text-gray-400 italic">
              Services for other states will be available soon.
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          SERVICE CARDS GRID
      ═══════════════════════════════════════════════════ */}
      <section
        className="px-4 py-6 lg:px-6 xl:px-8"
        aria-label="Land Record Services"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICE_CARDS.map((card) => (
            <ServiceCardItem key={card.id} card={card} />
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          NOTE SECTION
      ═══════════════════════════════════════════════════ */}
      <div className="px-4 pb-8 lg:px-6 xl:px-8">
        <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 px-5 py-4">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" aria-hidden="true" />
          <p className="text-sm text-blue-700">
            <strong className="font-semibold">Note:</strong> These services are currently available for Bihar state only.
            Services for other states will be available soon.
          </p>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════
          EXISTING SEARCH FUNCTIONALITY
          Hidden from main view but all logic preserved
      ═══════════════════════════════════════════════════ */}
      <div className="sr-only" aria-hidden="true">
        {/* Tab buttons — logic preserved */}
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => {
              setActiveTab(key);
              setResults(null);
            }}
            className={activeTab === key ? "active" : ""}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}

        {/* Search form — all handlers preserved */}
        {locationData && (
          <>
            <CascadingSelectDistrictOnly
              locations={locationData.locations}
              district={district}
              tehsil={tehsil}
              onDistrictChange={(d) => {
                setDistrict(d);
                setTehsil("");
              }}
              onTehsilChange={setTehsil}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter search term..."
            />
            <button
              onClick={handleSearch}
              disabled={!district || searching}
            >
              {searching ? "Searching…" : "Search Records"}
            </button>
          </>
        )}

        {/* Results — logic preserved */}
        {results &&
          results.map((r, i) => (
            <div key={i}>
              <span>{r.ownerName}</span>
              <span>Khata: {r.khataNumber}</span>
              <span>Khasra: {r.khasraNumber}</span>
              <span>Village: {r.village}</span>
              <span>District: {r.district}</span>
              <span>Area: {r.areaSqFt} sq.ft</span>
            </div>
          ))}
      </div>
    </div>
  );
}

// ─── CascadingSelectDistrictOnly — kept exactly as original ──────────────────

function CascadingSelectDistrictOnly({
  locations,
  district,
  tehsil,
  onDistrictChange,
  onTehsilChange,
}: {
  locations: Record<string, Record<string, string[]>>;
  district: string;
  tehsil: string;
  onDistrictChange: (v: string) => void;
  onTehsilChange: (v: string) => void;
}) {
  const districts = Object.keys(locations);
  const tehsils = district ? Object.keys(locations[district] ?? {}) : [];
  return (
    <>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
          District
        </label>
        <select
          value={district}
          onChange={(e) => onDistrictChange(e.target.value)}
          className="w-full rounded-lg border border-border-200 px-3 py-2.5 text-sm focus-visible:border-primary-600"
        >
          <option value="">Select District</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
          Tehsil (optional)
        </label>
        <select
          value={tehsil}
          onChange={(e) => onTehsilChange(e.target.value)}
          disabled={!district}
          className="w-full rounded-lg border border-border-200 px-3 py-2.5 text-sm focus-visible:border-primary-600 disabled:bg-surface-50"
        >
          <option value="">Select Tehsil</option>
          {tehsils.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}