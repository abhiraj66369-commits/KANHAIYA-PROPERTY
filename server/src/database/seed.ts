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

  console.log("Seeding sample blog post...");
  await prisma.blogPost.upsert({
    where: { slug: "understanding-stamp-duty-in-bihar" },
    update: {},
    create: {
      authorId: admin.id,
      title: "Understanding Stamp Duty in Bihar",
      slug: "understanding-stamp-duty-in-bihar",
      content:
        "Stamp duty is a tax paid on legal documents, typically during property transactions. " +
        "On the KANHAIYA portal, stamp duty is calculated as 7% of the property's assessed value, " +
        "with an additional 1% registration charge. Use the Rate Calculator page to get an instant " +
        "estimate before starting your registration application. Rates vary by district and property " +
        "type, so always confirm your district's current rate before budgeting for a purchase.",
      category: "Guides",
      tags: ["stamp-duty", "guide", "registration"],
      publishedAt: new Date(),
    },
  });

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
