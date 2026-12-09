import { prisma } from "../config/prisma.js";
import { AppError } from "../middlewares/errorHandler.js";
import { cloudinary } from "../config/cloudinary.js";
import { isImageMime, MAX_DOCUMENT_IMAGE_BYTES } from "../config/upload.js";

export function uploadBufferToCloudinary(
  buffer: Buffer,
  folder: string,
  originalName: string,
  resourceType: "image" | "video" | "auto" = "image"
): Promise<{ secureUrl: string; publicId: string }> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `kanhaiya/${folder}`,
        resource_type: resourceType,
        filename_override: originalName,
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error("Cloudinary upload returned no result"));
        resolve({ secureUrl: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

export const documentService = {
  async upload(uploadedById: string, propertyId: string, documentType: string, file: Express.Multer.File) {
    if (!file.buffer) throw new AppError("File buffer missing — upload middleware misconfigured", 500);

    if (!isImageMime(file.mimetype)) {
      throw new AppError("Only image files (JPG, PNG, WEBP) are allowed for document uploads.", 422);
    }
    if (file.size > MAX_DOCUMENT_IMAGE_BYTES) {
      throw new AppError(
        `Document image must be under ${MAX_DOCUMENT_IMAGE_BYTES / (1024 * 1024)}MB. This file is ${Math.ceil(file.size / 1024)}KB.`,
        422
      );
    }

    const { secureUrl } = await uploadBufferToCloudinary(file.buffer, "documents", file.originalname, "image");

    return prisma.document.create({
      data: {
        uploadedById,
        propertyId,
        documentType,
        fileName: file.originalname,
        fileUrl: secureUrl,
        fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
        status: "PENDING",
      },
    });
  },

  async listForProperty(propertyId: string) {
    return prisma.document.findMany({ where: { propertyId, deletedAt: null }, orderBy: { createdAt: "desc" } });
  },

  async listPendingForAdmin() {
    return prisma.document.findMany({
      where: { deletedAt: null },
      include: {
        uploadedBy: { select: { fullName: true, email: true, phone: true } },
        property: { select: { id: true, propertyCode: true, district: true, tehsil: true, village: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async verify(documentId: string, verifierId: string) {
    const doc = await prisma.document.update({
      where: { id: documentId },
      data: { status: "VERIFIED", rejectionReason: null },
      include: { property: { select: { propertyCode: true, ownerId: true } } },
    });

    const recipientId = doc.property?.ownerId ?? doc.uploadedById;
    const propertyLabel = doc.property?.propertyCode ?? "your property";

    await prisma.notification.create({
      data: {
        userId: recipientId,
        title: `Document Verified (${doc.documentType.replace(/_/g, " ")})`,
        message: `Your ${doc.documentType.replace(/_/g, " ")} image for ${propertyLabel} has been verified by admin.`,
        channel: "IN_APP",
        status: "SENT",
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: verifierId,
        action: `Document verified by admin: ${doc.documentType} (${propertyLabel})`,
        entityType: "Document",
        entityId: documentId,
        requestId: crypto.randomUUID(),
      },
    });
    return doc;
  },

  async reject(documentId: string, verifierId: string, reason: string) {
    if (!reason) throw new AppError("A rejection reason is required", 422);
    const doc = await prisma.document.update({
      where: { id: documentId },
      data: { status: "REJECTED", rejectionReason: reason },
      include: { property: { select: { propertyCode: true, ownerId: true } } },
    });

    const recipientId = doc.property?.ownerId ?? doc.uploadedById;
    const propertyLabel = doc.property?.propertyCode ?? "your property";

    await prisma.notification.create({
      data: {
        userId: recipientId,
        title: `Document Rejected (${doc.documentType.replace(/_/g, " ")})`,
        message: `Your ${doc.documentType.replace(/_/g, " ")} for ${propertyLabel} was rejected: ${reason}`,
        channel: "IN_APP",
        status: "SENT",
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: verifierId,
        action: `Document rejected: ${reason}`,
        entityType: "Document",
        entityId: documentId,
        requestId: crypto.randomUUID(),
      },
    });
    return doc;
  },
};
