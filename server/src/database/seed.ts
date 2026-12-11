import { PrismaClient, BlogPostStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { BLOG_SEED_PART_1, type BilingualBlogSeed } from "./blogSeedPart1.js";
import { BLOG_SEED_PART_2 } from "./blogSeedPart2.js";
import { seedLandingEcosystem } from "./landingSeed.js";

function estimateReadingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.ceil(words / 190));
}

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

  console.log("Seeding 20 bilingual Bihar property Knowledge Centre articles...");
  const allBilingualPosts: BilingualBlogSeed[] = [
    ...BLOG_SEED_PART_1,
    ...BLOG_SEED_PART_2,
  ];
  const now = new Date();

  for (const post of allBilingualPosts) {
    const readingTimeEn = estimateReadingMinutes(post.content);
    const readingTimeHi = estimateReadingMinutes(post.contentHi);
    const existing = await prisma.blogPost.findUnique({
      where: { slug: post.slug },
      select: { id: true, publishedAt: true },
    });

    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        titleHi: post.titleHi,
        excerpt: post.excerpt,
        excerptHi: post.excerptHi,
        content: post.content,
        contentHi: post.contentHi,
        seoTitle: post.seoTitle,
        seoTitleHi: post.seoTitleHi,
        seoDescription: post.seoDescription,
        seoDescriptionHi: post.seoDescriptionHi,
        coverImageUrl: post.coverImageUrl,
        coverAlt: post.coverAlt,
        coverAltHi: post.coverAltHi,
        category: post.category,
        tags: post.tags,
        districts: post.districts,
        readingTimeEn,
        readingTimeHi,
        isFeatured: post.isFeatured,
        displayOrder: post.displayOrder,
        status: BlogPostStatus.PUBLISHED,
        publishedAt: existing?.publishedAt ?? now,
        lastReviewedAt: now,
      },
      create: {
        authorId: admin.id,
        slug: post.slug,
        title: post.title,
        titleHi: post.titleHi,
        excerpt: post.excerpt,
        excerptHi: post.excerptHi,
        content: post.content,
        contentHi: post.contentHi,
        seoTitle: post.seoTitle,
        seoTitleHi: post.seoTitleHi,
        seoDescription: post.seoDescription,
        seoDescriptionHi: post.seoDescriptionHi,
        coverImageUrl: post.coverImageUrl,
        coverAlt: post.coverAlt,
        coverAltHi: post.coverAltHi,
        category: post.category,
        tags: post.tags,
        districts: post.districts,
        readingTimeEn,
        readingTimeHi,
        isFeatured: post.isFeatured,
        displayOrder: post.displayOrder,
        status: BlogPostStatus.PUBLISHED,
        publishedAt: now,
        lastReviewedAt: now,
      },
    });
  }

  console.log("Seeding verified YouTube Video Knowledge Centre resources...");
  const videoResources = [
    {
      youtubeId: "Nv-g26BbiGk",
      title: "Bihar Land Registry Process: Stamp Duty, Kewala & SRO Verification",
      titleHi: "बिहार जमीन रजिस्ट्री प्रक्रिया: स्टांप ड्यूटी, केवाला और निबंधन सत्यापन",
      description:
        "Clear explanation of Bihar registry rules, stamp duty assessment against MVR, Kewala requirements, and document verification at the Sub-Registrar Office.",
      descriptionHi:
        "बिहार रजिस्ट्री नियमों, MVR के अनुसार स्टांप ड्यूटी आकलन, केवाला आवश्यकताएं और निबंधन कार्यालय सत्यापन की स्पष्ट व्याख्या।",
      category: "Registry & Stamp Duty",
      creatorName: "WAVE GLOBAL ACADEMY",
      isFeatured: true,
      displayOrder: 1,
    },
    {
      youtubeId: "kBKvY8nDIxo",
      title: "Online Dakhil-Kharij (Mutation) on Bihar Bhumi: Complete Walkthrough",
      titleHi: "बिहार भूमि पर ऑनलाइन दाखिल-खारिज (म्यूटेशन) आवेदन की पूरी प्रक्रिया",
      description:
        "Practical visual walkthrough showing how to submit a Bihar Bhumi Dakhil-Kharij application, upload scanned Kewala PDFs, and monitor Circle Officer approval.",
      descriptionHi:
        "बिहार भूमि पोर्टल पर दाखिल-खारिज आवेदन जमा करने, केवाला PDF अपलोड करने और अंचल अधिकारी स्वीकृति देखने की व्यावहारिक प्रक्रिया।",
      category: "Dakhil-Kharij (Mutation)",
      creatorName: "Umesh Talks",
      isFeatured: false,
      displayOrder: 2,
    },
    {
      youtubeId: "M01OZeI6iVg",
      title: "Bihar Jamabandi Panji, Khata & Khesra Verification Online",
      titleHi: "बिहार जमाबंदी पंजी, खाता और खेसरा ऑनलाइन जांच करने का तरीका",
      description:
        "Learn how to look up digitized Register-II (Jamabandi Panji), check balance land area (Rakba), and verify Khata/Khesra records before buying land in Bihar.",
      descriptionHi:
        "बिहार में जमीन खरीदने से पहले ऑनलाइन जमाबंदी पंजी (रजिस्टर-II), शेष रकबा और खाता-खेसरा विवरण जांचना सीखें।",
      category: "Jamabandi Panji",
      creatorName: "Pura Studies",
      isFeatured: false,
      displayOrder: 3,
    },
  ];

  for (const video of videoResources) {
    const existingVideo = await prisma.videoResource.findFirst({
      where: { youtubeId: video.youtubeId },
      select: { id: true },
    });
    if (existingVideo) {
      await prisma.videoResource.update({
        where: { id: existingVideo.id },
        data: {
          title: video.title,
          titleHi: video.titleHi,
          description: video.description,
          descriptionHi: video.descriptionHi,
          category: video.category,
          creatorName: video.creatorName,
          isFeatured: video.isFeatured,
          displayOrder: video.displayOrder,
          isActive: true,
        },
      });
    } else {
      await prisma.videoResource.create({
        data: {
          ...video,
          isActive: true,
        },
      });
    }
  }

  await seedLandingEcosystem(prisma);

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
