"use client";

import { SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { Chakra_Petch, Fira_Code } from "next/font/google";
import { CheckCircle2, ExternalLink, Eye, RotateCcw, XCircle } from "lucide-react";
import { PLATFORM_CONFIGS } from "@/lib/platforms";
import { scoreColor, scoreLabel } from "@/lib/brandFitScore";
import { useDashboard } from "@/lib/useDashboard";

const heading = Chakra_Petch({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });
const code = Fira_Code({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });

const C = {
  bg: "#0c0e14",
  surface: "#13151e",
  panel: "#1a1d28",
  border: "#252836",
  text: "#d1d5db",
  dim: "#6b7280",
  indigo: "#818cf8",
  green: "#34d399",
  red: "#f87171",
  cyan: "#67e8f9",
};

function Hero() {
  return (
    <div className="relative flex min-h-screen items-center" style={{ background: C.bg }}>
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage: `radial-gradient(${C.indigo} 1px, transparent 1px)`, backgroundSize: "24px 24px" }}
      />
      <div className="relative mx-auto max-w-5xl px-6 md:px-12">
        <div className={`${code.className} inline-block rounded-md border px-3 py-1 text-[10px] tracking-wider`} style={{ borderColor: C.border, color: C.indigo }}>
          v2.0 — MISSION CONTROL
        </div>
        <h1 className={`${heading.className} mt-6 text-5xl font-bold leading-tight md:text-7xl`} style={{ color: "#fff" }}>
          Command your<br />
          <span style={{ color: C.indigo }}>digital presence.</span>
        </h1>
        <p className={`${code.className} mt-5 max-w-lg text-sm leading-relaxed`} style={{ color: C.dim }}>
          Dense, real-time overview of username availability across every major platform. Built for operators.
        </p>
        <SignedOut>
          <SignInButton mode="modal">
            <button
              className={`${heading.className} mt-8 rounded-lg px-6 py-3 text-sm font-bold tracking-wider text-white transition hover:brightness-110`}
              style={{ background: C.indigo }}
            >
              LAUNCH DASHBOARD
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
    <div className="flex min-h-screen" style={{ background: C.bg, color: C.text }}>
      {/* Sidebar */}
      <aside className="hidden w-[220px] shrink-0 flex-col border-r p-4 md:flex" style={{ borderColor: C.border, background: C.surface }}>
        <p className={`${heading.className} mb-6 text-xs font-bold tracking-widest`} style={{ color: C.indigo }}>
          CROSSCLAIM
        </p>

        <p className={`${code.className} mb-2 text-[10px] uppercase tracking-wider`} style={{ color: C.dim }}>Platforms</p>
        <div className="mb-6 space-y-0.5">
          {PLATFORM_CONFIGS.map((p) => {
            const on = d.platforms.includes(p.key);
            const Icon = p.icon;
            return (
              <button
                key={p.key}
                onClick={() => d.setPlatforms(on ? d.platforms.filter((k) => k !== p.key) : [...d.platforms, p.key])}
                disabled={d.loading}
                className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-xs transition"
                style={{ background: on ? C.panel : "transparent", color: on ? C.text : C.dim }}
              >
                <Icon size={12} />
                {p.label}
              </button>
            );
          })}
        </div>

        <p className={`${code.className} mb-2 text-[10px] uppercase tracking-wider`} style={{ color: C.dim }}>History</p>
        <div className="flex-1 space-y-1 overflow-y-auto">
          {d.history.length === 0 && <p className="text-[10px]" style={{ color: C.dim }}>Empty</p>}
          {d.history.map((item) => (
            <div key={item.id} className="rounded px-2 py-1.5" style={{ background: C.panel }}>
              <p className="text-xs font-bold" style={{ color: C.indigo }}>@{item.username}</p>
              <div className="mt-1 flex gap-2">
                <button onClick={() => d.viewHistoryItem(item)} className="text-[10px] transition hover:underline" style={{ color: C.text }}>
                  <Eye size={9} className="mr-0.5 inline" /> view
                </button>
                <button onClick={() => d.recheckHistoryItem(item)} className="text-[10px] transition hover:underline" style={{ color: C.cyan }}>
                  <RotateCcw size={9} className="mr-0.5 inline" /> redo
                </button>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        {/* Search bar */}
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="flex flex-1 items-center rounded-lg border px-3" style={{ borderColor: C.border, background: C.surface }}>
            <span className={`${code.className} text-sm`} style={{ color: C.indigo }}>@</span>
            <input
              className={`${code.className} flex-1 bg-transparent px-2 py-2.5 text-sm outline-none`}
              style={{ color: C.text }}
              placeholder="username"
              value={d.username}
              onChange={(e) => d.setUsername(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") void d.runCheck(); }}
              disabled={d.loading}
            />
          </div>
          <button
            disabled={d.loading || d.username.trim().length < 3}
            onClick={() => void d.runCheck()}
            className={`${heading.className} rounded-lg px-5 py-2.5 text-xs font-bold tracking-wider text-white transition hover:brightness-110 disabled:opacity-40`}
            style={{ background: C.indigo }}
          >
            {d.loading ? "SCANNING..." : "CHECK"}
          </button>
        </div>

        {/* Stats strip */}
        <div className="mt-4 grid grid-cols-4 gap-2">
          {[
            { label: "Checked", val: d.results.length, color: C.indigo },
            { label: "Available", val: d.results.filter((r) => r.status === "available").length, color: C.green },
            { label: "Taken", val: d.unavailableCount, color: C.red },
            { label: "Score", val: d.brandFit?.overall ?? "—", color: C.cyan },
          ].map((s) => (
            <div key={s.label} className="rounded-lg border p-3 text-center" style={{ borderColor: C.border, background: C.surface }}>
              <p className={`${heading.className} text-xl font-bold`} style={{ color: s.color }}>{s.val}</p>
              <p className={`${code.className} text-[10px]`} style={{ color: C.dim }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Results table */}
        <div className="mt-4 rounded-lg border" style={{ borderColor: C.border, background: C.surface }}>
          <div className={`${code.className} flex items-center border-b px-4 py-2 text-[10px] uppercase tracking-wider`} style={{ borderColor: C.border, color: C.dim }}>
            <span className="w-8">#</span>
            <span className="flex-1">Platform</span>
            <span className="w-24 text-center">Status</span>
            <span className="w-12 text-right">Link</span>
          </div>
          {d.loading && d.pendingPlatforms.length > 0 && d.results.length === 0 && (
            d.pendingPlatforms.map((pk, i) => (
              <div key={pk} className={`${code.className} flex items-center border-b px-4 py-2.5 text-xs`} style={{ borderColor: C.border }}>
                <span className="w-8" style={{ color: C.dim }}>{i + 1}</span>
                <span className="flex-1">{pk}</span>
                <span className="w-24 text-center">
                  <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: C.indigo }} />
                </span>
                <span className="w-12" />
              </div>
            ))
          )}
          {d.results.map((r, i) => (
            <div key={r.platform} className={`${code.className} flex items-center border-b px-4 py-2.5 text-xs`} style={{ borderColor: C.border }}>
              <span className="w-8" style={{ color: C.dim }}>{i + 1}</span>
              <span className="flex flex-1 items-center gap-2">
                {(() => { const Icon = PLATFORM_CONFIGS.find((x) => x.key === r.platform)?.icon; return Icon ? <Icon size={13} style={{ color: C.indigo }} /> : null; })()}
                {PLATFORM_CONFIGS.find((x) => x.key === r.platform)?.label}
              </span>
              <span className="flex w-24 items-center justify-center gap-1">
                {r.status === "available"
                  ? <><CheckCircle2 size={11} style={{ color: C.green }} /><span style={{ color: C.green }}>avail</span></>
                  : r.status === "taken"
                    ? <><XCircle size={11} style={{ color: C.red }} /><span style={{ color: C.red }}>taken</span></>
                    : <span style={{ color: C.dim }}>error</span>}
              </span>
              <span className="w-12 text-right">
                <a href={r.url} target="_blank" rel="noreferrer" style={{ color: C.dim }} className="transition hover:opacity-70">
                  <ExternalLink size={11} />
                </a>
              </span>
            </div>
          ))}
          {!d.loading && d.results.length === 0 && (
            <div className={`${code.className} px-4 py-6 text-center text-xs`} style={{ color: C.dim }}>
              Enter a username and run a check.
            </div>
          )}
        </div>

        {/* Brand Fit detail */}
        {d.brandFit && (
          <div className="mt-4 rounded-lg border p-4" style={{ borderColor: C.border, background: C.surface }}>
            <p className={`${code.className} mb-3 text-[10px] uppercase tracking-wider`} style={{ color: C.dim }}>Brand Fit Analysis</p>
            <div className="flex items-center gap-6">
              <div className="text-center">
                <p className={`${heading.className} text-4xl font-bold`} style={{ color: scoreColor(d.brandFit.overall) }}>
                  {d.brandFit.overall}
                </p>
                <p className={`${code.className} mt-1 text-[10px] font-bold uppercase`} style={{ color: scoreColor(d.brandFit.overall) }}>
                  {scoreLabel(d.brandFit.overall)}
                </p>
              </div>
              <div className="flex-1 space-y-2">
                {d.brandFit.breakdown.map((b) => (
                  <div key={b.label}>
                    <div className={`${code.className} flex justify-between text-[10px]`}>
                      <span style={{ color: C.dim }}>{b.label}</span>
                      <span>{b.value}%</span>
                    </div>
                    <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full" style={{ background: C.panel }}>
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${b.value}%`, background: C.indigo }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Suggestions */}
        {d.suggestions.length > 0 && (
          <div className="mt-4 rounded-lg border p-4" style={{ borderColor: C.border, background: C.surface }}>
            <p className={`${code.className} mb-2 text-[10px] uppercase tracking-wider`} style={{ color: C.dim }}>Suggestions</p>
            <div className="flex flex-wrap gap-2">
              {d.suggestions.map((s) => (
                <button key={s} onClick={() => d.setUsername(s)} className={`${code.className} rounded border px-3 py-1 text-xs transition hover:border-[${C.indigo}]`} style={{ borderColor: C.border, color: C.cyan }}>
                  @{s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mobile history */}
        <div className="mt-4 rounded-lg border p-4 md:hidden" style={{ borderColor: C.border, background: C.surface }}>
          <p className={`${code.className} mb-2 text-[10px] uppercase tracking-wider`} style={{ color: C.dim }}>History</p>
          {d.history.map((item) => (
            <div key={item.id} className="flex items-center justify-between border-b py-2" style={{ borderColor: C.border }}>
              <span className={`${code.className} text-xs font-bold`} style={{ color: C.indigo }}>@{item.username}</span>
              <div className="flex gap-2">
                <button onClick={() => d.viewHistoryItem(item)} className="text-[10px]" style={{ color: C.text }}><Eye size={10} /></button>
                <button onClick={() => d.recheckHistoryItem(item)} className="text-[10px]" style={{ color: C.cyan }}><RotateCcw size={10} /></button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {d.toast && (
        <div
          className={`${code.className} fixed bottom-4 right-4 z-50 rounded-lg border px-4 py-2 text-xs`}
          style={{ background: C.surface, borderColor: d.toast.kind === "error" ? C.red : C.indigo, color: d.toast.kind === "error" ? C.red : C.text }}
        >
          {d.toast.message}
        </div>
      )}
    </div>
  );
}

export default function Page3() {
  return (
    <div style={{ background: C.bg, color: C.text }}>
      <Hero />
      <SignedIn><Dashboard /></SignedIn>
    </div>
  );
}
