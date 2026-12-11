// Brand mark and the small dot meter used for skill matches and team size.

import Image from "next/image";
import appLogo from "@/assets/logo-small-round.png";
import fullLogo from "@/assets/Crewmates_ Find, Join, Build.png";

export function LogoMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return <Image src={appLogo} alt="" aria-hidden width={size} height={size} className={`rounded-full object-cover ${className}`} />;
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className={`inline-flex h-12 w-48 overflow-hidden rounded-xl bg-ivory ${light ? "ring-1 ring-ivory/20" : ""}`}>
      <Image
        src={fullLogo}
        alt=""
        aria-hidden
        width={1536}
        height={1024}
        sizes="192px"
        className="h-full w-full object-cover"
      />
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
