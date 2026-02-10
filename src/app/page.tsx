import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Zap } from "lucide-react";

export default function HomePage() {
  return (
    <section className="min-h-screen px-6 py-12 md:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
        <header className="panel reveal p-8 md:p-12">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-3 py-1 text-xs font-semibold tracking-[0.12em] text-[var(--text-dim)]">
            <Sparkles size={14} />
            CROSSCLAIM
          </p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
            Claim a username that works everywhere.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[var(--text-dim)] md:text-lg">
            Check availability across social and streaming platforms in one run, then get
            alternatives that still fit your brand.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-black transition hover:brightness-95"
              href="/dashboard"
            >
              Open Dashboard
              <ArrowRight size={18} />
            </Link>
            <p className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-5 py-3 text-sm text-[var(--text-dim)]">
              <ShieldCheck size={16} /> API-ready for Lambda + Convex storage
            </p>
          </div>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          <article className="panel reveal p-6" style={{ animationDelay: "60ms" }}>
            <Zap size={18} />
            <h2 className="mt-3 text-xl font-semibold">Parallel platform checks</h2>
            <p className="mt-2 text-sm text-[var(--text-dim)]">
              Runs platform lookups concurrently with retry and backoff logic.
            </p>
          </article>
          <article className="panel reveal p-6" style={{ animationDelay: "120ms" }}>
            <ShieldCheck size={18} />
            <h2 className="mt-3 text-xl font-semibold">24-hour caching</h2>
            <p className="mt-2 text-sm text-[var(--text-dim)]">
              Reduces duplicate checks and API pressure with time-limited cache entries.
            </p>
          </article>
          <article className="panel reveal p-6" style={{ animationDelay: "180ms" }}>
            <Sparkles size={18} />
            <h2 className="mt-3 text-xl font-semibold">Suggestion generator</h2>
            <p className="mt-2 text-sm text-[var(--text-dim)]">
              Produces non-random alternates and validates them across selected platforms.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
