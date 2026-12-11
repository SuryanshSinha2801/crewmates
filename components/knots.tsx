// Brand mark and the small dot meter used for skill matches and team size.

export function LogoMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  // Three people around one table: a crew.
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden className={className}>
      <rect width="32" height="32" rx="9" fill="currentColor" />
      <circle cx="16" cy="9.5" r="3" fill="var(--ivory)" />
      <circle cx="9.5" cy="20.5" r="3" fill="var(--rose)" />
      <circle cx="22.5" cy="20.5" r="3" fill="var(--sand)" />
    </svg>
  );
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${light ? "text-ivory" : "text-oxblood"}`}>
      <LogoMark size={28} className={light ? "text-wine" : "text-oxblood"} />
      <span className="text-[1.3rem] font-semibold tracking-[-0.04em]">crewmates</span>
    </span>
  );
}

/** A row of dots, `filled` of `total` filled. Always paired with text. */
export function Knots({
  total,
  filled,
  tone = "light",
  size = "md",
}: {
  total: number;
  filled: number;
  tone?: "light" | "dark";
  size?: "sm" | "md";
}) {
  const n = Math.max(1, Math.min(total, 20));
  const d = size === "sm" ? 7 : 9;
  const on = tone === "dark" ? "bg-ivory" : "bg-wine";
  const off = tone === "dark" ? "border-ivory/40" : "border-line";
  return (
    <span aria-hidden className="inline-flex shrink-0 items-center gap-[3px]">
      {Array.from({ length: n }, (_, i) => (
        <span
          key={i}
          className={`rounded-full ${i < filled ? on : `border ${off}`}`}
          style={{ width: d, height: d }}
        />
      ))}
    </span>
  );
}
