"use client";

import { SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { Anton, Space_Mono } from "next/font/google";
import { ExternalLink, Eye, RotateCcw } from "lucide-react";
import { PLATFORM_CONFIGS } from "@/lib/platforms";
import { scoreLabel } from "@/lib/brandFitScore";
import { useDashboard } from "@/lib/useDashboard";

const display = Anton({ subsets: ["latin"], weight: "400", display: "swap" });
const body = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });

const C = {
  bg: "#fafafa",
  black: "#000000",
  red: "#ff0000",
  dim: "#999999",
};

function Hero() {
  return (
    <div className="flex min-h-screen flex-col justify-end px-6 pb-16 md:px-16" style={{ background: C.black }}>
      <h1 className={`${display.className} text-[18vw] uppercase leading-[0.85] text-white md:text-[14vw]`}>
        CROSS<span style={{ color: C.red }}>CLAIM</span>
      </h1>
      <div className="mt-8 flex items-end justify-between">
        <p className={`${body.className} max-w-sm text-xs leading-relaxed text-neutral-500`}>
          Username availability across every major platform. No noise. No fluff. Just answers.
        </p>
        <SignedOut>
          <SignInButton mode="modal">
            <button
              className={`${body.className} border-2 border-white px-8 py-4 text-sm font-bold uppercase tracking-widest text-white transition hover:bg-white hover:text-black`}
            >
              ENTER
            </button>
          </SignInButton>
        </SignedOut>
      </div>
    </div>
  );
}

