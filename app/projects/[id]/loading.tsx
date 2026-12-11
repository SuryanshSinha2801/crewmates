import { CardSkeleton } from "@/components/skeletons";
import { PageShell } from "@/components/ui";

export default function Loading() {
  return (
    <PageShell width="lg">
      <span className="sr-only" role="status">
        Loading project…
      </span>
      <div className="skeleton mb-6 h-[300px] rounded-3xl" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
        <div className="space-y-5">
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="skeleton h-72 rounded-[22px]" />
      </div>
    </PageShell>
  );
}
