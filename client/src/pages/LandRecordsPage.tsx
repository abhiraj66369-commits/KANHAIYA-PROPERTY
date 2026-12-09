import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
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
  AlertCircle,
  Info,
  FileSearch,
  Eye,
  Globe,
  User,
  Layers,
  MapPin,
  Building,
  Smartphone,
  Landmark,
  LayoutGrid,
  RefreshCw,
  FileOutput,
  BookMarked,
  Languages,
  ExternalLink,
  Search,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { rateCalculatorApi } from "../services/api/rateCalculatorApi";
import { landRecordsApi, type LandRecordResult } from "../services/api/landRecordsApi";
import { BRANDING } from "../constants/branding";

type ServiceCategory = "ALL" | "MUTATION" | "JAMABANDI" | "LPC_TAX" | "PARIMARJAN" | "COURTS";

interface ServiceCard {
  id: string;
  label: string;
  subtitle: string;
  category: Exclude<ServiceCategory, "ALL">;
  keywords: string;
  icon: React.ElementType;
  isNew?: boolean;
  url: string;
}

const SERVICE_CARDS: ServiceCard[] = [
  {
    id: "1",
    label: "स्थानांतरण हेतु आवेदन करें (राजस्व अमीन)",
    subtitle: "Revenue Amin Transfer Portal",
    category: "COURTS",
    keywords: "amin transfer revenue",
    icon: FileEdit,
    isNew: true,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/",
  },
  {
    id: "2",
    label: "जन शिकायत पोर्टल",
    subtitle: "Public Grievance Portal",
    category: "COURTS",
    keywords: "complaint grievance shikayat",
    icon: MessageSquare,
    url: "https://biharbhumiplus.bihar.gov.in/pg",
  },
  {
    id: "3",
    label: "सहायता एवं प्रश्नोत्तर",
    subtitle: "Bihar Bhumi FAQ & Help",
    category: "COURTS",
    keywords: "help faq support",
    icon: HelpCircle,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/FAQ_Help.aspx",
  },
  {
    id: "4",
    label: "नागरिक लॉगिन",
    subtitle: "Citizen Portal Login",
    category: "COURTS",
    keywords: "citizen login nagrik",
    icon: Lock,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx",
  },
  {
    id: "5",
    label: "ऑनलाइन दाखिल खारिज आवेदन करें",
    subtitle: "Apply Online Mutation",
    category: "MUTATION",
    keywords: "dakhil kharij mutation apply online",
    icon: FileText,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx",
  },
  {
    id: "6",
    label: "दाखिल खारिज त्रुटि जांच",
    subtitle: "Mutation Defect / Error Check",
    category: "MUTATION",
    keywords: "dakhil kharij defect error check",
    icon: AlertCircle,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/trackapplication.aspx",
  },
  {
    id: "7",
    label: "दाखिल खारिज आवेदन स्थिति देखें (अंचलाधिकारी द्वारा वापस किया गया)",
    subtitle: "Returned by Circle Officer",
    category: "MUTATION",
    keywords: "dakhil kharij returned co circle officer",
    icon: FileSearch,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/MutationDefectCheckList.aspx",
  },
  {
    id: "8",
    label: "दाखिल खारिज आवेदन स्थिति देखें",
    subtitle: "Track Mutation Status",
    category: "MUTATION",
    keywords: "mutation status track dakhil kharij",
    icon: Eye,
    url: "https://emutation.bihar.gov.in/biharBhumireport/MutationStatusNew.aspx",
  },
  {
    id: "9",
    label: "आम सूचना",
    subtitle: "Public Mutation Notices",
    category: "MUTATION",
    keywords: "aam suchna public notice report",
    icon: Info,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/MutationReport.aspx",
  },
  {
    id: "10",
    label: "दाखिल-खारिज वाद पर आपत्ति दर्ज करें",
    subtitle: "File Mutation Objection",
    category: "MUTATION",
    keywords: "objection aapatti mutation",
    icon: FileText,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx",
  },
  {
    id: "11",
    label: "कॉज लिस्ट-अंचलाधिकारी न्यायालय",
    subtitle: "CO Court Cause List",
    category: "COURTS",
    keywords: "cause list co court hearing",
    icon: ClipboardList,
    isNew: true,
    url: "https://emutation.bihar.gov.in/biharBhumireport/View_Cause_List",
  },
  {
    id: "12",
    label: "ऑनलाइन एल०पी०सी० आवेदन करें",
    subtitle: "Apply Land Possession Certificate",
    category: "LPC_TAX",
    keywords: "lpc apply online possession certificate",
    icon: FileText,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx",
  },
  {
    id: "13",
    label: "एल०पी०सी० आवेदन स्थिति देखें",
    subtitle: "Track LPC Application Status",
    category: "LPC_TAX",
    keywords: "lpc status track",
    icon: FileSearch,
    url: "https://emutation.bihar.gov.in/biharBhumireport/frm_LPC_StatusNew.aspx",
  },
  {
    id: "14",
    label: "भू-लगान",
    subtitle: "Online Land Tax Payment",
    category: "LPC_TAX",
    keywords: "bhulagan lagan tax pay receipt",
    icon: Globe,
    url: "https://www.bhulagan.bihar.gov.in/",
  },
  {
    id: "15",
    label: "जमाबंदी पंजी देखें",
    subtitle: "View Jamabandi Register-II",
    category: "JAMABANDI",
    keywords: "jamabandi panji register 2 khata khesra",
    icon: BookOpen,
    url: "https://emutation.bihar.gov.in/biharBhumireport/ViewJamabandi.aspx",
  },
  {
    id: "16",
    label: "जमाबंदी पंजी देखें ( भारत की सभी 22 भाषाओं में )",
    subtitle: "Jamabandi in 22 Languages",
    category: "JAMABANDI",
    keywords: "jamabandi 22 languages multilingual",
    icon: Languages,
    url: "https://emutation.bihar.gov.in/LRCRoRGistDemo/",
  },
  {
    id: "17",
    label: "भू-मानचित्र (भू-नक्शा)",
    subtitle: "Digital Cadastral Map (Bhu-Naksha)",
    category: "JAMABANDI",
    keywords: "bhu naksha map plot boundary",
    icon: Map,
    url: "https://bhunaksha.bihar.gov.in/",
  },
  {
    id: "18",
    label: "निबंधन के साथ दाखिल खारिज का प्रपत्र",
    subtitle: "Suo-Motu Mutation Form PDF",
    category: "MUTATION",
    keywords: "suo motu form nibandhan mutation",
    icon: FileOutput,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/SuoMotuForm.pdf",
  },
  {
    id: "19",
    label: "भूमि-अभिलेख एवं परिमाप निदेशालय",
    subtitle: "Directorate of Land Records (DLRS)",
    category: "JAMABANDI",
    keywords: "dlrs survey directorate",
    icon: Landmark,
    url: "https://dlrs.bihar.gov.in/Default.aspx",
  },
  {
    id: "20",
    label: "बिहार भूमि न्यायाधिकरण",
    subtitle: "Bihar Land Tribunal",
    category: "COURTS",
    keywords: "tribunal nyayadhikaran court",
    icon: Building,
    url: "https://land.bihar.gov.in/LandTribunal/Default.aspx",
  },
  {
    id: "21",
    label: "डिजिटल सेवा कनेक्ट के साथ लॉगिन करें",
    subtitle: "CSC Digital Seva Login",
    category: "COURTS",
    keywords: "csc digital seva login",
    icon: User,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx",
  },
  {
    id: "22",
    label: "SMS अलर्ट सेवा प्राप्त करें",
    subtitle: "Jamabandi SMS Alert Service",
    category: "JAMABANDI",
    keywords: "sms alert jamabandi mobile",
    icon: Smartphone,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx",
  },
  {
    id: "23",
    label: "आधार / मोबाइल सीडिंग स्थिति जांचें",
    subtitle: "Aadhaar & Mobile Seeding Status",
    category: "LPC_TAX",
    keywords: "aadhaar mobile seeding status",
    icon: ShieldCheck,
    url: "https://emutation.bihar.gov.in/biharBhumireport/Aadhar_Mobile_Seeding_Status.aspx",
  },
  {
    id: "24",
    label: "ई-मापी",
    subtitle: "Online Land Measurement (E-Mapi)",
    category: "JAMABANDI",
    keywords: "emapi land measurement napi amin",
    icon: MapPin,
    url: "https://emapi.bihar.gov.in/",
  },
  {
    id: "25",
    label: "भूमि-अभिलेख",
    subtitle: "Digitally Signed Land Records",
    category: "JAMABANDI",
    keywords: "bhu abhilekh digitally signed records",
    icon: Layers,
    url: "https://bhuabhilekh.bihar.gov.in/",
  },
  {
    id: "26",
    label: "सरकारी भूमि का दाखिल खारिज",
    subtitle: "Govt Land Mutation Login",
    category: "MUTATION",
    keywords: "sarkari jamin govt land mutation",
    icon: FileText,
    url: "https://parimarjanplus.bihar.gov.in/ejamabandi/Authority/GovLandLogin.aspx",
  },
  {
    id: "27",
    label: "राजस्व न्यायालय प्रबंधन प्रणाली",
    subtitle: "Revenue Court Management (RCMS)",
    category: "COURTS",
    keywords: "rcms revenue court case",
    icon: LayoutGrid,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/RCMS/RCMSDefault.aspx",
  },
  {
    id: "28",
    label: "परिमार्जन प्लस",
    subtitle: "Record Correction Portal",
    category: "PARIMARJAN",
    keywords: "parimarjan plus correction sudhar",
    icon: RefreshCw,
    url: "https://parimarjanplus.bihar.gov.in/ParimarjanNew/userDashboard.aspx",
  },
  {
    id: "29",
    label: "परिमार्जन प्लस आवेदन स्थिति देखें",
    subtitle: "Track Parimarjan Plus Status",
    category: "PARIMARJAN",
    keywords: "parimarjan status track",
    icon: FileSearch,
    url: "https://parimarjanplus.bihar.gov.in/ParimarjanNew/trackapplication.aspx",
  },
  {
    id: "30",
    label: "नागरिक सुविधाओं के बारे में जानकारी",
    subtitle: "Citizen Services Information",
    category: "COURTS",
    keywords: "citizen info suvidha",
    icon: Info,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/CitizenInfo.aspx",
  },
  {
    id: "31",
    label: "परिमार्जन प्लस आवेदन स्थिति देखें (अंचलाधिकारी द्वारा वापस किया गया)",
    subtitle: "Parimarjan Returned by CO",
    category: "PARIMARJAN",
    keywords: "parimarjan defect returned co",
    icon: FileSearch,
    url: "https://parimarjanplus.bihar.gov.in/ParimarjanNew/ParimarjanDefectCheckAppDetails.aspx",
  },
  {
    id: "32",
    label: "राजस्व मानचित्रों की दरवाजे तक वितरण सेवा",
    subtitle: "Doorstep Map Delivery (DLRS)",
    category: "JAMABANDI",
    keywords: "doorstep map delivery dlrs",
    icon: BookMarked,
    url: "https://dlrs.bihar.gov.in/dms1/Default.aspx",
  },
  {
    id: "33",
    label: "कैथी दस्तावेज अनुवाद सेवा",
    subtitle: "Kaithi Script Translation Service",
    category: "PARIMARJAN",
    keywords: "kaithi translation script",
    icon: FileText,
    isNew: true,
    url: "https://biharbhumi.bihar.gov.in/Biharbhumi/UserLogin.aspx",
  },
  {
    id: "34",
    label: "राजस्व महा-अभियान आवेदन की स्थिति देखें",
    subtitle: "Rajaswa Maha-Abhiyan Status",
    category: "PARIMARJAN",
    keywords: "maha abhiyan rajaswa status",
    icon: Eye,
    isNew: true,
    url: "https://parimarjanplus.bihar.gov.in/ParimarjanNew/trackapplicationmah.aspx",
  },
];

