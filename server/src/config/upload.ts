import multer from "multer";
import { AppError } from "../middlewares/errorHandler.js";

// ---------------------------------------------------------
// Size limits (bytes). Multer's `limits.fileSize` gives a hard ceiling per
// request; document.service.ts additionally re-checks the exact category
// limit since the /documents endpoint accepts a mix of image + office-doc
// types in one multer instance.
// ---------------------------------------------------------
export const MAX_IMAGE_BYTES = 50 * 1024; // 50 KB
export const MAX_VIDEO_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_AUDIO_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_OFFICE_DOC_BYTES = 150 * 1024; // 150 KB

const IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const VIDEO_MIME = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const AUDIO_MIME = new Set(["audio/mpeg", "audio/wav", "audio/ogg", "audio/mp3"]);
const OFFICE_DOC_MIME = new Set([
  "application/pdf",
  "application/zip",
  "application/x-zip-compressed",
  "application/vnd.rar",
  "application/x-rar-compressed",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation", // .pptx
]);

/** The property-registration document uploader accepts either an image
 *  (a photo of a physical document) or an office file (a scanned PDF etc.) —
 *  document.service.ts routes each to the right storage backend + limit. */
export const ALL_UPLOAD_MIME = new Set([...IMAGE_MIME, ...OFFICE_DOC_MIME]);

function makeUploader(allowedMime: Set<string>, maxBytes: number) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes },
    fileFilter: (_req, file, cb) => {
      if (!allowedMime.has(file.mimetype)) {
        return cb(new AppError(`Unsupported file type: ${file.mimetype}`, 422));
      }
      cb(null, true);
    },
  });
}

/** Profile photos, blog cover images — Cloudinary, 50KB cap. */
export const uploadImage = makeUploader(IMAGE_MIME, MAX_IMAGE_BYTES);

/** Reserved for future video features — Cloudinary, 10MB cap. */
export const uploadVideo = makeUploader(VIDEO_MIME, MAX_VIDEO_BYTES);

/** Reserved for future audio features — Cloudinary, 5MB cap. */
export const uploadAudio = makeUploader(AUDIO_MIME, MAX_AUDIO_BYTES);

/** Property registration documents — mixed image/office-doc, routed by
 *  document.service.ts to Cloudinary (images) or Supabase Storage (office
 *  docs) with the matching per-category size limit enforced there. The
 *  multer-level limit here is the larger of the two so neither is rejected
 *  before document.service.ts can apply the precise per-category check. */
export const uploadDocument = makeUploader(
  ALL_UPLOAD_MIME,
  Math.max(MAX_OFFICE_DOC_BYTES, MAX_IMAGE_BYTES)
);

export function isImageMime(mimetype: string) {
  return IMAGE_MIME.has(mimetype);
}
export function isOfficeDocMime(mimetype: string) {
  return OFFICE_DOC_MIME.has(mimetype);
}
