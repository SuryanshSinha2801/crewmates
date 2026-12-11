"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Tilts toward the mouse and moves a light across the card (desktop).
 * On touch it gives a soft press instead.
 */
export function Tilt({ children, className = "", max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  function set(vars: Record<string, string>) {
    const el = ref.current;
    if (!el) return;
    for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
  }

  return (
    <div
      ref={ref}
      className={`tilt ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        e.currentTarget.setAttribute("data-active", "");
        set({
          "--ry": `${(x - 0.5) * max * 2}deg`,
          "--rx": `${(0.5 - y) * max * 2}deg`,
          "--mx": `${x * 100}%`,
          "--my": `${y * 100}%`,
          "--s": "1.015",
        });
      }}
      onPointerLeave={(e) => {
        e.currentTarget.removeAttribute("data-active");
        set({ "--rx": "0deg", "--ry": "0deg", "--s": "1" });
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") set({ "--s": "0.97" });
      }}
      onPointerUp={() => set({ "--s": "1" })}
      onPointerCancel={() => set({ "--s": "1" })}
    >
      {children}
    </div>
  );
}

/** Counts up to `to` when it scrolls into view. */
export function CountUp({ to, className = "" }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = duration === 0 ? 1 : Math.min(1, (t - start) / duration);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden>{n}</span>
      <span className="sr-only">{to}</span>
    </span>
  );
}

/** Headline whose words rise into place one after another. */
export function Kinetic({ text, delay = 0, step = 0.08 }: { text: string; delay?: number; step?: number }) {
  return (
    <span aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="word" aria-hidden>
          <span style={{ animationDelay: `${delay + i * step}s` }}>{w}</span>
          {" "}
        </span>
      ))}
    </span>
  );
}
