import Link from "next/link";
import type { ReactNode } from "react";

// Every category owns one tone from the palette. The tone follows a project everywhere,
// which is what ties the site together: feed posts, explore tiles, profile grid, chats.
export type Tone = { bg: string; fg: string; soft: string; art: string; glow: string };

const TONES: Record<string, Tone> = {
  "Web App": { bg: "#542332", fg: "#f6f1e9", soft: "#e8d9c5", art: "#a44a56" , glow: "#d6a1a6" },
  "Mobile App": { bg: "#a44a56", fg: "#fbf8f3", soft: "#f6f1e9", art: "#d6a1a6" , glow: "#542332" },
  "AI / ML": { bg: "#252322", fg: "#e8d9c5", soft: "#c9b193", art: "#7e3542" , glow: "#a44a56" },
  "Hardware / IoT": { bg: "#e8d9c5", fg: "#542332", soft: "#7e3542", art: "#c9b193" , glow: "#d6a1a6" },
  "Research Paper": { bg: "#fbf8f3", fg: "#252322", soft: "#625955", art: "#e3d6c4" , glow: "#d6a1a6" },
  Game: { bg: "#160d0f", fg: "#d6a1a6", soft: "#c9b193", art: "#3d1a27" , glow: "#a44a56" },
  "Startup Idea": { bg: "#2e1520", fg: "#e8d9c5", soft: "#d6a1a6", art: "#542332" , glow: "#a44a56" },
  "Open Source": { bg: "#c9b193", fg: "#160d0f", soft: "#3d1a27", art: "#e8d9c5" , glow: "#a44a56" },
  "Hackathon Team": { bg: "#d6a1a6", fg: "#2e1520", soft: "#542332", art: "#f6f1e9" , glow: "#fbf8f3" },
  Design: { bg: "#7e3542", fg: "#f6f1e9", soft: "#e8d9c5", art: "#a44a56" , glow: "#d6a1a6" },
};
const FALLBACK: Tone = TONES["Web App"];

