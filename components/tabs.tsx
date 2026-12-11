"use client";

import { useId, useState, type ReactNode } from "react";

/** Accessible tabs. Panels are rendered on the server and passed in. */
export function Tabs({ tabs }: { tabs: { label: string; icon?: ReactNode; panel: ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const id = useId();

  function onKey(e: React.KeyboardEvent, i: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = (i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  return (
    <div>
      <div role="tablist" className="flex border-t border-line sm:justify-center">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            id={`${id}-tab-${i}`}
            role="tab"
            type="button"
            aria-selected={active === i}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
            className={`-mt-px flex flex-1 items-center justify-center gap-2 border-t-2 py-3.5 text-[13px] font-semibold tracking-wide uppercase transition sm:flex-none sm:px-8 ${
              active === i ? "border-charcoal text-charcoal" : "border-transparent text-muted hover:text-charcoal"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.label} id={`${id}-panel-${i}`} role="tabpanel" aria-labelledby={`${id}-tab-${i}`} hidden={active !== i}>
          {t.panel}
        </div>
      ))}
    </div>
  );
}
