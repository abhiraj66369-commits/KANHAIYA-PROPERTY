import multer from "multer";
import { AppError } from "../middlewares/errorHandler.js";

// ---------------------------------------------------------
// Size limits (bytes). All user images & documents are images
// stored directly on Cloudinary.
// ---------------------------------------------------------
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB for profile photos / avatars
export const MAX_DOCUMENT_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB for property document images
export const MAX_VIDEO_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_AUDIO_BYTES = 5 * 1024 * 1024; // 5 MB

const IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const VIDEO_MIME = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const AUDIO_MIME = new Set(["audio/mpeg", "audio/wav", "audio/ogg", "audio/mp3"]);

function makeUploader(allowedMime: Set<string>, maxBytes: number) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes },
    fileFilter: (_req, file, cb) => {
      if (!allowedMime.has(file.mimetype)) {
        return cb(
          new AppError(
            `Only image files (JPG, PNG, WEBP) are allowed. Received: ${file.mimetype}`,
            422
          )
        );
      }
      cb(null, true);
    },
  });
}

/** Profile photos, blog cover images — Cloudinary, 2MB cap. */
export const uploadImage = makeUploader(IMAGE_MIME, MAX_IMAGE_BYTES);

/** Reserved for future video features — Cloudinary, 10MB cap. */
export const uploadVideo = makeUploader(VIDEO_MIME, MAX_VIDEO_BYTES);

/** Reserved for future audio features — Cloudinary, 5MB cap. */
export const uploadAudio = makeUploader(AUDIO_MIME, MAX_AUDIO_BYTES);

/** Property registration documents — images only (JPG, PNG, WEBP), stored on Cloudinary (5MB cap). */
export const uploadDocument = makeUploader(IMAGE_MIME, MAX_DOCUMENT_IMAGE_BYTES);

export function isImageMime(mimetype: string) {
  return IMAGE_MIME.has(mimetype);
}