export function toneFor(category: string): Tone {
  return TONES[category] ?? FALLBACK;
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Generated cover art: one of six geometric motifs, picked from the project id. */
export function CoverArt({ seed, color, className = "" }: { seed: string; color: string; className?: string }) {
  const v = hash(seed) % 6;
  const common = { fill: "none", stroke: color, strokeWidth: 1.5 };
  let art: ReactNode;
  if (v === 0)
    art = [60, 90, 120, 150].map((r) => <circle key={r} cx="200" cy="40" r={r} {...common} />);
  else if (v === 1)
    art = Array.from({ length: 7 }, (_, i) => <line key={i} x1={i * 40 - 40} y1="200" x2={i * 40 + 80} y2="0" {...common} />);
  else if (v === 2)
    art = Array.from({ length: 25 }, (_, i) => (
      <circle key={i} cx={120 + (i % 5) * 24} cy={20 + Math.floor(i / 5) * 24} r="3.5" fill={color} />
    ));
  else if (v === 3)
    art = [0, 1, 2].map((i) => <rect key={i} x={110 + i * 22} y={-20 + i * 22} width="120" height="120" rx="60" {...common} />);
  else if (v === 4)
    art = [0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${100 + i * 20} 200 A ${90 - i * 18} ${90 - i * 18} 0 0 1 ${280 - i * 20} 200`} {...common} />
    ));
  else
    art = (
      <>
        <circle cx="200" cy="50" r="70" fill={color} opacity=".55" />
        <circle cx="150" cy="110" r="40" {...common} />
      </>
    );
  return (
    <svg viewBox="0 0 240 200" preserveAspectRatio="xMaxYMin slice" aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      <g className="cover-art" style={{ transformOrigin: "200px 60px" }}>
        {art}
      </g>
    </svg>
  );
}


/** Living colour field: three soft blobs drifting slowly, plus film grain. */
export function Mesh({ seed, tone, still = false }: { seed: string; tone: Tone; still?: boolean }) {
  const h = hash(seed);
  const colors = [tone.art, tone.soft, tone.glow];
  const spots = [
    [10 + (h % 50), 5 + ((h >> 3) % 30)],
    [55 + ((h >> 5) % 40), 30 + ((h >> 7) % 40)],
    [((h >> 9) % 70), 60 + ((h >> 11) % 35)],
  ];
  return (
    <div aria-hidden className="grain pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {spots.map(([x, y], i) => (
        <span
          key={i}
          className={still ? "blob blob-still" : "blob"}
          style={{
            left: `${x - 25}%`,
            top: `${y - 30}%`,
            width: "70%",
            height: "80%",
            background: colors[i],
            opacity: i === 1 ? 0.45 : 0.7,
            animationDuration: `${14 + ((h >> (i * 2)) % 9)}s`,
            animationDelay: `-${(h >> (i * 3)) % 12}s`,
            animationName: `float-${i}`,
          }}
        />
      ))}
    </div>
  );
}

/** A project's cover: tone, generated art, category and title. Used everywhere a project appears. */
export function Cover({
  id,
  title,
  category,
  size = "md",
  children,
  className = "",
}: {
  id: string;
  title: string;
  category: string;
  size?: "xs" | "sm" | "md" | "lg";
  children?: ReactNode;
  className?: string;
}) {
  const t = toneFor(category);
  const titleCls = {
    xs: "text-[13px] leading-[1.15] line-clamp-3 font-semibold",
    sm: "text-lg leading-tight line-clamp-4 font-semibold",
    md: "text-2xl leading-[1.08] line-clamp-4 font-semibold sm:text-[1.75rem]",
    lg: "text-4xl leading-[1.02] font-semibold sm:text-6xl",
  }[size];
  const pad = size === "xs" ? "p-2.5" : size === "sm" ? "p-4" : "p-5 sm:p-6";
  return (
    <div
      className={`relative isolate flex flex-col overflow-hidden ${pad} ${className}`}
      style={{ background: t.bg, color: t.fg, boxShadow: t.bg === "#fbf8f3" ? "inset 0 0 0 1px var(--line)" : undefined }}
    >
      <Mesh seed={id} tone={t} />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-40">
        <CoverArt seed={id} color={t.fg} />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={{ background: `linear-gradient(to top, ${t.bg} 8%, ${t.bg}00 60%)` }} />
      <span aria-hidden className="shine" />
      {size !== "xs" && (
        <p className="relative text-[10px] font-medium tracking-[0.18em] uppercase opacity-80" style={{ color: t.fg }}>
          {category}
        </p>
      )}
      <h3 className={`relative mt-auto ${titleCls} break-words`}>{title}</h3>
      {children && <div className="relative">{children}</div>}
    </div>
  );
}

/** Small square cover used as a chat "avatar" and in lists. */
export function CoverDot({ id, category, title, size = 48 }: { id: string; category: string; title: string; size?: number }) {
  const t = toneFor(category);
  return (
    <span
      className="relative isolate inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl font-semibold"
      style={{ width: size, height: size, background: t.bg, color: t.fg, fontSize: size * 0.36 }}
      aria-hidden
    >
      <Mesh seed={id} tone={t} still />
      <span className="relative">{title.trim()[0]?.toUpperCase()}</span>
    </span>
  );
}

/** Square grid tile linking to a project (profile grid). */
export function CoverTile({ id, title, category, badge }: { id: string; title: string; category: string; badge?: ReactNode }) {
  return (
    <Link href={`/projects/${id}`} className="group relative block aspect-square overflow-hidden" data-reveal="zoom">
      <Cover id={id} title={title} category={category} size="xs" className="h-full transition duration-500 group-hover:scale-[1.04] sm:hidden" />
      <Cover id={id} title={title} category={category} size="sm" className="hidden h-full transition duration-500 group-hover:scale-[1.04] sm:flex" />
      {badge && <span className="absolute top-2 right-2">{badge}</span>}
    </Link>
  );
}