function Dashboard() {
  const d = useDashboard();

  return (
    <div style={{ background: C.bg, color: C.black }}>
      {/* Search strip */}
      <div className="border-b-4 border-black px-6 py-8 md:px-16">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="flex-1">
            <label className={`${body.className} text-[10px] font-bold uppercase tracking-[0.4em]`} style={{ color: C.dim }}>
              Username
            </label>
            <div className="mt-2 flex items-baseline border-b-4 border-black pb-1">
              <span className={`${display.className} text-4xl md:text-6xl`}>@</span>
              <input
                className={`${display.className} w-full bg-transparent text-4xl uppercase outline-none md:text-6xl`}
                placeholder="NAME"
                value={d.username}
                onChange={(e) => d.setUsername(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") void d.runCheck(); }}
                disabled={d.loading}
              />
            </div>
          </div>
          <button
            disabled={d.loading || d.username.trim().length < 3}
            onClick={() => void d.runCheck()}
            className={`${body.className} border-4 border-black px-10 py-4 text-sm font-bold uppercase tracking-widest transition hover:bg-black hover:text-white disabled:opacity-30`}
          >
            {d.loading ? "CHECKING..." : "CHECK"}
          </button>
        </div>
      </div>

      {/* Platform scroller */}
      <div className="flex gap-0 overflow-x-auto border-b-4 border-black">
        {PLATFORM_CONFIGS.map((p) => {
          const on = d.platforms.includes(p.key);
          return (
            <button
              key={p.key}
              onClick={() => d.setPlatforms(on ? d.platforms.filter((k) => k !== p.key) : [...d.platforms, p.key])}
              disabled={d.loading}
              className={`${body.className} shrink-0 border-r-2 border-black px-5 py-3 text-xs font-bold uppercase tracking-widest transition`}
              style={{ background: on ? C.black : C.bg, color: on ? "#fff" : C.dim }}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Results as full-width strips */}
      {d.loading && d.results.length === 0 && (
        <div className="border-b-4 border-black px-6 py-12 text-center md:px-16">
          <p className={`${display.className} text-3xl uppercase`} style={{ color: C.dim }}>Scanning...</p>
        </div>
      )}

      {d.results.map((r) => (
        <div
          key={r.platform}
          className="flex items-center justify-between border-b-4 border-black px-6 py-6 md:px-16 md:py-8"
          style={{ background: r.status === "available" ? C.bg : r.status === "taken" ? C.black : C.bg }}
        >
          <div>
            <p
              className={`${display.className} text-4xl uppercase md:text-6xl lg:text-8xl`}
              style={{ color: r.status === "taken" ? "#fff" : C.black }}
            >
              {PLATFORM_CONFIGS.find((x) => x.key === r.platform)?.label}
            </p>
          </div>
          <div className="flex items-center gap-4 md:gap-8">
            <span
              className={`${body.className} text-sm font-bold uppercase tracking-widest md:text-base`}
              style={{ color: r.status === "available" ? C.black : r.status === "taken" ? C.red : C.dim }}
            >
              {r.status}
            </span>
            <a
              href={r.url}
              target="_blank"
              rel="noreferrer"
              style={{ color: r.status === "taken" ? C.red : C.dim }}
            >
              <ExternalLink size={18} />
            </a>
          </div>
        </div>
      ))}

      {!d.loading && d.results.length === 0 && (
        <div className="px-6 py-20 text-center md:px-16">
          <p className={`${display.className} text-3xl uppercase`} style={{ color: C.dim }}>
            ENTER A USERNAME ABOVE
          </p>
        </div>
      )}

      {/* Brand Fit */}
      {d.brandFit && (
        <div className="border-b-4 border-black px-6 py-12 text-center md:px-16">
          <p className={`${display.className} text-[120px] leading-none md:text-[200px]`}>
            {d.brandFit.overall}
          </p>
          <p className={`${body.className} mt-2 text-sm font-bold uppercase tracking-[0.5em]`} style={{ color: C.red }}>
            {scoreLabel(d.brandFit.overall)} &mdash; Brand Fit
          </p>
          <div className="mx-auto mt-8 max-w-md space-y-2">
            {d.brandFit.breakdown.map((b) => (
              <div key={b.label} className="flex items-center gap-4">
                <span className={`${body.className} w-28 text-right text-xs font-bold uppercase tracking-wider`} style={{ color: C.dim }}>
                  {b.label}
                </span>
                <div className="h-6 flex-1 border-2 border-black">
                  <div className="h-full transition-all duration-500" style={{ width: `${b.value}%`, background: C.black }} />
                </div>
                <span className={`${body.className} w-10 text-xs font-bold`}>{b.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {d.suggestions.length > 0 && (
        <div className="flex gap-0 overflow-x-auto border-b-4 border-black">
          {d.suggestions.map((s) => (
            <button
              key={s}
              onClick={() => d.setUsername(s)}
              className={`${body.className} shrink-0 border-r-2 border-black px-6 py-4 text-sm font-bold uppercase tracking-wider transition hover:bg-black hover:text-white`}
            >
              @{s}
            </button>
          ))}
        </div>
      )}

      {/* History */}
      <div className="px-6 py-12 md:px-16">
        <p className={`${body.className} mb-6 text-xs font-bold uppercase tracking-[0.4em]`} style={{ color: C.dim }}>
          History
        </p>
        {d.history.length === 0 && (
          <p className={`${body.className} text-xs uppercase`} style={{ color: C.dim }}>Empty</p>
        )}
        {d.history.map((item) => (
          <div key={item.id} className="flex items-center justify-between border-b-2 border-black py-4">
            <p className={`${display.className} text-2xl uppercase md:text-4xl`}>@{item.username}</p>
            <div className="flex gap-4">
              <button onClick={() => d.viewHistoryItem(item)} className={`${body.className} flex items-center gap-1 text-xs font-bold uppercase tracking-wider transition hover:opacity-60`}>
                <Eye size={14} /> VIEW
              </button>
              <button onClick={() => d.recheckHistoryItem(item)} className={`${body.className} flex items-center gap-1 text-xs font-bold uppercase tracking-wider transition hover:opacity-60`} style={{ color: C.red }}>
                <RotateCcw size={14} /> REDO
              </button>
            </div>
          </div>
        ))}
      </div>

      {d.toast && (
        <div
          className={`${body.className} fixed bottom-0 left-0 right-0 z-50 border-t-4 px-6 py-3 text-center text-xs font-bold uppercase tracking-widest`}
          style={{ borderColor: C.black, background: d.toast.kind === "error" ? C.red : C.black, color: "#fff" }}
        >
          {d.toast.message}
        </div>
      )}
    </div>
  );
}

export default function Page4() {
  return (
    <div>
      <Hero />
      <SignedIn><Dashboard /></SignedIn>
    </div>
  );
}
