import { prisma } from "../config/prisma.js";
import { AppError } from "../middlewares/errorHandler.js";
import { cloudinary } from "../config/cloudinary.js";
import { supabase, SUPABASE_STORAGE_BUCKET } from "../config/supabaseStorage.js";
import { isImageMime, isOfficeDocMime, MAX_IMAGE_BYTES, MAX_OFFICE_DOC_BYTES } from "../config/upload.js";
import { randomUUID } from "crypto";

export function uploadBufferToCloudinary(
  buffer: Buffer,
  folder: string,
  originalName: string,
  resourceType: "image" | "video" | "auto" = "auto"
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

async function uploadBufferToSupabase(buffer: Buffer, folder: string, originalName: string, mimetype: string) {
  if (!supabase) {
    throw new AppError(
      "Document storage isn't configured yet (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing in .env)",
      500
    );
  }

  const safeName = originalName.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  const path = `${folder}/${Date.now()}-${randomUUID().slice(0, 8)}-${safeName}`;

  const { error } = await supabase.storage.from(SUPABASE_STORAGE_BUCKET).upload(path, buffer, {
    contentType: mimetype,
    upsert: false,
  });
  if (error) throw new AppError(`Document upload failed: ${error.message}`, 500);

  const { data } = supabase.storage.from(SUPABASE_STORAGE_BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

export const documentService = {
  async upload(uploadedById: string, propertyId: string, documentType: string, file: Express.Multer.File) {
    if (!file.buffer) throw new AppError("File buffer missing — upload middleware misconfigured", 500);

    let fileUrl: string;

    if (isImageMime(file.mimetype)) {
      if (file.size > MAX_IMAGE_BYTES) {
        throw new AppError(`Images must be under ${MAX_IMAGE_BYTES / 1024}KB. This file is ${Math.ceil(file.size / 1024)}KB.`, 422);
      }
      const { secureUrl } = await uploadBufferToCloudinary(file.buffer, "documents", file.originalname, "image");
      fileUrl = secureUrl;
    } else if (isOfficeDocMime(file.mimetype)) {
      if (file.size > MAX_OFFICE_DOC_BYTES) {
        throw new AppError(`This file type must be under ${MAX_OFFICE_DOC_BYTES / 1024}KB. This file is ${Math.ceil(file.size / 1024)}KB.`, 422);
      }
      const { url } = await uploadBufferToSupabase(file.buffer, "documents", file.originalname, file.mimetype);
      fileUrl = url;
    } else {
      throw new AppError(`Unsupported file type: ${file.mimetype}`, 422);
    }

    return prisma.document.create({
      data: {
        uploadedById,
        propertyId,
        documentType,
        fileName: file.originalname,
        fileUrl,
        fileSizeKb: Math.round(file.size / 1024),
        status: "PENDING",
      },
    });
  },

  async listForProperty(propertyId: string) {
    return prisma.document.findMany({ where: { propertyId, deletedAt: null } });
  },

  async listPendingForAdmin() {
    return prisma.document.findMany({
      where: { deletedAt: null },
      include: { uploadedBy: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
    });
  },

  async verify(documentId: string, verifierId: string) {
    const doc = await prisma.document.update({ where: { id: documentId }, data: { status: "VERIFIED" } });
    await prisma.auditLog.create({
      data: {
        userId: verifierId,
        action: "Document verified by admin",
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
