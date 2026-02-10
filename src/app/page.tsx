import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Search, ShieldCheck, Sparkles } from "lucide-react";

export default async function HomePage() {
  const session = await auth();
  if (session.userId) {
    redirect("/dashboard");
  }

  return (
    <section className="min-h-screen px-6 py-10 md:px-10 md:py-14">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="panel p-8 md:p-12">
          <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-3 py-1 text-xs font-semibold tracking-[0.12em] text-[var(--text-dim)]">
            <Sparkles size={14} />
            CROSSCLAIM
          </p>
          <h1 className="mt-5 max-w-4xl text-4xl font-bold leading-tight md:text-6xl">
            Find a username you can claim everywhere.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[var(--text-dim)] md:text-lg">
            One query across major social and streaming platforms, with practical alternatives when your first choice is taken.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-black transition hover:brightness-95"
              href="/login"
            >
              Sign in
              <ArrowRight size={18} />
            </Link>
            <Link
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-5 py-3 text-sm text-[var(--text-dim)]"
              href="/signup"
            >
              Create account
            </Link>
          </div>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          <article className="panel p-6">
            <Search size={18} />
            <h2 className="mt-3 text-xl font-semibold">Cross-platform checks</h2>
            <p className="mt-2 text-sm text-[var(--text-dim)]">Search once and see per-platform status in a single view.</p>
          </article>
          <article className="panel p-6">
            <ShieldCheck size={18} />
            <h2 className="mt-3 text-xl font-semibold">Safer classification</h2>
            <p className="mt-2 text-sm text-[var(--text-dim)]">Uncertain responses resolve to error instead of wrong account labels.</p>
          </article>
          <article className="panel p-6">
            <Sparkles size={18} />
            <h2 className="mt-3 text-xl font-semibold">Smart alternatives</h2>
            <p className="mt-2 text-sm text-[var(--text-dim)]">Suggestions are generated and re-checked on your selected platforms.</p>
          </article>
        </div>
      </div>
    </section>
  );
}
