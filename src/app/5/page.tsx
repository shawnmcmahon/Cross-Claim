"use client";

import { SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import { CheckCircle2, ExternalLink, Eye, RotateCcw, XCircle } from "lucide-react";
import { PLATFORM_CONFIGS } from "@/lib/platforms";
import { scoreColor, scoreLabel } from "@/lib/brandFitScore";
import { useDashboard } from "@/lib/useDashboard";

const heading = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "600", "700", "800"], display: "swap" });
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });

const C = {
  bg: "#0f0b2e",
  card: "rgba(255,255,255,0.06)",
  glass: "rgba(255,255,255,0.08)",
  border: "rgba(255,255,255,0.08)",
  text: "#e8e4f0",
  dim: "#7c739a",
  purple: "#a78bfa",
  pink: "#f472b6",
  green: "#6ee7b7",
  red: "#fca5a5",
  cyan: "#67e8f9",
};

const grad = "linear-gradient(135deg, #4f46e5 0%, #7c3aed 40%, #a855f7 70%, #ec4899 100%)";

function Hero() {
  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-6"
      style={{ background: C.bg }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 80% 50% at 50% -20%, rgba(139,92,246,0.25) 0%, transparent 70%),
                       radial-gradient(ellipse 60% 40% at 80% 80%, rgba(236,72,153,0.15) 0%, transparent 60%),
                       radial-gradient(ellipse 50% 50% at 20% 60%, rgba(79,70,229,0.15) 0%, transparent 60%)`,
        }}
      />
      <div className="relative text-center">
        <div
          className={`${sans.className} mx-auto inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-semibold tracking-wider`}
          style={{ background: C.glass, color: C.purple, border: `1px solid ${C.border}` }}
        >
          CROSSCLAIM
        </div>
        <h1 className={`${heading.className} mt-8 text-5xl font-extrabold leading-tight md:text-7xl lg:text-8xl`} style={{ color: "#fff" }}>
          Your perfect
          <br />
          <span style={{ background: grad, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            username awaits.
          </span>
        </h1>
        <p className={`${sans.className} mx-auto mt-6 max-w-md text-base leading-relaxed`} style={{ color: C.dim }}>
          Search once. See every platform. Get smart alternatives and brand scoring.
        </p>
        <SignedOut>
          <SignInButton mode="modal">
            <button
              className={`${sans.className} mt-10 rounded-2xl px-8 py-4 text-sm font-bold text-white shadow-[0_0_40px_rgba(139,92,246,0.3)] transition hover:shadow-[0_0_60px_rgba(139,92,246,0.4)]`}
              style={{ background: grad }}
            >
              Start searching
            </button>
          </SignInButton>
        </SignedOut>
        <SignedIn>
          <p className={`${sans.className} mt-10 text-sm`} style={{ color: C.dim }}>Scroll down to your dashboard &darr;</p>
        </SignedIn>
      </div>
    </div>
  );
}

function Dashboard() {
  const d = useDashboard();

  const card = (extra?: string) =>
    `rounded-2xl border p-4 backdrop-blur-md ${extra ?? ""}`;
  const cardStyle = { background: C.card, borderColor: C.border };

  return (
    <div className="px-4 py-10 md:px-8" style={{ background: C.bg, color: C.text }}>
      <div className="mx-auto max-w-6xl">
        {/* Bento grid */}
        <div className="grid gap-3 md:grid-cols-4 md:grid-rows-[auto]">

          {/* Search - spans 3 cols */}
          <div className={card("md:col-span-3")} style={cardStyle}>
            <label className={`${sans.className} text-[10px] font-semibold uppercase tracking-wider`} style={{ color: C.dim }}>Username</label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <div className="flex flex-1 items-center rounded-xl border px-3" style={{ borderColor: C.border, background: "rgba(0,0,0,0.3)" }}>
                <span style={{ color: C.purple }}>@</span>
                <input
                  className={`${heading.className} w-full bg-transparent px-2 py-2.5 text-lg outline-none`}
                  style={{ color: C.text }}
                  placeholder="yourbrand"
                  value={d.username}
                  onChange={(e) => d.setUsername(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") void d.runCheck(); }}
                  disabled={d.loading}
                />
              </div>
              <button
                disabled={d.loading || d.username.trim().length < 3}
                onClick={() => void d.runCheck()}
                className={`${sans.className} rounded-xl px-6 py-2.5 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-40`}
                style={{ background: grad }}
              >
                {d.loading ? "Scanning..." : "Search"}
              </button>
            </div>
          </div>

          {/* Brand Fit - 1 col, spans 2 rows */}
          <div className={card("md:row-span-2 flex flex-col items-center justify-center text-center")} style={cardStyle}>
            {d.brandFit ? (
              <>
                <div className="relative mb-2">
                  <svg viewBox="0 0 80 80" width={100} height={100}>
                    <circle cx="40" cy="40" r="34" fill="none" stroke={C.border} strokeWidth="4" />
                    <circle cx="40" cy="40" r="34" fill="none" stroke="url(#bento-grad)" strokeWidth="4" strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 34}`}
                      strokeDashoffset={`${2 * Math.PI * 34 * (1 - d.brandFit.overall / 100)}`}
                      transform="rotate(-90 40 40)"
                      style={{ transition: "stroke-dashoffset 0.8s ease", filter: "drop-shadow(0 0 8px rgba(139,92,246,0.4))" }}
                    />
                    <defs><linearGradient id="bento-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#4f46e5" /><stop offset="100%" stopColor="#ec4899" /></linearGradient></defs>
                    <text x="40" y="40" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="20" fontWeight="800" fontFamily="var(--font-heading)">{d.brandFit.overall}</text>
                  </svg>
                </div>
                <p className={`${sans.className} text-xs font-bold`} style={{ color: scoreColor(d.brandFit.overall) }}>
                  {scoreLabel(d.brandFit.overall)}
                </p>
                <p className={`${sans.className} mt-0.5 text-[10px]`} style={{ color: C.dim }}>Brand Fit</p>
                <div className="mt-3 w-full space-y-1.5">
                  {d.brandFit.breakdown.map((b) => (
                    <div key={b.label}>
                      <div className={`${sans.className} flex justify-between text-[10px]`}>
                        <span style={{ color: C.dim }}>{b.label}</span>
                        <span>{b.value}%</span>
                      </div>
                      <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${b.value}%`, background: grad }} />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className={`${sans.className} text-xs`} style={{ color: C.dim }}>Score appears after search</p>
            )}
          </div>

          {/* Platforms - spans 3 cols */}
          <div className={card("md:col-span-3")} style={cardStyle}>
            <p className={`${sans.className} mb-2 text-[10px] font-semibold uppercase tracking-wider`} style={{ color: C.dim }}>Platforms</p>
            <div className="flex flex-wrap gap-1.5">
              {PLATFORM_CONFIGS.map((p) => {
                const on = d.platforms.includes(p.key);
                const Icon = p.icon;
                return (
                  <button
                    key={p.key}
                    onClick={() => d.setPlatforms(on ? d.platforms.filter((k) => k !== p.key) : [...d.platforms, p.key])}
                    disabled={d.loading}
                    className={`${sans.className} inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-medium transition`}
                    style={{
                      borderColor: on ? C.purple : C.border,
                      background: on ? "rgba(167,139,250,0.12)" : "transparent",
                      color: on ? C.purple : C.dim,
                    }}
                  >
                    <Icon size={12} /> {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results - individual cards per platform, spans 3 cols */}
          <div className="md:col-span-3">
            {d.loading && d.pendingPlatforms.length > 0 && d.results.length === 0 && (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {d.pendingPlatforms.map((pk) => {
                  const Icon = PLATFORM_CONFIGS.find((x) => x.key === pk)?.icon;
                  return (
                    <div key={pk} className={card("flex items-center gap-3")} style={cardStyle}>
                      {Icon && <Icon size={16} style={{ color: C.purple }} />}
                      <span className={`${sans.className} flex-1 text-sm`} style={{ color: C.dim }}>{pk}</span>
                      <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: C.purple }} />
                    </div>
                  );
                })}
              </div>
            )}
            {d.results.length > 0 && (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {d.results.map((r) => {
                  const p = PLATFORM_CONFIGS.find((x) => x.key === r.platform);
                  const Icon = p?.icon;
                  return (
                    <div key={r.platform} className={card("flex items-center gap-3")} style={cardStyle}>
                      {Icon && <Icon size={16} style={{ color: C.purple }} />}
                      <span className={`${sans.className} flex-1 text-sm font-medium`}>{p?.label}</span>
                      <div className="flex items-center gap-2">
                        {r.status === "available"
                          ? <span className="flex items-center gap-1 text-xs font-bold" style={{ color: C.green }}><CheckCircle2 size={12} /> Free</span>
                          : r.status === "taken"
                            ? <span className="flex items-center gap-1 text-xs font-bold" style={{ color: C.red }}><XCircle size={12} /> Taken</span>
                            : <span className="text-xs" style={{ color: C.dim }}>Error</span>}
                        <a href={r.url} target="_blank" rel="noreferrer" style={{ color: C.dim }} className="transition hover:opacity-70">
                          <ExternalLink size={11} />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {!d.loading && d.results.length === 0 && (
              <div className={card("py-10 text-center")} style={cardStyle}>
                <p className={`${sans.className} text-sm`} style={{ color: C.dim }}>Search for a username to see results</p>
              </div>
            )}
          </div>

          {/* History - 1 col */}
          <div className={card()} style={cardStyle}>
            <p className={`${sans.className} mb-2 text-[10px] font-semibold uppercase tracking-wider`} style={{ color: C.dim }}>History</p>
            <div className="space-y-2">
              {d.history.length === 0 && <p className={`${sans.className} text-[10px]`} style={{ color: C.dim }}>No searches yet.</p>}
              {d.history.map((item) => (
                <div key={item.id} className="rounded-xl p-2" style={{ background: "rgba(0,0,0,0.2)" }}>
                  <p className={`${sans.className} text-xs font-bold`} style={{ color: C.purple }}>@{item.username}</p>
                  <p className={`${sans.className} mt-0.5 text-[10px]`} style={{ color: C.dim }}>
                    {new Date(item.checkedAt).toLocaleDateString()}
                  </p>
                  <div className="mt-1.5 flex gap-1.5">
                    <button
                      onClick={() => d.viewHistoryItem(item)}
                      className={`${sans.className} flex flex-1 items-center justify-center gap-1 rounded-lg border py-1 text-[10px] font-medium transition hover:opacity-80`}
                      style={{ borderColor: C.border, color: C.text }}
                    >
                      <Eye size={9} /> View
                    </button>
                    <button
                      onClick={() => d.recheckHistoryItem(item)}
                      className={`${sans.className} flex flex-1 items-center justify-center gap-1 rounded-lg border py-1 text-[10px] font-medium transition hover:opacity-80`}
                      style={{ borderColor: C.border, color: C.cyan }}
                    >
                      <RotateCcw size={9} /> Redo
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Suggestions - spans 3 cols */}
          {d.suggestions.length > 0 && (
            <div className={card("md:col-span-3")} style={cardStyle}>
              <p className={`${sans.className} mb-2 text-[10px] font-semibold uppercase tracking-wider`} style={{ color: C.dim }}>Alternatives</p>
              <div className="flex flex-wrap gap-2">
                {d.suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => d.setUsername(s)}
                    className={`${sans.className} rounded-xl border px-4 py-1.5 text-sm font-medium transition hover:opacity-80`}
                    style={{ borderColor: C.border, color: C.cyan }}
                  >
                    @{s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {d.toast && (
        <div
          className={`${sans.className} fixed bottom-5 right-5 z-50 rounded-2xl border px-5 py-3 text-xs backdrop-blur-md`}
          style={{ background: C.card, borderColor: d.toast.kind === "error" ? C.red : C.purple, color: d.toast.kind === "error" ? C.red : C.text }}
        >
          {d.toast.message}
        </div>
      )}
    </div>
  );
}

export default function Page5() {
  return (
    <div style={{ background: C.bg, color: C.text }}>
      <Hero />
      <SignedIn><Dashboard /></SignedIn>
    </div>
  );
}
