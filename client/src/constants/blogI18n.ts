import { useCallback, useEffect, useState } from "react";

export type BlogLang = "en" | "hi";

const STORAGE_KEY = "kanhaiya_blog_lang";

export interface BlogCategoryMeta {
  value: string;
  labelEn: string;
  labelHi: string;
  iconName:
    | "all"
    | "registration"
    | "records"
    | "mutation"
    | "realestate"
    | "construction"
    | "architecture"
    | "laws"
    | "finance"
    | "investment"
    | "eservices"
    | "tips";
}

export const BLOG_CATEGORIES: BlogCategoryMeta[] = [
  { value: "All", labelEn: "All Articles", labelHi: "सभी लेख", iconName: "all" },
  { value: "Registration", labelEn: "Registration", labelHi: "निबंधन / रजिस्ट्री", iconName: "registration" },
  { value: "Land Records", labelEn: "Land Records", labelHi: "भूमि अभिलेख", iconName: "records" },
  { value: "Mutation", labelEn: "Mutation", labelHi: "दाखिल-खारिज", iconName: "mutation" },
  { value: "Real Estate", labelEn: "Real Estate", labelHi: "रियल एस्टेट", iconName: "realestate" },
  { value: "Construction", labelEn: "Construction", labelHi: "मकान निर्माण", iconName: "construction" },
  { value: "Architecture", labelEn: "Architecture", labelHi: "नक्शा व डिजाइन", iconName: "architecture" },
  { value: "Property Laws", labelEn: "Property Laws", labelHi: "संपत्ति कानून", iconName: "laws" },
  { value: "Finance", labelEn: "Finance", labelHi: "होम लोन व वित्त", iconName: "finance" },
  { value: "Investment", labelEn: "Investment", labelHi: "निवेश", iconName: "investment" },
  { value: "E-Services", labelEn: "E-Services", labelHi: "ई-सेवाएं", iconName: "eservices" },
  { value: "Tips & Guides", labelEn: "Tips & Guides", labelHi: "टिप्स व गाइड", iconName: "tips" },
];

export const VIDEO_CATEGORIES = [
  "All",
  "Registry & Stamp Duty",
  "Dakhil-Kharij (Mutation)",
  "Jamabandi Panji",
  "Land Buying Guide",
  "Land Measurement",
  "Property Documentation",
  "House Construction",
  "Bihar Bhumi Services",
  "Circle Rate and MVR",
  "Property Legal Awareness",
];

export function translateCategory(category: string | null | undefined, lang: BlogLang): string {
  if (!category) return lang === "hi" ? "सामान्य" : "General";
  const found = BLOG_CATEGORIES.find(
    (c) => c.value.toLowerCase() === category.toLowerCase(),
  );
  if (!found) return category;
  return lang === "hi" ? found.labelHi : found.labelEn;
}

