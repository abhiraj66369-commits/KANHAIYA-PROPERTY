import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PERMISSIONS = [
  "user:manage",
  "property:view",
  "property:approve",
  "property:reject",
  "document:verify",
  "application:manage",
  "blog:manage",
  "settings:manage",
  "audit:view",
];

const ROLE_PERMISSIONS: Record<string, string[]> = {
  SUPER_ADMIN: PERMISSIONS,
  ADMIN: PERMISSIONS.filter((p) => p !== "settings:manage"),
  REGISTRATION_OFFICER: ["property:view", "application:manage"],
  VERIFICATION_OFFICER: ["document:verify", "property:view"],
  REVENUE_OFFICER: ["property:view", "property:approve", "property:reject"],
  SUPPORT: ["property:view"],
  USER: [],
};

async function main() {
  console.log("Seeding permissions...");
  const permissionRecords = await Promise.all(
    PERMISSIONS.map((code) =>
      prisma.permission.upsert({ where: { code }, update: {}, create: { code } })
    )
  );
  const permissionByCode = Object.fromEntries(permissionRecords.map((p) => [p.code, p]));

  console.log("Seeding roles...");
  for (const [roleName, codes] of Object.entries(ROLE_PERMISSIONS)) {
    await prisma.role.upsert({
      where: { name: roleName as any },
      update: {},
      create: {
        name: roleName as any,
        permissions: { connect: codes.map((c) => ({ id: permissionByCode[c].id })) },
      },
    });
  }

  const adminRole = await prisma.role.findUniqueOrThrow({ where: { name: "ADMIN" } });
  const userRole = await prisma.role.findUniqueOrThrow({ where: { name: "USER" } });

  console.log("Seeding demo users...");
  const adminPasswordHash = await bcrypt.hash("Admin@123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "kumargaurab7903835552@gmail.com" },
    update: {},
    create: {
      fullName: "Admin Kumar Gaurab",
      fatherName: "Ramesh Gaurab",
      email: "kumargaurab7903835552@gmail.com",
      phone: "9800000001",
      passwordHash: adminPasswordHash,
      isEmailVerified: true,
      village: "Patna Sadar",
      policeStation: "Kotwali PS",
      postOffice: "GPO Patna",
      district: "Patna",
      state: "Bihar",
      pincode: "800001",
      roleId: adminRole.id,
    },
  });

  const userPasswordHash = await bcrypt.hash("User@123", 10);
  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      fullName: "Rajesh Kumar",
      fatherName: "Suresh Kumar",
      email: "user@example.com",
      phone: "9800000002",
      passwordHash: userPasswordHash,
      isEmailVerified: true,
      village: "Danapur",
      policeStation: "Danapur PS",
      postOffice: "Danapur PO",
      district: "Patna",
      state: "Bihar",
      pincode: "801503",
      roleId: userRole.id,
    },
  });

  console.log("Seeding sample property + application...");
  const property = await prisma.property.upsert({
    where: { propertyCode: "KPR-2024-001" },
    update: {},
    create: {
      propertyCode: "KPR-2024-001",
      ownerId: user.id,
      propertyType: "RESIDENTIAL",
      district: "Patna",
      tehsil: "Patna Sadar",
      village: "Danapur",
      areaSqFt: 1200,
      propertyValue: 840000,
      fullAddress: "Sample Address, Danapur, Patna, Bihar",
    },
  });

  await prisma.application.upsert({
    where: { applicationCode: "APP-2024-001" },
    update: {},
    create: {
      applicationCode: "APP-2024-001",
      propertyId: property.id,
      applicantId: user.id,
      status: "SUBMITTED",
    },
  });

  console.log("Seeding sample notifications...");
  await prisma.notification.createMany({
    data: [
      {
        userId: user.id,
        title: "Application Submitted",
        message: "Your property registration application has been submitted successfully.",
        channel: "IN_APP",
        status: "SENT",
      },
      {
        userId: user.id,
        title: "Document Verification Pending",
        message: `Please upload the required documents for property ID: ${property.propertyCode}.`,
        channel: "IN_APP",
        status: "SENT",
      },
    ],
    skipDuplicates: true,
  });

  console.log("Seeding sample blog posts...");
  const blogPosts = [
    {
      title: "Understanding Stamp Duty & Registration Fees in Bihar",
      slug: "understanding-stamp-duty-in-bihar",
      category: "Guides",
      coverImageUrl: "/images/blog/stamp-duty.svg",
      tags: ["stamp-duty", "guide", "registration", "bihar"],
      content:
        "Stamp duty is a mandatory legal tax paid during property purchase and registry in Bihar.\n\n" +
        "How Stamp Duty & Registration Charges Work:\n" +
        "• Standard Stamp Duty is calculated on the Minimum Value Register (MVR / Circle Rate) or the actual Sale Deed consideration amount — whichever is higher.\n" +
        "• On the KANHAIYA portal, you can estimate 7% stamp duty and 1% registration charge instantly using the Rate Calculator before booking an office appointment.\n" +
        "• Note: Bihar Government also provides stamp duty rebates when property is registered in the name of a female buyer or joint female ownership (subject to current Bihar Registration Department notifications).\n\n" +
        "Tip: Always compute your estimated MVR value, keep e-challan/payment receipts ready, and verify your Khata/Khesra numbers before visiting the Sub-Registrar office.",
    },
    {
      title: "Dakhil-Kharij (Mutation) in Bihar: Complete Step-by-Step Guide",
      slug: "dakhil-kharij-mutation-guide-bihar",
      category: "Land Records",
      coverImageUrl: "/images/blog/dakhil-kharij.svg",
      tags: ["dakhil-kharij", "mutation", "biharbhumi"],
      content:
        "Registering a Sale Deed (Kewala) at the registry office is only the first step — updating your name in the government revenue register (Register-II / Jamabandi) via Dakhil-Kharij (Mutation) is equally crucial.\n\n" +
        "Why Mutation Matters:\n" +
        "• Without Dakhil-Kharij, the seller's name remains in the Jamabandi register and you cannot pay Bhu-Lagan or obtain a Land Possession Certificate (LPC).\n\n" +
        "Step-by-Step Process on Bihar Bhumi:\n" +
        "1. Keep scanned images of your registered Kewala (Sale Deed), previous Jamabandi/Lagan receipt, and Aadhaar ready.\n" +
        "2. Apply online via the Bihar Bhumi portal (or Suo-Motu mutation linked with registration).\n" +
        "3. Track Halka Karamchari & Circle Officer (CO) verification status online.\n" +
        "4. Once approved, download your Correction Slip (शुद्धि पत्र) and verify your updated Jamabandi online.",
    },
    {
      title: "Khata, Khasra (Khesra) & Jamabandi Explained Clearly",
      slug: "khata-khasra-jamabandi-explained",
      category: "Property Laws",
      coverImageUrl: "/images/blog/khata-khesra.svg",
      tags: ["khata", "khasra", "jamabandi", "ror"],
      content:
        "If you are buying or registering land in Bihar, understanding revenue terms prevents costly disputes:\n\n" +
        "• Khata Number (Account Number): Identifies the overall landholding account of a family/raiyat in a Mauza (revenue village).\n" +
        "• Khasra / Khesra Number (Plot Number): Unique survey number assigned to an individual plot/parcel of land inside a village map (Bhu-Naksha).\n" +
        "• Jamabandi / Register-II: The active government record maintained at the Anchal office showing current owner share, area, and annual Bhu-Lagan rent.\n" +
        "• Rakba & Chauhaddi: Exact land area (Decimal / Katha / Sq.Ft) and four-sided boundaries (North, South, East, West).\n\n" +
        "Always cross-verify Khata, Khesra, and Jamabandi details on Bihar Bhumi before signing any agreement.",
    },
    {
      title: "How Circle Rate & MVR Are Calculated Before Property Registry",
      slug: "circle-rate-mvr-calculation-bihar",
      category: "Updates",
      coverImageUrl: "/images/blog/circle-rate.svg",
      tags: ["circle-rate", "mvr", "valuation"],
      content:
        "Minimum Value Register (MVR), commonly called Circle Rate, is the government-fixed minimum benchmark price per decimal or square foot for land and built-up properties.\n\n" +
        "Factors That Affect MVR in Bihar:\n" +
        "1. District, Anchal, and Mauza location (Urban Municipal vs Semi-Urban vs Rural).\n" +
        "2. Road classification (Main Road / NH / SH vs Branch Road vs Internal Lane).\n" +
        "3. Land category (Residential, Commercial, Agricultural, or Industrial).\n\n" +
        "Use the KANHAIYA Rate Calculator to get a transparent estimate of assessed property value, stamp duty, and registration fee before submitting your application.",
    },
    {
      title: "8 Essential Documents Checklist Before Buying Land in Bihar",
      slug: "essential-documents-before-buying-land-bihar",
      category: "Tips & Tricks",
      coverImageUrl: "/images/blog/buying-checklist.svg",
      tags: ["checklist", "documents", "due-diligence"],
      content:
        "Before paying any advance or registering a property, verify these essential documents:\n\n" +
        "1. Previous Registered Sale Deed (Chain of Title for at least 12–30 years).\n" +
        "2. Latest Jamabandi Panji (Register-II) in the seller's name.\n" +
        "3. Up-to-date Bhu-Lagan (Land Revenue) Receipt.\n" +
        "4. Non-Encumbrance / Mortgage Check (Verify the land isn't mortgaged to a bank).\n" +
        "5. Bhu-Naksha (Cadastral Map) matching plot boundaries and measurements.\n" +
        "6. Seller & Buyer Aadhaar, PAN, and clear recent passport photographs.\n\n" +
        "On KANHAIYA, you can upload clear JPG/PNG/WEBP images of your documents directly to Cloudinary for fast Admin verification.",
    },
    {
      title: "Parimarjan Plus: How to Fix Name, Khata or Area Errors Online",
      slug: "parimarjan-plus-land-record-correction-guide",
      category: "News",
      coverImageUrl: "/images/blog/parimarjan.svg",
      tags: ["parimarjan", "correction", "biharbhumi"],
      content:
        "Found a spelling mistake in your Jamabandi name, missing Khesra number, or incorrect land area on Bihar Bhumi?\n\n" +
        "The Bihar Revenue & Land Reforms Department provides Parimarjan Plus for online rectification of digitized Register-II records:\n" +
        "• Missing Jamabandi digitization.\n" +
        "• Spelling or father's name corrections.\n" +
        "• Khata, Khesra, Rakba, or Lagan entry corrections.\n\n" +
        "You can visit our Land Records page for the direct official Parimarjan Plus portal and status-tracking links.",
    },
  ];

  for (const post of blogPosts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        content: post.content,
        category: post.category,
        coverImageUrl: post.coverImageUrl,
        tags: post.tags,
        publishedAt: new Date(),
      },
      create: {
        authorId: admin.id,
        title: post.title,
        slug: post.slug,
        content: post.content,
        category: post.category,
        coverImageUrl: post.coverImageUrl,
        tags: post.tags,
        publishedAt: new Date(),
      },
    });
  }

  console.log(`Seed complete. Admin: ${admin.email} / Admin@123 (demo only)`);
  console.log(`Seed complete. User: ${user.email} / User@123 (demo only)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
