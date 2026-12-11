import type {
  DistrictCoverage,
  PortalFaq,
  PortalNotice,
  ServiceOffering,
} from "../services/api/landingApi";
import { BIHAR_DISTRICTS } from "./biharDistricts";

export const FALLBACK_LANDING_SERVICES: ServiceOffering[] = [
  {
    id: "svc-1",
    slug: "land-buying-selling",
    category: "solutions",
    title: "Land Buying & Selling",
    shortDesc:
      "Structured plot evaluation, buyer-seller coordination, and transparent transaction preparation across Bihar.",
    features: [
      "Residential land",
      "Agricultural land",
      "Commercial land",
      "Plot purchase",
      "Property selling",
    ],
    ctaLabel: "Explore Land Services",
    ctaRoute: "#buy-sell-rent",
    imageUrl:
      "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014719/kanhaiya-blog/01-property-buying-bihar.webp",
    availability: "ENQUIRY_BASED",
    isFeaturedOnHome: true,
    displayOrder: 1,
    isActive: true,
  },
  {
    id: "svc-2",
    slug: "registration-documentation",
    category: "solutions",
    title: "Registration & Documentation",
    shortDesc:
      "Organized paperwork support for sale deed preparation, agreements, gift/partition/lease drafts & checklists.",
    features: [
      "Property registration assistance",
      "Sale deed preparation",
      "Agreement to sell",
      "Gift & Partition deed",
    ],
    ctaLabel: "Explore Registration Services",
    ctaRoute: "/property-registration",
    imageUrl:
      "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014748/kanhaiya-blog/11-stamp-duty-registration.webp",
    availability: "AVAILABLE",
    isFeaturedOnHome: true,
    displayOrder: 2,
    isActive: true,
  },
  {
    id: "svc-3",
    slug: "land-records-revenue",
    category: "solutions",
    title: "Land Records & Revenue",
    shortDesc:
      "Guided assistance with Dakhil-Kharij mutation workflows, Jamabandi, Khata/Khesra lookups & Parimarjan Plus.",
    features: [
      "Dakhil-Kharij",
      "Jamabandi",
      "Khata and Khesra",
      "LPC & Bhu-Lagan",
    ],
    ctaLabel: "Explore Land Records",
    ctaRoute: "/land-records",
    imageUrl:
      "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014752/kanhaiya-blog/13-khata-khesra-jamabandi.webp",
    availability: "AVAILABLE",
    isFeaturedOnHome: true,
    displayOrder: 3,
    isActive: true,
  },
  {
    id: "svc-4",
    slug: "survey-amin-services",
    category: "solutions",
    title: "Survey & Amin Services",
    shortDesc:
      "Partner-assisted coordination for plot measurement, boundary checking, demarcation & area conversion.",
    features: [
      "Land measurement",
      "Boundary verification",
      "Plot demarcation",
      "Land map assistance",
    ],
    ctaLabel: "Request Land Survey",
    ctaRoute: "#survey-amin",
    imageUrl:
      "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014744/kanhaiya-blog/09-land-survey-amin.webp",
    availability: "PARTNER_ASSISTED",
    isFeaturedOnHome: true,
    displayOrder: 4,
    isActive: true,
  },
  {
    id: "svc-5",
    slug: "house-building-construction",
    category: "solutions",
    title: "House & Building Construction",
    shortDesc:
      "Coordinated house planning, architectural design, residential/commercial construction & budget framing.",
    features: [
      "Residential construction",
      "Commercial construction",
      "House planning",
      "Construction estimation",
    ],
    ctaLabel: "Explore Construction",
    ctaRoute: "#construction-section",
    imageUrl:
      "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014732/kanhaiya-blog/03-house-construction.webp",
    availability: "ENQUIRY_BASED",
    isFeaturedOnHome: true,
    displayOrder: 5,
    isActive: true,
  },
  {
    id: "svc-6",
    slug: "real-estate-rentals",
    category: "solutions",
    title: "Real Estate & Rentals",
    shortDesc:
      "Requirement-driven support for flats, independent homes, rentals, shops, offices & warehouses.",
    features: [
      "Flats and apartments",
      "Independent houses",
      "Rental property",
      "Shops, offices & warehouses",
    ],
    ctaLabel: "Explore Real Estate",
    ctaRoute: "#buy-sell-rent",
    imageUrl:
      "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014740/kanhaiya-blog/06-residential-property.webp",
    availability: "ENQUIRY_BASED",
    isFeaturedOnHome: true,
    displayOrder: 6,
    isActive: true,
  },
  {
    id: "svc-7",
    slug: "legal-property-consultation",
    category: "solutions",
    title: "Legal & Property Consultation",
    shortDesc:
      "Ownership document checklists, ancestral partition awareness & referrals to qualified legal advocates.",
    features: [
      "Title verification review",
      "Ownership document review",
      "Ancestral property guidance",
      "Qualified legal referrals",
    ],
    ctaLabel: "Request Consultation",
    ctaRoute: "#consultation-section",
    imageUrl:
      "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014747/kanhaiya-blog/10-property-title-verification.webp",
    availability: "PARTNER_ASSISTED",
    isFeaturedOnHome: true,
    displayOrder: 7,
    isActive: true,
  },
  {
    id: "svc-8",
    slug: "property-finance-investment",
    category: "solutions",
    title: "Property Finance & Investment",
    shortDesc:
      "Home loan paperwork preparedness, stamp duty estimation, budgeting tools & real estate investment guides.",
    features: [
      "Home loan guidance",
      "Property valuation",
      "Investment awareness",
      "Stamp duty estimation",
    ],
    ctaLabel: "Explore Finance Services",
    ctaRoute: "#smart-tools",
    imageUrl:
      "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014801/kanhaiya-blog/19-home-loan-finance.webp",
    availability: "AVAILABLE",
    isFeaturedOnHome: true,
    displayOrder: 8,
    isActive: true,
  },
  // 6 Construction Cards
  {
    id: "con-1",
    slug: "construction-architectural-planning",
    category: "construction",
    title: "Architectural Planning",
    shortDesc:
      "Space-efficient site planning tailored to setbacks, daylight, cross-ventilation & local guidelines.",
    features: ["Site zoning", "Vaastu-friendly options"],
    ctaLabel: "Request Planning",
    ctaRoute: "#construction-form",
    imageUrl:
      "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014737/kanhaiya-blog/05-house-design-approval.webp",
    availability: "ENQUIRY_BASED",
    isFeaturedOnHome: false,
    displayOrder: 9,
    isActive: true,
  },
  {
    id: "con-2",
    slug: "construction-2d-3d-elevation",
    category: "construction",
    title: "2D Floor Plans & 3D Elevation",
    shortDesc:
      "Working structural layouts & exterior elevation concepts coordinated with partner architects.",
    features: ["2D floor layouts", "Front 3D elevation"],
    ctaLabel: "Request Floor Plan",
    ctaRoute: "#construction-form",
    imageUrl:
      "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014714/kanhaiya-blog/hero-banner.webp",
    availability: "PARTNER_ASSISTED",
    isFeaturedOnHome: false,
    displayOrder: 10,
    isActive: true,
  },
  {
    id: "con-3",
    slug: "construction-residential-building",
    category: "construction",
    title: "Residential Construction",
    shortDesc:
      "Coordinated G+1/G+2 family house execution structured around Seismic Zone IV/V safety.",
    features: ["Foundation to finishing", "Quality milestones"],
    ctaLabel: "Estimate Home Build",
    ctaRoute: "#construction-form",
    imageUrl:
      "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014732/kanhaiya-blog/03-house-construction.webp",
    availability: "ENQUIRY_BASED",
    isFeaturedOnHome: false,
    displayOrder: 11,
    isActive: true,
  },
  {
    id: "con-4",
    slug: "construction-commercial-building",
    category: "construction",
    title: "Commercial Building Construction",
    shortDesc:
      "Coordination for retail shops, office floors, clinics & warehouse structures after site assessment.",
    features: ["Retail & office blocks", "Structural planning"],
    ctaLabel: "Enquire Commercial Build",
    ctaRoute: "#construction-form",
    imageUrl:
      "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014742/kanhaiya-blog/07-commercial-property.webp",
    availability: "PARTNER_ASSISTED",
    isFeaturedOnHome: false,
    displayOrder: 12,
    isActive: true,
  },
  {
    id: "con-5",
    slug: "construction-renovation-interiors",
    category: "construction",
    title: "Renovation & Interior Design",
    shortDesc:
      "Functional remodeling, modular kitchen layouts, ceiling cove lighting, flooring & waterproofing.",
    features: ["Modular woodwork", "Flooring & painting"],
    ctaLabel: "Discuss Renovation",
    ctaRoute: "#construction-form",
    imageUrl:
      "https://res.cloudinary.com/xk4jdoao/image/upload/v1797018927/kanhaiya-landing/interior-renovation.webp",
    availability: "ENQUIRY_BASED",
    isFeaturedOnHome: false,
    displayOrder: 13,
    isActive: true,
  },
  {
    id: "con-6",
    slug: "construction-cost-estimation",
    category: "construction",
    title: "Construction Cost Estimation",
    shortDesc:
      "Preliminary built-up cost worksheets comparing finish levels before engaging contractors.",
    features: ["Sq.ft. budget framing", "10% contingency guide"],
    ctaLabel: "Open Cost Calculator",
    ctaRoute: "#smart-tools",
    imageUrl:
      "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014736/kanhaiya-blog/04-construction-cost.webp",
    availability: "AVAILABLE",
    isFeaturedOnHome: false,
    displayOrder: 14,
    isActive: true,
  },
];

