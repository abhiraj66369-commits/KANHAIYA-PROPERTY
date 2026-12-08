import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { CheckCircle2, Upload } from "lucide-react";
import { clsx } from "clsx";

interface DocumentUploadCardProps {
  label: string;
  accept: string;
  required?: boolean;
  onFileSelected: (file: File) => Promise<void>;
}

export function DocumentUploadCard({ label, accept, required, onFileSelected }: DocumentUploadCardProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;
      setError(null);
      setUploading(true);
      try {
        await onFileSelected(file);
        setFileName(file.name);
      } catch {
        setError("Upload failed. Try again.");
      } finally {
        setUploading(false);
      }
    },
    [onFileSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: Object.fromEntries(accept.split(",").map((ext) => [`.${ext.replace(".", "")}`, []])),
    maxSize: 5 * 1024 * 1024,
    multiple: false,
  });

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-ink-700">
        {label}
        {required && " *"}
      </p>
      <div
        {...getRootProps()}
        className={clsx(
          "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors duration-150",
          isDragActive ? "border-primary-600 bg-primary-50" : "border-border-200 hover:border-primary-300",
          fileName && "border-success-600 bg-success-50"
        )}
      >
        <input {...getInputProps()} />
        {fileName ? (
          <>
            <CheckCircle2 className="h-6 w-6 text-success-600" aria-hidden="true" />
            <p className="max-w-full truncate text-sm font-medium text-ink-900">{fileName}</p>
          </>
        ) : (
          <>
            <Upload className="h-6 w-6 text-ink-600" aria-hidden="true" />
            <p className="text-sm text-ink-600">{uploading ? "Uploading…" : "Click to upload"}</p>
            <p className="text-xs text-ink-600">({accept})</p>
          </>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-danger-600">{error}</p>}
    </div>
  );
}
