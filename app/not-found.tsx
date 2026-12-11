import Link from "next/link";
import { PageShell, buttonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <PageShell width="sm">
      <div className="flex min-h-[60svh] flex-col items-start justify-center">
        <div className="mb-6 flex gap-2" aria-hidden>
          <span className="h-4 w-4 rounded-full bg-oxblood" />
          <span className="h-4 w-4 rounded-full bg-wine" />
          <span className="h-4 w-4 rounded-full border-2 border-dashed border-wine" />
        </div>
        <p className="text-[11px] font-medium tracking-[0.18em] text-wine uppercase">404 · Not found</p>
        <h1 className="mt-2 text-4xl leading-[1.05] font-semibold text-charcoal sm:text-5xl">
          This project or profile doesn&apos;t exist.
        </h1>
        <p className="mt-4 text-muted">It may have been deleted.</p>
        <Link href="/" className={`${buttonClass} mt-8`}>
          Back to the feed
        </Link>
      </div>
    </PageShell>
  );
}
