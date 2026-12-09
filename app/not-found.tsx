import Link from "next/link";
import { PageShell, buttonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <PageShell>
      <div className="py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Not found</h1>
        <p className="mt-2 text-slate-600">This project or profile doesn&apos;t exist, or it was deleted.</p>
        <Link href="/" className={`${buttonClass} mt-6`}>
          Back to the feed
        </Link>
      </div>
    </PageShell>
  );
}
