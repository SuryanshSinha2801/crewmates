import type { ReactNode } from "react";

export function PageShell({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      {children}
    </section>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        {hint && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

export const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

export const buttonClass =
  "inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60";

export const secondaryButtonClass =
  "inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50";

export function Notice({ kind = "error", children }: { kind?: "error" | "info"; children: ReactNode }) {
  const style =
    kind === "error" ? "bg-red-50 text-red-700 border-red-200" : "bg-indigo-50 text-indigo-800 border-indigo-200";
  return (
    <p role={kind === "error" ? "alert" : "status"} className={`rounded-lg border px-3 py-2 text-sm ${style}`}>
      {children}
    </p>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-amber-50 text-amber-800 border-amber-200",
    accepted: "bg-emerald-50 text-emerald-800 border-emerald-200",
    declined: "bg-slate-100 text-slate-600 border-slate-200",
    recruiting: "bg-emerald-50 text-emerald-800 border-emerald-200",
    in_progress: "bg-indigo-50 text-indigo-800 border-indigo-200",
    completed: "bg-slate-100 text-slate-600 border-slate-200",
  };
  const labels: Record<string, string> = {
    pending: "Request pending",
    accepted: "Accepted",
    declined: "Declined",
    recruiting: "Recruiting",
    in_progress: "In progress",
    completed: "Completed",
  };
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[status] ?? styles.declined}`}>
      {labels[status] ?? status}
    </span>
  );
}