export const FALLBACK_DISTRICTS: DistrictCoverage[] = BIHAR_DISTRICTS.map((d, idx) => ({
  id: `dist-${idx}`,
  districtName: d.nameEn,
  districtHi: d.nameHi,
  division: d.division,
  isHeadOffice: d.nameEn === "Lakhisarai",
  availability: d.nameEn === "Lakhisarai" ? "AVAILABLE" : "ENQUIRY_BASED",
  availableServices:
    d.nameEn === "Lakhisarai"
      ? [
          "Registration & Documentation Assistance",
          "Land Buying & Selling Support",
          "Land Records & Mutation Guidance",
          "Survey & Amin Coordination",
          "Construction & House Planning",
        ]
      : [
          "Digital Property Documentation Readiness",
          "Bihar Bhumi & Land Record Guidance",
          "Buy / Sell Requirement Enquiry",
          "Construction Estimate Consultation",
        ],
  notes:
    d.nameEn === "Lakhisarai"
      ? "KANHAIYA Head Office location — direct & online coordination available."
      : d.nameEn === "Patna"
        ? "Online documentation, land records guidance & enquiry coordination active; Patna office coming soon."
        : "Online documentation review, e-services guidance & enquiry-based coordination across Bihar.",
}));

export const FALLBACK_NOTICES: PortalNotice[] = [
  {
    id: "not-1",
    title: "Parimarjan Plus: Online Correction of Digitized Jamabandi Records",
    category: "Land Records",
    summary:
      "Fix spelling errors, missing Khata/Khesra lines, or area mismatches cleanly on Bihar Bhumi.",
    sourceName: "Bihar Bhumi Portal (.gov.in)",
    sourceUrl: "https://biharbhumi.bihar.gov.in",
    isExternal: true,
    publishedDate: "2026-12-10T00:00:00.000Z",
    displayOrder: 1,
    isActive: true,
  },
  {
    id: "not-2",
    title: "Verify Live MVR & Registration Slabs Before Payment",
    category: "Registration",
    summary:
      "Always verify live Minimum Value Register (MVR) rates on e-Nibandhan before purchasing e-Stamp or generating e-Challans.",
    sourceName: "e-Nibandhan Bihar (.gov.in)",
    sourceUrl: "https://enibandhan.bihar.gov.in",
    isExternal: true,
    publishedDate: "2026-12-10T00:00:00.000Z",
    displayOrder: 2,
    isActive: true,
  },
];

export const FALLBACK_FAQS: PortalFaq[] = [
  {
    id: "faq-1",
    question: "What services does KANHAIYA PROPERTY provide?",
    answer:
      "KANHAIYA PROPERTY provides private guidance and coordination across land buying/selling enquiries, registration document checklists, Bihar land record lookup support, Dakhil-Kharij process guidance, partner-assisted Amin measurement, and home construction planning.",
    category: "General",
    displayOrder: 1,
    isActive: true,
  },
  {
    id: "faq-2",
    question: "Is KANHAIYA PROPERTY a government website?",
    answer:
      "No. KANHAIYA PROPERTY is an independent private property assistance platform. Official registrations, Dakhil-Kharij orders, LPC certificates, and tax receipts rest exclusively with competent Government of Bihar authorities.",
    category: "About",
    displayOrder: 2,
    isActive: true,
  },
];

