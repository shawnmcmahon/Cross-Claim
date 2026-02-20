"use client";

import { SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { Cormorant_Garamond, Karla } from "next/font/google";
import { ExternalLink, Eye, RotateCcw } from "lucide-react";
import { PLATFORM_CONFIGS } from "@/lib/platforms";
import { scoreColor, scoreLabel } from "@/lib/brandFitScore";
import { useDashboard } from "@/lib/useDashboard";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });
const sans = Karla({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });

const C = {
  bg: "#f8f6f3",
  text: "#1a1a1a",
  dim: "#8a8578",
  gold: "#b8860b",
  line: "#e2ddd5",
  green: "#2d6a4f",
  red: "#9b2c2c",
};

function Hero() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6" style={{ background: C.bg }}>
      <p className={`${sans.className} text-[10px] font-bold uppercase tracking-[0.5em]`} style={{ color: C.gold }}>
        CrossClaim
      </p>
      <h1
        className={`${serif.className} mt-6 text-center text-5xl font-normal italic leading-[1.1] md:text-8xl`}
        style={{ color: C.text }}
      >
        Secure your name,<br />everywhere.
      </h1>
      <p className={`${sans.className} mx-auto mt-8 max-w-md text-center text-sm leading-relaxed`} style={{ color: C.dim }}>
        A single, elegant query across every major social platform.
      </p>
      <SignedOut>
        <SignInButton mode="modal">
          <button
            className={`${sans.className} mt-12 border-b-2 pb-1 text-xs font-bold uppercase tracking-[0.3em] transition hover:opacity-60`}
            style={{ borderColor: C.gold, color: C.gold }}
          >
            Begin
          </button>
        </SignInButton>
      </SignedOut>
      <SignedIn>
        <p className={`${sans.className} mt-12 text-xs uppercase tracking-[0.3em]`} style={{ color: C.dim }}>
          Scroll to continue &darr;
        </p>
      </SignedIn>
    </div>
  );
}