export const BLOG_COPY = {
  en: {
    breadcrumbHome: "Home",
    breadcrumbBlog: "Blog",
    breadcrumbCenter: "Knowledge Centre",
    languageLabel: "Language",
    heroBadge: "Knowledge Centre",
    heroHeading: "Your Complete Guide to Property in Bihar",
    heroDescription:
      "Explore professional insights on land records, property registration, real estate, construction, legal documentation and property investment across Bihar.",
    searchPlaceholder: "Search articles, topics, Khata, Mutation, MVR, construction...",
    searchButton: "Search",
    popularLabel: "Popular:",
    popularTags: [
      { label: "Dakhil-Kharij", query: "Mutation" },
      { label: "Stamp Duty", query: "Stamp Duty" },
      { label: "Circle Rate / MVR", query: "MVR" },
      { label: "Land Purchase", query: "Buying Land" },
      { label: "Home Loan", query: "Home Loan" },
    ],
    exploreBtn: "Explore Articles",
    consultBtn: "Property Assistance",
    statDistrictsValue: "38",
    statDistrictsLabel: "Districts of Bihar",
    statArticlesLabel: "Published Articles",
    statLangValue: "EN & HI",
    statLangLabel: "Bilingual Guides",
    statFocusValue: "Verified",
    statFocusLabel: "Property Resources",
    featuredHeading: "Featured Articles",
    featuredSub: "Essential step-by-step property guides curated for Bihar citizens",
    readFullArticle: "Read Full Article",
    autoplayOn: "Autoplay On",
    autoplayPaused: "Paused",
    latestHeading: "Latest Articles",
    sortLatest: "Latest Order",
    sortPopular: "Most Popular",
    filterClear: "Clear all filters",
    showingCount: (shown: number, total: number) => `Showing ${shown} of ${total} articles`,
    loadMore: "Load More Articles",
    noArticlesTitle: "No matching articles found",
    noArticlesDesc: "Try clearing a filter or searching with another property keyword.",
    errorTitle: "Could not load Knowledge Centre articles",
    retryBtn: "Retry",
    readMore: "Read More",
    minRead: "min read",
    viewsLabel: "views",
    saveLabel: "Save",
    savedLabel: "Saved",
    likeLabel: "Helpful",
    sidebarTrending: "Trending Articles",
    sidebarViewAll: "View Popular",
    sidebarAssistTitle: "Need Property Assistance?",
    sidebarAssistDesc:
      "Get organized help with property documentation, registry preparation, land record lookups, or property consultation across Bihar.",
    sidebarAssistCta: "Request Consultation",
    sidebarDistrictTitle: "Browse by District",
    sidebarDistrictPlaceholder: "Search all 38 districts...",
    sidebarDistrictAll: "All Districts (Statewide)",
    sidebarTopicsTitle: "Popular Topics",
    sidebarNewsletterTitle: "Stay Updated on Bihar Property Guides",
    sidebarNewsletterDesc:
      "Receive curated updates on new bilingual guides, land documentation checklists, and e-services walk-throughs.",
    sidebarNewsletterEmail: "Enter your email address",
    sidebarNewsletterBtn: "Subscribe",
    sidebarNewsletterSuccess: "Subscribed! We have saved your preference.",
    sidebarNewsletterAlready: "You are already subscribed with this email.",
    videoSectionHeading: "Property Video Knowledge Centre",
    videoSectionDesc:
      "Understand Bihar property services, registration, land records and construction through useful step-by-step video guides.",
    videoWatchBtn: "Watch on YouTube",
    videoCreatorPrefix: "Creator:",
    videoPlayPrompt: "Click to load privacy-enhanced YouTube player",
    videoPlaylistTitle: "Video Guides Playlist",
    districtSectionHeading: "Explore Property Knowledge Across Bihar",
    districtSectionDesc:
      "Select any of the 38 districts of Bihar to view tagged resources or comprehensive statewide Bihar property guides.",
    districtStatewideNotice:
      "Showing verified statewide Bihar property, registration, and land record guides applicable to this district alongside district-tagged articles.",
    ctaBottomHeading: "From Land to Landmark — Let's Discuss Your Property Needs.",
    ctaBottomSub:
      "Independent property documentation assistance, registration readiness support, and real estate guidance for Bihar buyers, sellers, and families.",
    ctaEnquiryBtn: "Submit Property Enquiry",
    ctaContactBtn: "Contact Us",
    ctaDisclaimer:
      "KANHAIYA PROPERTY is an independent private property information and assistance platform and is not affiliated with any government department.",
    detailToc: "Table of Contents",
    detailFaqTitle: "Frequently Asked Questions",
    detailShareTitle: "Share This Guide",
    detailCopyLink: "Copy Link",
    detailCopied: "Link Copied!",
    detailWhatsapp: "Share on WhatsApp",
    detailPrev: "Previous Guide",
    detailNext: "Next Guide",
    detailRelated: "Related Articles",
    detailAuthorRole: "KANHAIYA Editorial & Research Desk",
    detailPublished: "Published",
    detailReviewed: "Last Reviewed",
    detailBackToAll: "Back to Knowledge Centre",
    detailCtaTitle: "Need clarity on documentation or registration steps for this topic?",
    detailCtaBtn: "Speak With Property Desk",
  },
  hi: {
    breadcrumbHome: "होम",
    breadcrumbBlog: "ब्लॉग",
    breadcrumbCenter: "ज्ञान केंद्र",
    languageLabel: "भाषा",
    heroBadge: "ज्ञान केंद्र",
    heroHeading: "बिहार में जमीन, मकान और संपत्ति की संपूर्ण जानकारी",
    heroDescription:
      "बिहार में जमीन, संपत्ति निबंधन, मकान निर्माण, भूमि अभिलेख, कानूनी दस्तावेज और रियल एस्टेट निवेश से जुड़ी उपयोगी जानकारी प्राप्त करें।",
    searchPlaceholder: "लेख, खाता, दाखिल-खारिज, MVR या मकान निर्माण खोजें...",
    searchButton: "खोजें",
    popularLabel: "लोकप्रिय खोज:",
    popularTags: [
      { label: "दाखिल-खारिज", query: "Mutation" },
      { label: "स्टांप ड्यूटी", query: "Stamp Duty" },
      { label: "सर्किल रेट / MVR", query: "MVR" },
      { label: "जमीन खरीद गाइड", query: "Buying Land" },
      { label: "होम लोन", query: "Home Loan" },
    ],
    exploreBtn: "सभी लेख पढ़ें",
    consultBtn: "संपत्ति सहायता लें",
    statDistrictsValue: "38",
    statDistrictsLabel: "बिहार के जिले",
    statArticlesLabel: "प्रकाशित लेख",
    statLangValue: "हिन्दी व EN",
    statLangLabel: "द्विभाषी गाइड",
    statFocusValue: "सत्यापित",
    statFocusLabel: "संपत्ति संसाधन",
    featuredHeading: "प्रमुख विशेष लेख",
    featuredSub: "बिहार के नागरिकों के लिए तैयार प्रमुख चरणबद्ध संपत्ति मार्गदर्शिकाएं",
    readFullArticle: "पूरा लेख पढ़ें",
    autoplayOn: "स्लाइड चालू",
    autoplayPaused: "रुका हुआ",
    latestHeading: "नवीनतम संपत्ति लेख",
    sortLatest: "नवीनतम क्रम",
    sortPopular: "सबसे लोकप्रिय",
    filterClear: "फ़िल्टर हटाएं",
    showingCount: (shown: number, total: number) => `कुल ${total} में से ${shown} लेख दिख रहे हैं`,
    loadMore: "और लेख देखें",
    noArticlesTitle: "कोई संबंधित लेख नहीं मिला",
    noArticlesDesc: "कृपया फ़िल्टर बदलें या किसी दूसरे शब्द से खोजें।",
    errorTitle: "ज्ञान केंद्र के लेख लोड नहीं हो सके",
    retryBtn: "पुनः प्रयास करें",
    readMore: "आगे पढ़ें",
    minRead: "मिनट पठन",
    viewsLabel: "बार पढ़ा गया",
    saveLabel: "सेव करें",
    savedLabel: "सेव किया गया",
    likeLabel: "उपयोगी",
    sidebarTrending: "चर्चित व लोकप्रिय लेख",
    sidebarViewAll: "लोकप्रिय देखें",
    sidebarAssistTitle: "क्या संपत्ति संबंधी सहायता चाहिए?",
    sidebarAssistDesc:
      "बिहार में जमीन के दस्तावेज, रजिस्ट्री तैयारी, भूमि अभिलेख जांच या प्रॉपर्टी सलाह के लिए मार्गदर्शन प्राप्त करें।",
    sidebarAssistCta: "परामर्श अनुरोध करें",
    sidebarDistrictTitle: "जिला अनुसार खोजें",
    sidebarDistrictPlaceholder: "सभी 38 जिलों में खोजें...",
    sidebarDistrictAll: "सभी जिले (संपूर्ण बिहार)",
    sidebarTopicsTitle: "प्रमुख विषय",
    sidebarNewsletterTitle: "बिहार प्रॉपर्टी गाइड अपडेट पाएं",
    sidebarNewsletterDesc:
      "नए द्विभाषी लेखों, दस्तावेज चेकलिस्ट और ऑनलाइन सेवाओं की जानकारी ईमेल पर प्राप्त करें।",
    sidebarNewsletterEmail: "अपना ईमेल पता लिखें",
    sidebarNewsletterBtn: "सब्सक्राइब करें",
    sidebarNewsletterSuccess: "सब्सक्रिप्शन सफल रहा! आपकी पसंद सुरक्षित कर ली गई है।",
    sidebarNewsletterAlready: "यह ईमेल पहले से ही सब्सक्राइब है।",
    videoSectionHeading: "संपत्ति संबंधी वीडियो ज्ञान केंद्र",
    videoSectionDesc:
      "बिहार में जमीन, रजिस्ट्री, दाखिल-खारिज और मकान निर्माण से जुड़ी जानकारी आसान वीडियो के माध्यम से समझें।",
    videoWatchBtn: "YouTube पर देखें",
    videoCreatorPrefix: "निर्माता:",
    videoPlayPrompt: "वीडियो चलाने के लिए क्लिक करें",
    videoPlaylistTitle: "वीडियो गाइड प्लेलिस्ट",
    districtSectionHeading: "बिहार के सभी जिलों की संपत्ति संबंधी जानकारी",
    districtSectionDesc:
      "संबंधित लेख और संपूर्ण बिहार के लिए उपयोगी संपत्ति मार्गदर्शिकाएं देखने के लिए अपने जिले का चयन करें।",
    districtStatewideNotice:
      "इस जिले से जुड़े लेखों के साथ-साथ संपूर्ण बिहार में लागू सत्यापित भूमि अभिलेख, रजिस्ट्री और संपत्ति गाइड दिखाए जा रहे हैं।",
    ctaBottomHeading: "जमीन से सपनों के मकान तक — अपनी संपत्ति संबंधी जरूरतों पर हमसे बात करें।",
    ctaBottomSub:
      "बिहार के खरीदारों, विक्रेताओं और परिवारों के लिए निजी दस्तावेज सहायता, रजिस्ट्री तैयारी और संपत्ति मार्गदर्शन।",
    ctaEnquiryBtn: "संपत्ति पूछताछ भेजें",
    ctaContactBtn: "संपर्क करें",
    ctaDisclaimer:
      "कन्हैया प्रॉपर्टी एक स्वतंत्र निजी संपत्ति सूचना और सहायता मंच है और किसी भी सरकारी विभाग से संबद्ध नहीं है।",
    detailToc: "विषय-सूची",
    detailFaqTitle: "अक्सर पूछे जाने वाले प्रश्न (FAQs)",
    detailShareTitle: "इस गाइड को साझा करें",
    detailCopyLink: "लिंक कॉपी करें",
    detailCopied: "लिंक कॉपी हुआ!",
    detailWhatsapp: "WhatsApp पर भेजें",
    detailPrev: "पिछला लेख",
    detailNext: "अगला लेख",
    detailRelated: "संबंधित लेख",
    detailAuthorRole: "कन्हैया संपादकीय एवं शोध डेस्क",
    detailPublished: "प्रकाशित",
    detailReviewed: "अंतिम समीक्षा",
    detailBackToAll: "ज्ञान केंद्र पर वापस जाएं",
    detailCtaTitle: "क्या इस विषय पर दस्तावेज या रजिस्ट्री तैयारी में सहायता चाहिए?",
    detailCtaBtn: "प्रॉपर्टी डेस्क से बात करें",
  },
} as const;

export function useBlogLanguage() {
  const [lang, setLangState] = useState<BlogLang>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "hi" || saved === "en") return saved;
    } catch {
      // ignore storage errors
    }
    return "en";
  });

  const setLang = useCallback((next: BlogLang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-blog-lang", lang);
  }, [lang]);

  return { lang, setLang, copy: BLOG_COPY[lang] };
}