const CATEGORY_TABS: { key: ServiceCategory; label: string }[] = [
  { key: "ALL", label: "All Services (34)" },
  { key: "MUTATION", label: "Dakhil-Kharij (Mutation)" },
  { key: "JAMABANDI", label: "Jamabandi, Map & E-Mapi" },
  { key: "LPC_TAX", label: "LPC & Bhu-Lagan Tax" },
  { key: "PARIMARJAN", label: "Parimarjan Plus & Kaithi" },
  { key: "COURTS", label: "Courts, Login & Grievance" },
];

const BIHAR_BHUMI_VIDEOS = [
  {
    id: "kBKvY8nDIxo",
    badge: "Mutation Guide",
    title: "Bihar Dakhil-Kharij Online Kaise Kare (Step-by-Step)",
    desc: "Learn how to apply for land mutation online on the official Bihar Bhumi portal.",
  },
  {
    id: "M01OZeI6iVg",
    badge: "Jamabandi Check",
    title: "Bihar Bhumi Jamabandi Panji & Khata Khesra Kaise Dekhe",
    desc: "Quick walkthrough to view your Register-II Jamabandi, Bhag & Prishtha Sankhya.",
  },
];

const TABS = [
  { key: "ROR", label: "Record of Rights", icon: ClipboardList },
  { key: "KHATA_KHASRA", label: "Khata & Khasra Details", icon: FileText },
  { key: "OWNERSHIP", label: "Land Ownership Record", icon: BookOpen },
  { key: "MAP", label: "Land Map & Plot Location", icon: Map },
  { key: "VERIFICATION", label: "Ownership Verification", icon: ShieldCheck },
] as const;

