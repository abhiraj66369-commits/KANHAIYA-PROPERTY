// Mirrors database/prisma/schema.prisma enums exactly.
// If you change one, change both — this is the single source of truth
// consumed by client forms/badges and server validators alike.

export const RoleName = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  REGISTRATION_OFFICER: "REGISTRATION_OFFICER",
  VERIFICATION_OFFICER: "VERIFICATION_OFFICER",
  REVENUE_OFFICER: "REVENUE_OFFICER",
  SUPPORT: "SUPPORT",
  USER: "USER",
} as const;
export type RoleName = (typeof RoleName)[keyof typeof RoleName];

export const ApplicationStatus = {
  DRAFT: "DRAFT",
  SUBMITTED: "SUBMITTED",
  DOCUMENT_VERIFICATION: "DOCUMENT_VERIFICATION",
  FEE_VERIFICATION: "FEE_VERIFICATION",
  PAYMENT_COMPLETED: "PAYMENT_COMPLETED",
  OFFICER_ASSIGNED: "OFFICER_ASSIGNED",
  UNDER_REVIEW: "UNDER_REVIEW",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  CERTIFICATE_GENERATED: "CERTIFICATE_GENERATED",
  COMPLETED: "COMPLETED",
} as const;
export type ApplicationStatus = (typeof ApplicationStatus)[keyof typeof ApplicationStatus];

export const DocumentStatus = {
  PENDING: "PENDING",
  VERIFIED: "VERIFIED",
  REJECTED: "REJECTED",
} as const;
export type DocumentStatus = (typeof DocumentStatus)[keyof typeof DocumentStatus];

export const PaymentStatus = {
  PENDING: "PENDING",
  SUCCESS: "SUCCESS",
  FAILED: "FAILED",
  REFUNDED: "REFUNDED",
} as const;
export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export const AppointmentStatus = {
  BOOKED: "BOOKED",
  CONFIRMED: "CONFIRMED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  NO_SHOW: "NO_SHOW",
} as const;
export type AppointmentStatus = (typeof AppointmentStatus)[keyof typeof AppointmentStatus];

export const PropertyType = {
  RESIDENTIAL: "RESIDENTIAL",
  COMMERCIAL: "COMMERCIAL",
  AGRICULTURAL: "AGRICULTURAL",
  FLAT_APARTMENT: "FLAT_APARTMENT",
  INDUSTRIAL: "INDUSTRIAL",
} as const;
export type PropertyType = (typeof PropertyType)[keyof typeof PropertyType];

/** Shared status → badge-variant mapping so client StatusBadge and
 *  admin tables never define their own copy of this logic. */
export const STATUS_BADGE_VARIANT: Record<string, "pending" | "approved" | "rejected" | "review"> = {
  PENDING: "pending",
  DRAFT: "pending",
  SUBMITTED: "review",
  DOCUMENT_VERIFICATION: "review",
  FEE_VERIFICATION: "review",
  UNDER_REVIEW: "review",
  OFFICER_ASSIGNED: "review",
  PAYMENT_COMPLETED: "review",
  APPROVED: "approved",
  VERIFIED: "approved",
  SUCCESS: "approved",
  COMPLETED: "approved",
  CERTIFICATE_GENERATED: "approved",
  REJECTED: "rejected",
  FAILED: "rejected",
  CANCELLED: "rejected",
  NO_SHOW: "rejected",
};
