import { PrismaClient, ServiceAvailability } from "@prisma/client";

export async function seedLandingEcosystem(prisma: PrismaClient) {
  console.log("Seeding enterprise landing services, 38 districts, notices & FAQs...");

  const services = [
    // 8 Main Enterprise Property Solutions Cards (isFeaturedOnHome = true, category = "solutions")
    {
      slug: "land-buying-selling",
      category: "solutions",
      title: "Land Buying & Selling",
      shortDesc:
        "Structured plot evaluation, buyer-seller coordination, and transparent transaction preparation across residential, agricultural, and commercial parcels.",
      features: [
        "Residential land",
        "Agricultural land",
        "Commercial land",
        "Plot purchase",
        "Property selling",
        "Buyer-seller coordination",
        "Property valuation",
      ],
      ctaLabel: "Explore Land Services",
      ctaRoute: "#buy-sell-rent",
      imageUrl:
        "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014719/kanhaiya-blog/01-property-buying-bihar.webp",
      availability: ServiceAvailability.ENQUIRY_BASED,
      isFeaturedOnHome: true,
      displayOrder: 1,
    },
    {
      slug: "registration-documentation",
      category: "solutions",
      title: "Registration & Documentation",
      shortDesc:
        "Organized paperwork support for sale deed preparation, agreements, gift/partition/lease drafts, and Sub-Registrar appointment readiness.",
      features: [
        "Property registration assistance",
        "Sale deed preparation",
        "Agreement to sell",
        "Gift deed",
        "Lease deed",
        "Partition deed",
        "Registry document checklist",
      ],
      ctaLabel: "Explore Registration Services",
      ctaRoute: "/property-registration",
      imageUrl:
        "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014748/kanhaiya-blog/11-stamp-duty-registration.webp",
      availability: ServiceAvailability.AVAILABLE,
      isFeaturedOnHome: true,
      displayOrder: 2,
    },
    {
      slug: "land-records-revenue",
      category: "solutions",
      title: "Land Records & Revenue",
      shortDesc:
        "Guided assistance with Dakhil-Kharij mutation workflows, Jamabandi verification, Khata/Khesra lookups, LPC, Parimarjan Plus, and Bhu-Lagan.",
      features: [
        "Dakhil-Kharij",
        "Jamabandi",
        "Khata and Khesra",
        "LPC",
        "Parimarjan Plus",
        "Bhu-Lagan",
        "Land record correction assistance",
      ],
      ctaLabel: "Explore Land Records",
      ctaRoute: "/land-records",
      imageUrl:
        "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014752/kanhaiya-blog/13-khata-khesra-jamabandi.webp",
      availability: ServiceAvailability.AVAILABLE,
      isFeaturedOnHome: true,
      displayOrder: 3,
    },
    {
      slug: "survey-amin-services",
      category: "solutions",
      title: "Survey & Amin Services",
      shortDesc:
        "Enquiry-based coordination for plot measurement, boundary checking, demarcation planning, cadastral map assistance, and unit conversions.",
      features: [
        "Land measurement",
        "Boundary verification",
        "Plot demarcation",
        "Land map assistance",
        "Area conversion",
        "Survey coordination",
      ],
      ctaLabel: "Request Land Survey",
      ctaRoute: "#survey-amin",
      imageUrl:
        "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014744/kanhaiya-blog/09-land-survey-amin.webp",
      availability: ServiceAvailability.PARTNER_ASSISTED,
      isFeaturedOnHome: true,
      displayOrder: 4,
    },
    {
      slug: "house-building-construction",
      category: "solutions",
      title: "House & Building Construction",
      shortDesc:
        "End-to-end project coordination covering architectural layout planning, residential or commercial structure work, and cost estimation.",
      features: [
        "Residential construction",
        "Commercial construction",
        "House planning",
        "Building design",
        "Contractor coordination",
        "Construction estimation",
      ],
      ctaLabel: "Explore Construction",
      ctaRoute: "#construction-section",
      imageUrl:
        "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014732/kanhaiya-blog/03-house-construction.webp",
      availability: ServiceAvailability.ENQUIRY_BASED,
      isFeaturedOnHome: true,
      displayOrder: 5,
    },
    {
      slug: "real-estate-rentals",
      category: "solutions",
      title: "Real Estate & Rentals",
      shortDesc:
        "Requirement-driven assistance for flats, independent homes, residential rentals, retail shops, office spaces, and godowns in Bihar.",
      features: [
        "Flats and apartments",
        "Independent houses",
        "Rental property",
        "Shops and offices",
        "Commercial spaces",
        "Warehouses",
      ],
      ctaLabel: "Explore Real Estate",
      ctaRoute: "#buy-sell-rent",
      imageUrl:
        "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014740/kanhaiya-blog/06-residential-property.webp",
      availability: ServiceAvailability.ENQUIRY_BASED,
      isFeaturedOnHome: true,
      displayOrder: 6,
    },
    {
      slug: "legal-property-consultation",
      category: "solutions",
      title: "Legal & Property Consultation",
      shortDesc:
        "Preliminary chain document review, ancestral division checklists, and referrals to qualified legal advocates for formal title opinions.",
      features: [
        "Property title verification",
        "Ownership document review",
        "Ancestral property guidance",
        "Family partition",
        "Property dispute consultation",
        "Qualified legal professional referrals",
      ],
      ctaLabel: "Request Consultation",
      ctaRoute: "#consultation-section",
      imageUrl:
        "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014747/kanhaiya-blog/10-property-title-verification.webp",
      availability: ServiceAvailability.PARTNER_ASSISTED,
      isFeaturedOnHome: true,
      displayOrder: 7,
    },
    {
      slug: "property-finance-investment",
      category: "solutions",
      title: "Property Finance & Investment",
      shortDesc:
        "Home loan documentation preparedness, MVR & stamp duty calculation support, construction budgeting, and market investment awareness.",
      features: [
        "Home loan guidance",
        "Property valuation",
        "Investment awareness",
        "Construction budgeting",
        "Stamp duty estimation",
        "Property finance documentation",
      ],
      ctaLabel: "Explore Finance Services",
      ctaRoute: "#smart-tools",
      imageUrl:
        "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014801/kanhaiya-blog/19-home-loan-finance.webp",
      availability: ServiceAvailability.AVAILABLE,
      isFeaturedOnHome: true,
      displayOrder: 8,
    },
    // 6 Construction Category Cards (category = "construction")
    {
      slug: "construction-architectural-planning",
      category: "construction",
      title: "Architectural Planning",
      shortDesc:
        "Space-efficient site planning tailored to plot setbacks, daylight, cross-ventilation, and local building bye-laws.",
      features: ["Site zoning", "Vaastu-friendly options", "Submission guidance"],
      ctaLabel: "Request Planning",
      ctaRoute: "#construction-form",
      imageUrl:
        "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014737/kanhaiya-blog/05-house-design-approval.webp",
      availability: ServiceAvailability.ENQUIRY_BASED,
      isFeaturedOnHome: false,
      displayOrder: 9,
    },
    {
      slug: "construction-2d-3d-elevation",
      category: "construction",
      title: "2D Floor Plans & 3D Elevation",
      shortDesc:
        "Working structural layouts and realistic front elevation concepts prepared with partner architects and engineers.",
      features: ["2D room layouts", "Front 3D elevation", "Structural drawings"],
      ctaLabel: "Request Floor Plan",
      ctaRoute: "#construction-form",
      imageUrl:
        "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014714/kanhaiya-blog/hero-banner.webp",
      availability: ServiceAvailability.PARTNER_ASSISTED,
      isFeaturedOnHome: false,
      displayOrder: 10,
    },
    {
      slug: "construction-residential-building",
      category: "construction",
      title: "Residential Construction",
      shortDesc:
        "Coordinated G+1/G+2 family house execution using Seismic Zone IV/V structural practices across Bihar districts.",
      features: ["Foundation to finishing", "BOQ transparency", "Quality milestones"],
      ctaLabel: "Estimate Home Build",
      ctaRoute: "#construction-form",
      imageUrl:
        "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014732/kanhaiya-blog/03-house-construction.webp",
      availability: ServiceAvailability.ENQUIRY_BASED,
      isFeaturedOnHome: false,
      displayOrder: 11,
    },
    {
      slug: "construction-commercial-building",
      category: "construction",
      title: "Commercial Building Construction",
      shortDesc:
        "Coordination for shops, multi-floor rental complexes, clinics, and warehouse structures backed by site review.",
      features: ["Retail & office blocks", "Column-grid spans", "Safety compliance"],
      ctaLabel: "Enquire Commercial Build",
      ctaRoute: "#construction-form",
      imageUrl:
        "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014742/kanhaiya-blog/07-commercial-property.webp",
      availability: ServiceAvailability.PARTNER_ASSISTED,
      isFeaturedOnHome: false,
      displayOrder: 12,
    },
    {
      slug: "construction-renovation-interiors",
      category: "construction",
      title: "Renovation & Interior Design",
      shortDesc:
        "Functional remodeling, modular kitchen setups, false ceiling, flooring upgrades, and waterproofing solutions.",
      features: ["Kitchen & woodwork", "Flooring & painting", "Leakage remediation"],
      ctaLabel: "Discuss Renovation",
      ctaRoute: "#construction-form",
      imageUrl:
        "https://res.cloudinary.com/xk4jdoao/image/upload/v1797018927/kanhaiya-landing/interior-renovation.webp",
      availability: ServiceAvailability.ENQUIRY_BASED,
      isFeaturedOnHome: false,
      displayOrder: 13,
    },
    {
      slug: "construction-cost-estimation",
      category: "construction",
      title: "Construction Cost Estimation",
      shortDesc:
        "Preliminary built-up cost worksheets comparing basic, standard, and premium finish specifications prior to construction.",
      features: ["Sq.ft. budget framing", "Material vs labour splits", "10% contingency guide"],
      ctaLabel: "Open Cost Calculator",
      ctaRoute: "#smart-tools",
      imageUrl:
        "https://res.cloudinary.com/xk4jdoao/image/upload/v1797014736/kanhaiya-blog/04-construction-cost.webp",
      availability: ServiceAvailability.AVAILABLE,
      isFeaturedOnHome: false,
      displayOrder: 14,
    },
  ];

  for (const svc of services) {
    await prisma.serviceOffering.upsert({
      where: { slug: svc.slug },
      update: { ...svc, isActive: true },
      create: { ...svc, isActive: true },
    });
  }

  // All 38 Bihar Districts — Lakhisarai marked as Head Office only; no invented branch offices
  const districtsData: Array<{ nameEn: string; nameHi: string; division: string }> = [
    { nameEn: "Araria", nameHi: "अररिया", division: "Purnia" },
    { nameEn: "Arwal", nameHi: "अरवल", division: "Magadh" },
    { nameEn: "Aurangabad", nameHi: "औरंगाबाद", division: "Magadh" },
    { nameEn: "Banka", nameHi: "बांका", division: "Bhagalpur" },
    { nameEn: "Begusarai", nameHi: "बेगूसराय", division: "Munger" },
    { nameEn: "Bhagalpur", nameHi: "भागलपुर", division: "Bhagalpur" },
    { nameEn: "Bhojpur", nameHi: "भोजपुर", division: "Patna" },
    { nameEn: "Buxar", nameHi: "बक्सर", division: "Patna" },
    { nameEn: "Darbhanga", nameHi: "दरभंगा", division: "Darbhanga" },
    { nameEn: "East Champaran", nameHi: "पूर्वी चंपारण", division: "Tirhut" },
    { nameEn: "Gaya", nameHi: "गया", division: "Magadh" },
    { nameEn: "Gopalganj", nameHi: "गोपालगंज", division: "Saran" },
    { nameEn: "Jamui", nameHi: "जमुई", division: "Munger" },
    { nameEn: "Jehanabad", nameHi: "जहानाबाद", division: "Magadh" },
    { nameEn: "Kaimur", nameHi: "कैमूर", division: "Patna" },
    { nameEn: "Katihar", nameHi: "कटिहार", division: "Purnia" },
    { nameEn: "Khagaria", nameHi: "खगड़िया", division: "Munger" },
    { nameEn: "Kishanganj", nameHi: "किशनगंज", division: "Purnia" },
    { nameEn: "Lakhisarai", nameHi: "लखीसराय", division: "Munger" },
    { nameEn: "Madhepura", nameHi: "मधेपुरा", division: "Kosi" },
    { nameEn: "Madhubani", nameHi: "मधुबनी", division: "Darbhanga" },
    { nameEn: "Munger", nameHi: "मुंगेर", division: "Munger" },
    { nameEn: "Muzaffarpur", nameHi: "मुजफ्फरपुर", division: "Tirhut" },
    { nameEn: "Nalanda", nameHi: "नालंदा", division: "Patna" },
    { nameEn: "Nawada", nameHi: "नवादा", division: "Magadh" },
    { nameEn: "Patna", nameHi: "पटना", division: "Patna" },
    { nameEn: "Purnia", nameHi: "पूर्णिया", division: "Purnia" },
    { nameEn: "Rohtas", nameHi: "रोहतास", division: "Patna" },
    { nameEn: "Saharsa", nameHi: "सहरसा", division: "Kosi" },
    { nameEn: "Samastipur", nameHi: "समस्तीपुर", division: "Darbhanga" },
    { nameEn: "Saran", nameHi: "सारण", division: "Saran" },
    { nameEn: "Sheikhpura", nameHi: "शेखपुरा", division: "Munger" },
    { nameEn: "Sheohar", nameHi: "शिवहर", division: "Tirhut" },
    { nameEn: "Sitamarhi", nameHi: "सीतामढ़ी", division: "Tirhut" },
    { nameEn: "Siwan", nameHi: "सीवान", division: "Saran" },
    { nameEn: "Supaul", nameHi: "सुपौल", division: "Kosi" },
    { nameEn: "Vaishali", nameHi: "वैशाली", division: "Tirhut" },
    { nameEn: "West Champaran", nameHi: "पश्चिमी चंपारण", division: "Tirhut" },
  ];

  for (const d of districtsData) {
    const isLakhisarai = d.nameEn === "Lakhisarai";
    const isPatna = d.nameEn === "Patna";
    await prisma.districtCoverage.upsert({
      where: { districtName: d.nameEn },
      update: {
        districtHi: d.nameHi,
        division: d.division,
        isHeadOffice: isLakhisarai,
      },
      create: {
        districtName: d.nameEn,
        districtHi: d.nameHi,
        division: d.division,
        isHeadOffice: isLakhisarai,
        availability: isLakhisarai
          ? ServiceAvailability.AVAILABLE
          : isPatna
            ? ServiceAvailability.ENQUIRY_BASED
            : ServiceAvailability.ENQUIRY_BASED,
        availableServices: isLakhisarai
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
        notes: isLakhisarai
          ? "KANHAIYA Head Office location — direct & online coordination available."
          : isPatna
            ? "Online documentation, land records guidance & enquiry coordination active; Patna office coming soon."
            : "Online documentation review, e-services guidance & enquiry-based coordination across Bihar.",
      },
    });
  }

  // Verified Official Notices & Resources (re-seed cleanly without duplicating on title)
  const noticesData = [
    {
      title: "Parimarjan Plus: Online Correction of Digitized Jamabandi Records",
      category: "Land Records",
      summary:
        "Citizens with spelling mistakes, missing Khata/Khesra rows, or incorrect Rakba in online Register-II can submit rectification requests with supporting proof on Bihar Bhumi.",
      sourceName: "Bihar Bhumi Portal (.gov.in)",
      sourceUrl: "https://biharbhumi.bihar.gov.in",
      isExternal: true,
      displayOrder: 1,
    },
    {
      title: "MVR & Online Registration Appointment Guidance (e-Nibandhan)",
      category: "Registration",
      summary:
        "Verify current Minimum Value Register (MVR) rates, e-Stamp/e-Challan rules, and book Sub-Registrar appointment slots strictly via official Registration Dept portals.",
      sourceName: "e-Nibandhan Bihar (.gov.in)",
      sourceUrl: "https://enibandhan.bihar.gov.in",
      isExternal: true,
      displayOrder: 2,
    },
    {
      title: "Verify RERA Registration Before Booking Apartments or Township Plots",
      category: "Real Estate",
      summary:
        "Always check project registration numbers, sanctioned building plans, and quarterly builder filings on Bihar RERA before paying booking advances.",
      sourceName: "Bihar RERA (.gov.in)",
      sourceUrl: "https://rera.bihar.gov.in",
      isExternal: true,
      displayOrder: 3,
    },
    {
      title: "Important Platform Reminder: Clear Images & Independent Assistance",
      category: "Platform Notice",
      summary:
        "Upload clear JPG/PNG/WEBP document images inside your portal dashboard. KANHAIYA PROPERTY is an independent private assistance platform; all statutory orders rest with competent government offices.",
      sourceName: "KANHAIYA Helpdesk",
      sourceUrl: "/contact",
      isExternal: false,
      displayOrder: 4,
    },
  ];

  for (const notice of noticesData) {
    const exists = await prisma.portalNotice.findFirst({
      where: { title: notice.title },
      select: { id: true },
    });
    if (!exists) {
      await prisma.portalNotice.create({
        data: { ...notice, publishedDate: new Date(), isActive: true },
      });
    }
  }

  // 13 Comprehensive FAQs (Section 19)
  const faqsData = [
    {
      question: "What services does KANHAIYA PROPERTY provide?",
      answer:
        "KANHAIYA PROPERTY is an independent Bihar-focused property assistance platform providing guidance and coordination for land buying and selling enquiries, property registration paperwork checklists, Munshi/deed preparation support, Bihar land records lookup guidance, Dakhil-Kharij process assistance, Amin survey coordination, house construction planning, and budgeting calculators.",
      category: "General",
      displayOrder: 1,
    },
    {
      question: "Can I get assistance buying land in Bihar?",
      answer:
        "Yes. You can submit your district, locality preference, plot type, and budget range through our Buy Property enquiry workflow. Our team guides you through ownership document checklists, Jamabandi inspection, and registration readiness steps.",
      category: "Buying & Selling",
      displayOrder: 2,
    },
    {
      question: "Can I sell my property through an enquiry?",
      answer:
        "Yes. Owners looking to sell residential plots, agricultural parcels, houses, or commercial properties in Bihar can submit their requirement details under the Sell Property tab for coordination assistance.",
      category: "Buying & Selling",
      displayOrder: 3,
    },
    {
      question: "What documents are required for property registration?",
      answer:
        "Commonly required documents include prior chain Sale Deeds (Kewala) or Khatiyan extract, active Jamabandi Panji & up-to-date Bhu-Lagan receipt, buyer/seller/witness Aadhaar and PAN cards, bank payment proofs, and accurate Mauza, Khata, Khesra, Rakba, and four-sided boundaries (Chauhaddi). Exact requirements vary by transaction type.",
      category: "Registration",
      displayOrder: 4,
    },
    {
      question: "Can I request Amin or land survey assistance?",
      answer:
        "Yes. Through our Survey & Amin enquiry form you can request partner-assisted land measurement, boundary verification, plot demarcation coordination, and Bhu-Naksha review.",
      category: "Survey & Amin",
      displayOrder: 5,
    },
    {
      question: "How can I check my Jamabandi?",
      answer:
        "You can inspect digitized Jamabandi Panji (Register-II) directly on the official Government of Bihar portal biharbhumi.bihar.gov.in by selecting your District, Anchal, Mauza, and searching by Jamabandi number, Khata, Khesra, or Raiyat name. Our Land Records page provides direct official links and step-by-step guidance.",
      category: "Land Records",
      displayOrder: 6,
    },
    {
      question: "Can I get Dakhil-Kharij assistance?",
      answer:
        "Yes. We help applicants understand required supporting PDFs (registered Kewala, seller Jamabandi/Lagan receipt), check mismatches beforehand, and navigate official online submission and status tracking on Bihar Bhumi.",
      category: "Land Records",
      displayOrder: 7,
    },
    {
      question: "Can I get a house construction estimate?",
      answer:
        "Yes. You can use our interactive Construction Cost Estimator in the Smart Tools section for preliminary planning ranges, or submit our Construction Estimate Enquiry form with your plot area, floors, and quality preference for structured coordination.",
      category: "Construction",
      displayOrder: 8,
    },
    {
      question: "Can I request architectural planning assistance?",
      answer:
        "Yes. We coordinate partner-assisted 2D floor plans, 3D exterior elevations, structural planning, and renovation/interior discussions aligned with your plot dimensions and budget.",
      category: "Construction",
      displayOrder: 9,
    },
    {
      question: "Are services available in my district?",
      answer:
        "Our Head Office operates in Lakhisarai, Bihar (with an upcoming office planned in Patna). Digital document guidance, rate calculation tools, land record lookups, and enquiry-based property assistance cover all 38 districts of Bihar.",
      category: "Coverage",
      displayOrder: 10,
    },
    {
      question: "How are service charges determined?",
      answer:
        "Government statutory stamp duty and registration fees are payable solely according to official Bihar Registration Department MVR notifications. Private coordination or documentation assistance charges depend transparently on the service scope confirmed with you before work begins.",
      category: "Pricing",
      displayOrder: 11,
    },
    {
      question: "Is KANHAIYA PROPERTY a government website?",
      answer:
        "No. KANHAIYA PROPERTY is an independent private real estate and property assistance platform for Bihar. Official registrations, Dakhil-Kharij orders, LPC certificates, and revenue tax receipts are issued solely by competent Government of Bihar authorities and .gov.in portals.",
      category: "About",
      displayOrder: 12,
    },
    {
      question: "How can I contact the support team?",
      answer:
        "You can call +91 7903835552 (Mon – Sat, 9:00 AM – 7:00 PM), email kanhaiyaproperty0@gmail.com, use the Contact Us page (/contact), or submit the Property Assistance enquiry form on this page.",
      category: "Support",
      displayOrder: 13,
    },
  ];

  for (const faq of faqsData) {
    const exists = await prisma.portalFaq.findFirst({
      where: { question: faq.question },
      select: { id: true },
    });
    if (!exists) {
      await prisma.portalFaq.create({ data: { ...faq, isActive: true } });
    }
  }
}

