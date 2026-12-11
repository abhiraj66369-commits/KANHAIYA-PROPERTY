export interface BlogThumbnailAsset {
  key: string;
  order: number;
  label: string;
  slug: string;
  path: string;
}

export const BLOG_HERO_IMAGE =
  "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014714/kanhaiya-blog/hero-banner.webp";

/**
 * Centralized 01–20 blog thumbnail mapping (hosted on Cloudinary as WebP).
 */
export const BLOG_THUMBNAIL_ASSETS: BlogThumbnailAsset[] = [
  {
    key: "01-property-buying-bihar",
    order: 1,
    label: "01 · Land & Property Buying",
    slug: "complete-guide-buying-land-property-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014719/kanhaiya-blog/01-property-buying-bihar.webp",
  },
  {
    key: "02-property-selling-bihar",
    order: 2,
    label: "02 · Property Selling",
    slug: "how-to-sell-land-property-safely-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014720/kanhaiya-blog/02-property-selling-bihar.webp",
  },
  {
    key: "03-house-construction",
    order: 3,
    label: "03 · House Construction",
    slug: "complete-house-construction-guide-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014732/kanhaiya-blog/03-house-construction.webp",
  },
  {
    key: "04-construction-cost",
    order: 4,
    label: "04 · Construction Cost",
    slug: "house-construction-cost-budget-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014736/kanhaiya-blog/04-construction-cost.webp",
  },
  {
    key: "05-house-design-approval",
    order: 5,
    label: "05 · House Design & Approval",
    slug: "modern-house-design-floor-plan-approval-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014737/kanhaiya-blog/05-house-design-approval.webp",
  },
  {
    key: "06-residential-property",
    order: 6,
    label: "06 · Residential Property",
    slug: "buying-flats-residential-properties-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014740/kanhaiya-blog/06-residential-property.webp",
  },
  {
    key: "07-commercial-property",
    order: 7,
    label: "07 · Commercial Property",
    slug: "commercial-property-buying-leasing-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014742/kanhaiya-blog/07-commercial-property.webp",
  },
  {
    key: "08-real-estate-investment",
    order: 8,
    label: "08 · Real Estate Investment",
    slug: "real-estate-investment-bihar-opportunities-risks",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014743/kanhaiya-blog/08-real-estate-investment.webp",
  },
  {
    key: "09-land-survey-amin",
    order: 9,
    label: "09 · Land Survey & Amin",
    slug: "land-survey-amin-measurement-boundary-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014744/kanhaiya-blog/09-land-survey-amin.webp",
  },
  {
    key: "10-property-title-verification",
    order: 10,
    label: "10 · Property Title Verification",
    slug: "property-title-verification-avoid-fraud-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014747/kanhaiya-blog/10-property-title-verification.webp",
  },
  {
    key: "11-stamp-duty-registration",
    order: 11,
    label: "11 · Stamp Duty & Registration",
    slug: "understanding-stamp-duty-in-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014748/kanhaiya-blog/11-stamp-duty-registration.webp",
  },
  {
    key: "12-dakhil-kharij",
    order: 12,
    label: "12 · Dakhil-Kharij",
    slug: "dakhil-kharij-mutation-guide-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014750/kanhaiya-blog/12-dakhil-kharij.webp",
  },
  {
    key: "13-khata-khesra-jamabandi",
    order: 13,
    label: "13 · Khata, Khesra & Jamabandi",
    slug: "khata-khasra-jamabandi-explained",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014752/kanhaiya-blog/13-khata-khesra-jamabandi.webp",
  },
  {
    key: "14-parimarjan-plus",
    order: 14,
    label: "14 · Parimarjan Plus",
    slug: "parimarjan-plus-land-record-correction-guide",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014755/kanhaiya-blog/14-parimarjan-plus.webp",
  },
  {
    key: "15-circle-rate-mvr",
    order: 15,
    label: "15 · Circle Rate & MVR",
    slug: "circle-rate-mvr-calculation-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014769/kanhaiya-blog/15-circle-rate-mvr.webp",
  },
  {
    key: "16-property-documents",
    order: 16,
    label: "16 · Property Documents",
    slug: "essential-documents-before-buying-land-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014776/kanhaiya-blog/16-property-documents.webp",
  },
  {
    key: "17-ancestral-property",
    order: 17,
    label: "17 · Ancestral Property",
    slug: "ancestral-property-partition-inheritance-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014780/kanhaiya-blog/17-ancestral-property.webp",
  },
  {
    key: "18-land-conversion",
    order: 18,
    label: "18 · Land Conversion",
    slug: "agricultural-to-residential-land-conversion-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014794/kanhaiya-blog/18-land-conversion.webp",
  },
  {
    key: "19-home-loan-finance",
    order: 19,
    label: "19 · Home Loan & Finance",
    slug: "home-loan-property-financing-guide-bihar",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014801/kanhaiya-blog/19-home-loan-finance.webp",
  },
  {
    key: "20-bihar-property-eservices",
    order: 20,
    label: "20 · Bihar Property E-Services",
    slug: "bihar-property-eservices-digital-land-guide",
    path: "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014802/kanhaiya-blog/20-bihar-property-eservices.webp",
  },
];

const SLUG_THUMBNAIL_MAP = new Map<string, string>(
  BLOG_THUMBNAIL_ASSETS.map((a) => [a.slug, a.path]),
);

export function resolveBlogThumbnail(coverImageUrl?: string | null, slug?: string): string {
  if (coverImageUrl && coverImageUrl.trim().length > 0) {
    return coverImageUrl;
  }
  if (slug && SLUG_THUMBNAIL_MAP.has(slug)) {
    return SLUG_THUMBNAIL_MAP.get(slug)!;
  }
  return BLOG_THUMBNAIL_ASSETS[0].path;
}
