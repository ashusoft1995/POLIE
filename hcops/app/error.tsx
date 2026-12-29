"use client";

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[var(--page-bg)] px-4">
      <div className="card max-w-md p-6 text-center space-y-4">
        <h1 className="text-lg font-bold text-[var(--navy)]">This page couldn&apos;t load</h1>
        <p className="text-sm text-[var(--slate)]">{error.message || "An unexpected error occurred."}</p>
        <div className="flex justify-center gap-2">
          <button type="button" className="btn-secondary" onClick={() => window.history.back()}>
            Back
          </button>
          <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
            Reload
          </button>
        </div>
      </div>
    </main>
  );
}