export function LandRecordsPage() {
  const [serviceCategory, setServiceCategory] = useState<ServiceCategory>("ALL");
  const [serviceSearch, setServiceSearch] = useState("");
  const [showQuickLookup, setShowQuickLookup] = useState(false);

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

  const filteredCards = SERVICE_CARDS.filter((c) => {
    const matchesCategory = serviceCategory === "ALL" || c.category === serviceCategory;
    const q = serviceSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.label.toLowerCase().includes(q) ||
      c.subtitle.toLowerCase().includes(q) ||
      c.keywords.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50/80 pb-12">
      {/* WORLD-CLASS HERO WITH GENERATED LAND RECORDS VISUAL */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: "url('/images/bihar-land-records-hero.jpg')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-blue-950/55"
          aria-hidden="true"
        />

        <div className="container relative z-10 py-10 lg:py-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Official Bihar Bhumi Integrated Portal
              </div>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                Bihar Land Records &amp; <span className="text-amber-300">Revenue Services</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Direct 1-click access to all 34 official Bihar Bhumi portals — Jamabandi Register-II, Online Dakhil-Kharij, Bhu-Naksha, Bhu-Lagan, Parimarjan Plus, E-Mapi &amp; LPC.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="https://biharbhumi.bihar.gov.in/Biharbhumi/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-600/30 transition hover:bg-primary-500"
                >
                  Open Official Bihar Bhumi
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => setShowQuickLookup((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  {showQuickLookup ? "Hide Demo Lookup" : "Quick Sample Record Lookup"}
                </button>
              </div>
            </motion.div>

            {/* Right Visual Hero Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="hidden overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur-md lg:block"
            >
              <img
                src="/images/bihar-land-records-hero.jpg"
                alt="Bihar Digital Land Records & Cadastral Survey"
                className="h-56 w-full rounded-xl object-cover"
              />
              <div className="flex items-center justify-between px-2 pt-2.5 text-xs text-slate-200">
                <span className="flex items-center gap-2 font-semibold">
                  <img src={BRANDING.logoUrl} alt="KANHAIYA" className="h-6 w-6 rounded-md object-contain bg-white" />
                  Bihar Revenue &amp; Land Reforms Links
                </span>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  34 Live Services
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="container mt-6 space-y-8">
        {/* Optional Interactive Sample Record Lookup */}
        {showQuickLookup && (
          <motion.section
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Instant Demo Record Lookup</h2>
                <p className="text-xs text-slate-500">Preview sample Bihar ROR / Khata / Khasra records inside KANHAIYA</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TABS.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => {
                      setActiveTab(key);
                      setResults(null);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      activeTab === key
                        ? "bg-primary-600 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {locationData && (
              <div className="grid gap-4 sm:grid-cols-4">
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
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Khata / Khasra / Owner
                  </label>
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g. 101 or Rajesh"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-primary-600 focus:outline-none"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleSearch}
                    disabled={!district || searching}
                    className="w-full rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
                  >
                    {searching ? "Searching…" : "Search Demo Record"}
                  </button>
                </div>
              </div>
            )}

            {results && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.length === 0 ? (
                  <p className="col-span-full text-sm text-slate-500">No demo records found for this filter.</p>
                ) : (
                  results.map((r, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                      <p className="font-bold text-slate-900">{r.ownerName}</p>
                      <p className="text-xs text-slate-600">
                        Khata: {r.khataNumber} • Khasra: {r.khasraNumber}
                      </p>
                      <p className="text-xs text-slate-500">
                        {r.village}, {r.district} • {r.areaSqFt} sq.ft
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </motion.section>
        )}

        {/* Filter & Search Bar for All 34 Official Services */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-md">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={serviceSearch}
                onChange={(e) => setServiceSearch(e.target.value)}
                placeholder="Search services (e.g. दाखिल, जमाबंदी, jamabandi, mutation, naksha, lpc)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-primary-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setServiceCategory(tab.key)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    serviceCategory === tab.key
                      ? "bg-primary-600 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* 34 Official Service Cards Grid */}
          <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredCards.map((card, i) => (
              <ServiceCardItem key={card.id} card={card} index={i} />
            ))}
          </div>
          {filteredCards.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-500">
              No matching Bihar Bhumi service found. Try clearing your search filter.
            </p>
          )}
        </section>

        {/* Video Guides Section for Bihar Bhumi */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <PlayCircle className="h-5 w-5 text-red-600" aria-hidden="true" />
                Bihar Bhumi Step-by-Step Video Guides
              </h2>
              <p className="text-xs text-slate-500">
                Learn how to apply for Dakhil-Kharij and view Jamabandi Panji online
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {BIHAR_BHUMI_VIDEOS.map((vid) => (
              <div key={vid.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <div className="aspect-video w-full bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${vid.id}?rel=0`}
                    title={vid.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                    loading="lazy"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-primary-700">
                      {vid.badge}
                    </span>
                    <a
                      href={`https://www.youtube.com/watch?v=${vid.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      Watch on YouTube ↗
                    </a>
                  </div>
                  <h3 className="mt-2 font-bold text-slate-900">{vid.title}</h3>
                  <p className="mt-1 text-xs text-slate-600">{vid.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Official Note */}
        <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 px-5 py-4">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
          <p className="text-sm text-blue-800">
            <strong className="font-semibold">Official Integration:</strong> Clicking any card opens the exact official Government of Bihar (Bihar Bhumi / Parimarjan Plus / E-Mapi / DLRS / Bhulagan) page in a new secure tab.
          </p>
        </div>
      </div>
    </div>
  );
}

function ServiceCardItem({ card, index }: { card: ServiceCard; index: number }) {
  const Icon = card.icon;
  return (
    <motion.a
      href={card.url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.015, 0.3) }}
      whileHover={{ y: -3 }}
      aria-label={card.label}
      className="group relative flex cursor-pointer items-center gap-3 rounded-xl border border-blue-900/30 bg-gradient-to-br from-[#0f3460] to-[#163d70] px-4 py-3.5 text-white shadow-sm transition hover:border-blue-400/70 hover:shadow-md"
    >
      {card.isNew && (
        <span className="absolute -right-1 -top-1 z-10 rounded-md bg-red-500 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white shadow">
          NEW
        </span>
      )}

      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 transition group-hover:bg-white/20">
        <Icon className="h-4.5 w-4.5 text-amber-300" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold leading-snug text-white">{card.label}</p>
        <p className="mt-0.5 truncate text-[11px] text-blue-200">{card.subtitle}</p>
      </div>

      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-blue-300 opacity-70 transition group-hover:opacity-100" aria-hidden="true" />
    </motion.a>
  );
}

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
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
          District
        </label>
        <select
          value={district}
          onChange={(e) => onDistrictChange(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-primary-600 focus:outline-none"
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
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
          Tehsil (optional)
        </label>
        <select
          value={tehsil}
          onChange={(e) => onTehsilChange(e.target.value)}
          disabled={!district}
          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-primary-600 focus:outline-none disabled:bg-slate-50"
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