function Dashboard() {
  const d = useDashboard();

  return (
    <div className="px-6 py-24 md:py-32" style={{ background: C.bg }}>
      <div className="mx-auto w-full max-w-[520px]">
        {/* Search */}
        <div className="border-b pb-8" style={{ borderColor: C.line }}>
          <label className={`${sans.className} text-[10px] font-bold uppercase tracking-[0.3em]`} style={{ color: C.dim }}>
            Username
          </label>
          <div className="mt-3 flex items-center border-b-2 pb-1" style={{ borderColor: C.text }}>
            <span className={`${serif.className} text-2xl`} style={{ color: C.dim }}>@</span>
            <input
              className={`${serif.className} flex-1 bg-transparent px-2 text-2xl outline-none md:text-3xl`}
              style={{ color: C.text }}
              placeholder="yourbrand"
              value={d.username}
              onChange={(e) => d.setUsername(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") void d.runCheck(); }}
              disabled={d.loading}
            />
          </div>
          <div className="mt-4 flex gap-4">
            <button
              disabled={d.loading || d.username.trim().length < 3}
              onClick={() => void d.runCheck()}
              className={`${sans.className} text-xs font-bold uppercase tracking-[0.2em] transition hover:opacity-60 disabled:opacity-30`}
              style={{ color: C.gold }}
            >
              {d.loading ? "Searching..." : "Search"}
            </button>
            <button
              onClick={() => void d.runCheck(undefined, undefined, { forceRefresh: true })}
              disabled={d.loading}
              className={`${sans.className} text-xs uppercase tracking-[0.2em] transition hover:opacity-60 disabled:opacity-30`}
              style={{ color: C.dim }}
            >
              Force refresh
            </button>
          </div>
        </div>

        {/* Platforms */}
        <div className="mt-8 border-b pb-6" style={{ borderColor: C.line }}>
          <p className={`${sans.className} mb-3 text-[10px] font-bold uppercase tracking-[0.3em]`} style={{ color: C.dim }}>Platforms</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {PLATFORM_CONFIGS.map((p) => {
              const on = d.platforms.includes(p.key);
              return (
                <button
                  key={p.key}
                  onClick={() => d.setPlatforms(on ? d.platforms.filter((k) => k !== p.key) : [...d.platforms, p.key])}
                  disabled={d.loading}
                  className={`${sans.className} text-xs transition`}
                  style={{ color: on ? C.text : C.dim, textDecoration: on ? "none" : "line-through" }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results */}
        {(d.results.length > 0 || d.loading) && (
          <div className="mt-10">
            {d.loading && (
              <p className={`${sans.className} mb-6 text-xs italic`} style={{ color: C.dim }}>
                Checking platforms...
              </p>
            )}
            {d.results.map((r) => (
              <div key={r.platform} className="flex items-center justify-between border-b py-4" style={{ borderColor: C.line }}>
                <span className={`${sans.className} text-sm`} style={{ color: C.text }}>
                  {PLATFORM_CONFIGS.find((x) => x.key === r.platform)?.label}
                </span>
                <div className="flex items-center gap-4">
                  <span
                    className={`${sans.className} text-xs font-bold uppercase tracking-wider`}
                    style={{ color: r.status === "available" ? C.green : r.status === "taken" ? C.red : C.dim }}
                  >
                    {r.status}
                  </span>
                  <a href={r.url} target="_blank" rel="noreferrer" style={{ color: C.dim }} className="transition hover:opacity-60">
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Brand Fit */}
        {d.brandFit && (
          <div className="mt-14 text-center">
            <p className={`${serif.className} text-6xl font-normal md:text-8xl`} style={{ color: scoreColor(d.brandFit.overall) }}>
              {d.brandFit.overall}
            </p>
            <p className={`${sans.className} mt-2 text-xs font-bold uppercase tracking-[0.3em]`} style={{ color: scoreColor(d.brandFit.overall) }}>
              {scoreLabel(d.brandFit.overall)}
            </p>
            <p className={`${sans.className} mt-1 text-xs`} style={{ color: C.dim }}>Brand Fit Score</p>
            <div className="mx-auto mt-6 max-w-[280px] space-y-3">
              {d.brandFit.breakdown.map((b) => (
                <div key={b.label} className="flex items-center justify-between">
                  <span className={`${sans.className} text-xs`} style={{ color: C.dim }}>{b.label}</span>
                  <div className="flex items-center gap-2">
                    <div className="h-px w-20" style={{ background: C.line }}>
                      <div className="h-px transition-all duration-700" style={{ width: `${b.value}%`, background: C.gold }} />
                    </div>
                    <span className={`${sans.className} w-8 text-right text-xs font-bold`}>{b.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Suggestions */}
        {d.suggestions.length > 0 && (
          <div className="mt-14 border-t pt-8" style={{ borderColor: C.line }}>
            <p className={`${sans.className} mb-4 text-[10px] font-bold uppercase tracking-[0.3em]`} style={{ color: C.dim }}>Alternatives</p>
            <div className="flex flex-wrap gap-3">
              {d.suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => d.setUsername(s)}
                  className={`${serif.className} text-lg italic transition hover:opacity-60`}
                  style={{ color: C.gold }}
                >
                  @{s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* History */}
        <div className="mt-14 border-t pt-8" style={{ borderColor: C.line }}>
          <p className={`${sans.className} mb-4 text-[10px] font-bold uppercase tracking-[0.3em]`} style={{ color: C.dim }}>History</p>
          {d.history.length === 0 && (
            <p className={`${sans.className} text-xs italic`} style={{ color: C.dim }}>No searches yet.</p>
          )}
          {d.history.map((item) => (
            <div key={item.id} className="flex items-center justify-between border-b py-3" style={{ borderColor: C.line }}>
              <div>
                <p className={`${serif.className} text-base italic`}>@{item.username}</p>
                <p className={`${sans.className} text-[10px]`} style={{ color: C.dim }}>
                  {new Date(item.checkedAt).toLocaleDateString("en-US", { month: "long", day: "numeric" })}
                </p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => d.viewHistoryItem(item)} className={`${sans.className} flex items-center gap-1 text-xs transition hover:opacity-60`} style={{ color: C.text }}>
                  <Eye size={11} /> View
                </button>
                <button onClick={() => d.recheckHistoryItem(item)} className={`${sans.className} flex items-center gap-1 text-xs transition hover:opacity-60`} style={{ color: C.gold }}>
                  <RotateCcw size={11} /> Re-check
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {d.toast && (
        <div
          className={`${sans.className} fixed bottom-6 left-1/2 z-50 -translate-x-1/2 border px-5 py-2.5 text-xs shadow-sm`}
          style={{ background: C.bg, borderColor: d.toast.kind === "error" ? C.red : C.gold, color: d.toast.kind === "error" ? C.red : C.text }}
        >
          {d.toast.message}
        </div>
      )}
    </div>
  );
}

export default function Page2() {
  return (
    <div style={{ background: C.bg, color: C.text }}>
      <Hero />
      <SignedIn><Dashboard /></SignedIn>
    </div>
  );
}
