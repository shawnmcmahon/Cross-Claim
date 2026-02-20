"use client";

import { SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { IBM_Plex_Mono } from "next/font/google";
import { CheckCircle2, ExternalLink, Eye, RotateCcw, XCircle } from "lucide-react";
import { PLATFORM_CONFIGS } from "@/lib/platforms";
import { scoreLabel } from "@/lib/brandFitScore";
import { useDashboard } from "@/lib/useDashboard";

const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });

const C = {
  bg: "#0d1117",
  fg: "#00ff41",
  red: "#ff6b6b",
  dim: "#484f58",
  text: "#c9d1d9",
  border: "#21262d",
  cyan: "#58a6ff",
};

function Hero() {
  return (
    <div className="relative min-h-[70vh] flex flex-col justify-center px-6 md:px-12" style={{ background: C.bg }}>
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 2px, ${C.fg} 2px, ${C.fg} 3px)`,
          backgroundSize: "100% 4px",
        }}
      />
      <div className="relative mx-auto w-full max-w-[700px]">
        <pre className="text-xs leading-relaxed md:text-sm" style={{ color: C.dim }}>
{`╔══════════════════════════════════════════════════╗
║  CROSSCLAIM v2.0 — username availability engine  ║
╚══════════════════════════════════════════════════╝`}
        </pre>
        <div className="mt-8" style={{ color: C.fg }}>
          <p className="text-sm">$ crossclaim --about</p>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: C.text }}>
            Check username availability across 10+ platforms<br />
            in a single command. Cached results. Smart suggestions.<br />
            Brand fit scoring.
          </p>
        </div>
        <div className="mt-8" style={{ color: C.fg }}>
          <p className="text-sm">$ crossclaim --auth</p>
        </div>
        <SignedOut>
          <div className="mt-3">
            <p className="text-sm" style={{ color: C.text }}>
              Authentication required. Initialize session to continue.
            </p>
            <SignInButton mode="modal">
              <button
                className="mt-4 border px-6 py-2 text-sm font-bold tracking-wider transition hover:bg-[#00ff41] hover:text-black"
                style={{ borderColor: C.fg, color: C.fg }}
              >
                $ LOGIN
              </button>
            </SignInButton>
          </div>
        </SignedOut>
        <SignedIn>
          <p className="mt-3 text-sm" style={{ color: C.fg }}>
            Session active. Scroll down to access terminal.<span className="animate-pulse">_</span>
          </p>
        </SignedIn>
      </div>
    </div>
  );
}

function Terminal() {
  const d = useDashboard();

  return (
    <div className="px-6 py-12 md:px-12" style={{ background: C.bg }}>
      <div
        className="mx-auto w-full max-w-[700px] border p-6 md:p-8"
        style={{ borderColor: C.border, background: "#010409" }}
      >
        {/* Prompt */}
        <div className="mb-6">
          <p className="text-xs" style={{ color: C.dim }}>user@crossclaim ~ $</p>
          <div className="mt-2 flex items-center gap-0 border-b" style={{ borderColor: C.border }}>
            <span style={{ color: C.fg }}>check @</span>
            <input
              className="flex-1 bg-transparent py-2 outline-none"
              style={{ color: C.fg, caretColor: C.fg }}
              placeholder="username"
              value={d.username}
              onChange={(e) => d.setUsername(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") void d.runCheck(); }}
              disabled={d.loading}
            />
            <span className="animate-pulse" style={{ color: C.fg }}>_</span>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              disabled={d.loading || d.username.trim().length < 3}
              onClick={() => void d.runCheck()}
              className="border px-4 py-1.5 text-xs font-bold tracking-wider transition hover:bg-[#00ff41] hover:text-black disabled:opacity-30"
              style={{ borderColor: C.fg, color: C.fg }}
            >
              {d.loading ? "SCANNING..." : "EXECUTE"}
            </button>
            <button
              onClick={() => void d.runCheck(undefined, undefined, { forceRefresh: true })}
              disabled={d.loading}
              className="border px-4 py-1.5 text-xs tracking-wider transition hover:opacity-80 disabled:opacity-30"
              style={{ borderColor: C.border, color: C.dim }}
            >
              --force
            </button>
          </div>
        </div>

        {/* Platform flags */}
        <div className="mb-6">
          <p className="mb-2 text-xs" style={{ color: C.dim }}>--platforms</p>
          <div className="flex flex-wrap gap-1">
            {PLATFORM_CONFIGS.map((p) => {
              const on = d.platforms.includes(p.key);
              return (
                <button
                  key={p.key}
                  onClick={() => d.setPlatforms(on ? d.platforms.filter((k) => k !== p.key) : [...d.platforms, p.key])}
                  disabled={d.loading}
                  className="px-2 py-0.5 text-xs transition"
                  style={{ color: on ? C.fg : C.dim, textDecoration: on ? "none" : "line-through" }}
                >
                  {p.key}
                </button>
              );
            })}
          </div>
        </div>

        {/* Output */}
        {d.loading && (
          <div className="mb-4 space-y-1">
            {d.pendingPlatforms.map((pk) => (
              <p key={pk} className="text-xs" style={{ color: C.dim }}>
                <span className="animate-pulse">&#9608;</span> checking {pk}...
              </p>
            ))}
          </div>
        )}

        {d.results.length > 0 && (
          <div className="mb-6">
            <p className="mb-2 text-xs" style={{ color: C.dim }}>
              --- results ({d.results.length} platforms) ---
            </p>
            {d.results.map((r) => (
              <div key={r.platform} className="flex items-center justify-between border-b py-1.5 text-xs" style={{ borderColor: C.border }}>
                <div className="flex items-center gap-2">
                  {r.status === "available"
                    ? <CheckCircle2 size={11} style={{ color: C.fg }} />
                    : <XCircle size={11} style={{ color: r.status === "taken" ? C.red : C.dim }} />}
                  <span style={{ color: C.text }}>{r.platform.padEnd(12)}</span>
                  <span className="font-bold" style={{ color: r.status === "available" ? C.fg : r.status === "taken" ? C.red : C.dim }}>
                    {r.status}
                  </span>
                </div>
                <a href={r.url} target="_blank" rel="noreferrer" style={{ color: C.cyan }}>
                  <ExternalLink size={10} />
                </a>
              </div>
            ))}
          </div>
        )}

        {/* Brand Fit */}
        {d.brandFit && (
          <div className="mb-6">
            <p className="mb-2 text-xs" style={{ color: C.dim }}>--- brand fit analysis ---</p>
            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold" style={{ color: C.fg }}>{d.brandFit.overall}</span>
              <div className="space-y-0.5 text-xs">
                <p style={{ color: C.fg }}>{scoreLabel(d.brandFit.overall)}</p>
                {d.brandFit.breakdown.map((b) => (
                  <p key={b.label} style={{ color: C.dim }}>
                    {b.label.toLowerCase().padEnd(14)}{" "}
                    <span style={{ color: C.fg }}>{"█".repeat(Math.round(b.value / 5))}</span>
                    <span style={{ color: C.border }}>{"░".repeat(20 - Math.round(b.value / 5))}</span>
                    {" "}{b.value}%
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Suggestions */}
        {d.suggestions.length > 0 && (
          <div className="mb-6">
            <p className="mb-2 text-xs" style={{ color: C.dim }}>--- suggestions ---</p>
            {d.suggestions.map((s) => (
              <button key={s} onClick={() => d.setUsername(s)} className="mr-2 text-xs transition hover:underline" style={{ color: C.cyan }}>
                @{s}
              </button>
            ))}
          </div>
        )}

        {/* History */}
        <div>
          <p className="mb-2 text-xs" style={{ color: C.dim }}>--- history ---</p>
          {d.history.length === 0 && <p className="text-xs" style={{ color: C.dim }}>empty</p>}
          {d.history.map((item) => (
            <div key={item.id} className="flex items-center justify-between border-b py-1.5 text-xs" style={{ borderColor: C.border }}>
              <span style={{ color: C.fg }}>@{item.username}</span>
              <div className="flex gap-3">
                <button onClick={() => d.viewHistoryItem(item)} className="flex items-center gap-1 transition hover:underline" style={{ color: C.text }}>
                  <Eye size={10} /> view
                </button>
                <button onClick={() => d.recheckHistoryItem(item)} className="flex items-center gap-1 transition hover:underline" style={{ color: C.cyan }}>
                  <RotateCcw size={10} /> recheck
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {d.toast && (
        <div
          className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 border px-4 py-2 text-xs"
          style={{ background: "#010409", borderColor: d.toast.kind === "error" ? C.red : C.fg, color: d.toast.kind === "error" ? C.red : C.fg }}
        >
          [{d.toast.kind}] {d.toast.message}
        </div>
      )}
    </div>
  );
}

export default function Page1() {
  return (
    <div className={mono.className} style={{ background: C.bg, color: C.text }}>
      <Hero />
      <SignedIn><Terminal /></SignedIn>
    </div>
  );
}
