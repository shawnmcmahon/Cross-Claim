"use client";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="min-h-screen px-4 py-8 md:px-8 md:py-10">
      <div className="mx-auto w-full max-w-3xl">
        <div className="panel border-[var(--bad)] p-6">
          <h1 className="text-2xl font-semibold text-[var(--bad)]">Dashboard error</h1>
          <p className="mt-2 text-sm text-[var(--text-dim)]">{error.message}</p>
          <button
            type="button"
            onClick={reset}
            className="mt-4 rounded-xl bg-[var(--accent)] px-4 py-2 font-semibold text-black"
          >
            Try again
          </button>
        </div>
      </div>
    </section>
  );
}
