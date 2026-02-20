import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";

const font = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  display: "swap",
});

const designs = [
  { path: "/1", name: "Terminal", desc: "CLI emulator. Monospace. Phosphor green on black.", bg: "#0d1117", fg: "#00ff41" },
  { path: "/2", name: "Atelier", desc: "Ultra-minimal luxury. Serif. Cream and gold.", bg: "#f8f6f3", fg: "#1a1a1a" },
  { path: "/3", name: "Mission Control", desc: "Dense sidebar dashboard. Dark with indigo accents.", bg: "#0c0e14", fg: "#818cf8" },
  { path: "/4", name: "Billboard", desc: "Oversized brutalist. Massive type. Black, white, red.", bg: "#fafafa", fg: "#000000" },
  { path: "/5", name: "Bento", desc: "Mixed-size card grid. Aurora pastel gradients.", bg: "#1e1b4b", fg: "#c4b5fd" },
];

export default function GalleryPage() {
  return (
    <div className={`${font.className} min-h-screen bg-[#08080a] px-6 py-16 text-white md:px-12 md:py-24`}>
      <div className="mx-auto max-w-5xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-neutral-500">CrossClaim</p>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight md:text-6xl">
          Five experiences.
          <br />
          <span className="text-neutral-500">One tool.</span>
        </h1>
        <p className="mt-4 max-w-lg text-base text-neutral-400">
          Each design is a complete, standalone username checker with its own visual system, layout, and personality. Pick one.
        </p>

        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {designs.map((d, i) => (
            <Link
              key={d.path}
              href={d.path}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-800 p-6 transition-all duration-300 hover:border-neutral-600 hover:shadow-[0_0_40px_rgba(255,255,255,0.04)]"
              style={{ background: d.bg, minHeight: 220 }}
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-widest opacity-40" style={{ color: d.fg }}>
                  Design {i + 1}
                </span>
                <h2 className="mt-2 text-2xl font-bold" style={{ color: d.fg }}>{d.name}</h2>
                <p className="mt-2 text-sm leading-relaxed opacity-60" style={{ color: d.fg }}>{d.desc}</p>
              </div>
              <div className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ color: d.fg }}>
                Enter &rarr;
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
