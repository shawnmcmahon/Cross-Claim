export default function DashboardLoading() {
  return (
    <section className="min-h-screen px-4 py-8 md:px-8 md:py-10">
      <div className="mx-auto w-full max-w-7xl">
        <div className="panel p-6">
          <p className="inline-flex items-center gap-2 text-sm text-[var(--text-dim)]">
            <span className="pulse-dot" />
            Loading dashboard
          </p>
        </div>
      </div>
    </section>
  );
}
