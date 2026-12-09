import { useCallback, useState } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { AxiosError } from "axios";
import { CheckCircle2, ImageIcon, Loader2, Upload } from "lucide-react";
import { clsx } from "clsx";

interface DocumentUploadCardProps {
  label: string;
  accept?: string;
  required?: boolean;
  onFileSelected: (file: File) => Promise<{ fileUrl?: string } | void>;
}

const MAX_BYTES = 5 * 1024 * 1024;

export function DocumentUploadCard({ label, required, onFileSelected }: DocumentUploadCardProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    async (acceptedFiles: File[], rejections: FileRejection[]) => {
      if (rejections.length > 0) {
        const reason = rejections[0].errors[0];
        if (reason?.code === "file-too-large") {
          setError("Image must be under 5MB.");
        } else {
          setError("Only image files (JPG, PNG, WEBP) are allowed.");
        }
        return;
      }

      const file = acceptedFiles[0];
      if (!file) return;
      setError(null);
      setUploading(true);
      try {
        const res = await onFileSelected(file);
        setFileName(file.name);
        setPreviewUrl(res?.fileUrl ?? URL.createObjectURL(file));
      } catch (err) {
        if (err instanceof AxiosError) {
          setError(err.response?.data?.message ?? "Upload failed. Try again.");
        } else {
          setError("Upload failed. Try again.");
        }
      } finally {
        setUploading(false);
      }
    },
    [onFileSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    maxSize: MAX_BYTES,
    multiple: false,
  });

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </p>
      <div
        {...getRootProps()}
        className={clsx(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-5 text-center transition-all duration-150",
          isDragActive
            ? "border-primary-600 bg-primary-50"
            : "border-slate-200 bg-slate-50/40 hover:border-primary-400 hover:bg-primary-50/30",
          fileName && "border-emerald-500 bg-emerald-50/40"
        )}
      >
        <input {...getInputProps()} />
        {uploading ? (
          <>
            <Loader2 className="h-7 w-7 animate-spin text-primary-600" aria-hidden="true" />
            <p className="text-sm font-medium text-primary-700">Uploading image to Cloudinary…</p>
          </>
        ) : previewUrl && fileName ? (
          <div className="flex w-full items-center gap-3 text-left">
            <img
              src={previewUrl}
              alt={fileName}
              className="h-16 w-16 shrink-0 rounded-xl border border-emerald-200 object-cover shadow-sm"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                Uploaded to Cloudinary
              </div>
              <p className="mt-0.5 truncate text-xs font-medium text-slate-800">{fileName}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Click or drop to replace image</p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-primary-600">
              {isDragActive ? (
                <ImageIcon className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Upload className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <p className="text-sm font-medium text-slate-700">Click or drag image to upload</p>
            <p className="text-xs text-slate-500">JPG, PNG, WEBP only • Max 5MB</p>
          </>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
