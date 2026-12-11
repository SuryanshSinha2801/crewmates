import type { ReactNode } from "react";
import { IconAlert } from "./icons";

export function PageShell({ children, width = "md" }: { children: ReactNode; width?: "sm" | "md" | "lg" }) {
  const max = { sm: "max-w-[640px]", md: "max-w-[935px]", lg: "max-w-[1100px]" }[width];
  return <main className={`mx-auto w-full flex-1 px-4 pt-5 pb-28 sm:px-6 md:pt-10 md:pb-16 ${max}`}>{children}</main>;
}

/** Page header: small label, one-colour title, optional text and action. */
export function PageHeader({
  eyebrow,
  title,
  children,
  action,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="enter mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 md:mb-8">
      <div className="min-w-0">
        {eyebrow && <p className="text-[11px] font-medium tracking-[0.18em] text-wine uppercase">{eyebrow}</p>}
        <h1 className="mt-1 text-[1.9rem] leading-[1.05] font-semibold text-charcoal sm:text-4xl">{title}</h1>
        {children && <div className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">{children}</div>}
      </div>
      {action}
    </header>
  );
}

export function Card({
  children,
  className = "",
  tone = "paper",
  reveal = true,
}: {
  children: ReactNode;
  className?: string;
  tone?: "paper" | "sand" | "oxblood" | "ink";
  reveal?: boolean;
}) {
  const tones = {
    paper: "bg-paper border border-line",
    sand: "bg-sand",
    oxblood: "bg-oxblood text-ivory",
    ink: "bg-oxblood-950 text-ivory",
  };
  return (
    <section data-reveal={reveal ? "" : undefined} className={`rounded-3xl p-5 sm:p-6 ${tones[tone]} ${className}`}>
      {children}
    </section>
  );
}

export function SectionTitle({ children, count, light = false }: { children: ReactNode; count?: ReactNode; light?: boolean }) {
  return (
    <h2 className={`mb-4 flex items-baseline gap-2 text-[15px] font-semibold ${light ? "text-ivory" : "text-charcoal"}`}>
      {children}
      {count !== undefined && <span className={`text-sm font-normal ${light ? "text-rose" : "text-muted"}`}>{count}</span>}
    </h2>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string | null;
  children: ReactNode;
}) {
  const head = (
    <>
      <span className="block text-sm font-semibold text-charcoal">{label}</span>
      {hint && <span className="mt-0.5 block text-xs leading-relaxed text-muted">{hint}</span>}
    </>
  );
  const err = error ? (
    <p role="alert" className="mt-2 flex items-center gap-1.5 text-sm font-medium text-wine-700">
      <IconAlert /> {error}
    </p>
  ) : null;

  if (htmlFor) {
    return (
      <div>
        <label htmlFor={htmlFor} className="mb-2 block">
          {head}
        </label>
        {children}
        {err}
      </div>
    );
  }
  return (
    <fieldset>
      <legend className="mb-3">{head}</legend>
      {children}
      {err}
    </fieldset>
  );
}

export const inputClass =
  "w-full rounded-xl border border-line bg-paper px-3.5 py-3 text-[16px] text-charcoal placeholder:text-muted/70 outline-none transition focus:border-oxblood focus:ring-4 focus:ring-oxblood/10 aria-[invalid=true]:border-wine";

export const buttonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-oxblood px-5 py-2.5 text-sm font-semibold text-ivory transition hover:bg-oxblood-800 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sand px-5 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-sand-deep/60 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50";

export const outlineButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-charcoal transition hover:border-charcoal/40 active:scale-[.98] disabled:opacity-50";

export const ghostButtonClass =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm text-muted transition hover:bg-sand/70 hover:text-charcoal disabled:opacity-50";

export const dangerButtonClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-wine-700 px-4 py-2 text-sm font-semibold text-ivory transition hover:bg-oxblood disabled:opacity-50";

export function Notice({ kind = "error", children }: { kind?: "error" | "info"; children: ReactNode }) {
  return kind === "error" ? (
    <p role="alert" className="enter flex items-start gap-2 rounded-2xl bg-rose/40 px-4 py-3 text-sm text-oxblood-900">
      <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </p>
  ) : (
    <p role="status" className="enter rounded-2xl bg-oxblood px-4 py-3 text-sm text-ivory">
      {children}
    </p>
  );
}

const STATUS: Record<string, { label: string; cls: string }> = {
  recruiting: { label: "Recruiting", cls: "bg-oxblood text-ivory" },
  in_progress: { label: "In progress", cls: "bg-sand text-oxblood-900" },
  completed: { label: "Completed", cls: "bg-charcoal text-sand" },
  pending: { label: "Request pending", cls: "bg-sand text-oxblood-900" },
  accepted: { label: "Accepted", cls: "bg-oxblood text-ivory" },
  declined: { label: "Declined", cls: "bg-charcoal/10 text-charcoal" },
};

export function StatusBadge({ status, onDark = false }: { status: string; onDark?: boolean }) {
  const s = STATUS[status] ?? { label: status, cls: "bg-sand text-charcoal" };
  const cls = onDark ? "bg-ivory/15 text-current backdrop-blur" : s.cls;
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${cls}`}>
      {s.label}
    </span>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-3xl bg-sand/60 px-5 py-12 text-center">
      <div className="mx-auto mb-4 flex w-fit gap-1.5" aria-hidden>
        <span className="h-3 w-3 rounded-full bg-oxblood" />
        <span className="h-3 w-3 rounded-full bg-wine" />
        <span className="h-3 w-3 rounded-full border border-oxblood/40" />
      </div>
      <p className="text-lg font-semibold text-charcoal">{title}</p>
      {children && <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
