"use client";

import { useEffect } from "react";
import Link from "next/link";
import { PageShell, buttonClass, secondaryButtonClass } from "@/components/ui";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageShell width="sm">
      <div role="alert" className="flex min-h-[60svh] flex-col items-start justify-center">
        <p className="text-[11px] font-medium tracking-[0.18em] text-wine uppercase">Something snagged</p>
        <h1 className="mt-2 text-4xl leading-[1.05] font-semibold text-charcoal sm:text-5xl">
          We couldn&apos;t load this page.
        </h1>
        <p className="mt-4 max-w-md text-muted">It&apos;s probably a hiccup on our side. Try again in a moment.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={() => retry()} className={buttonClass}>
            Try again
          </button>
          <Link href="/" className={secondaryButtonClass}>
            Back to the feed
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
