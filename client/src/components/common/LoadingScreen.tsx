export function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-50">
      <div className="flex flex-col items-center gap-3">
        <div
          className="h-8 w-8 animate-spin rounded-full border-2 border-primary-200 border-t-primary-600"
          role="status"
          aria-label="Loading"
        />
        <p className="text-sm text-ink-600">Loading KANHAIYA…</p>
      </div>
    </div>
  );
}
