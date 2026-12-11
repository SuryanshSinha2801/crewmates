import { PageShell } from "./ui";

export function HeaderSkeleton() {
  return (
    <div className="mb-6 space-y-2">
      <div className="skeleton h-3 w-24" />
      <div className="skeleton h-8 w-3/4 max-w-md" />
    </div>
  );
}

export function PostSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="skeleton h-9 w-9 rounded-full" />
        <div className="space-y-1.5">
          <div className="skeleton h-3 w-28" />
          <div className="skeleton h-2.5 w-16" />
        </div>
      </div>
      <div className="skeleton aspect-[5/4] w-full rounded-3xl sm:aspect-[16/10]" />
      <div className="skeleton h-3 w-2/3" />
      <div className="skeleton h-3 w-1/2" />
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="space-y-3 rounded-3xl border border-line bg-paper p-6">
      <div className="skeleton h-3 w-24" />
      <div className="skeleton h-6 w-3/4" />
      <div className="skeleton h-4 w-full" />
    </div>
  );
}

export function PageSkeleton() {
  return (
    <PageShell width="sm">
      <span className="sr-only" role="status">
        Loading…
      </span>
      <HeaderSkeleton />
      <div className="space-y-8">
        <PostSkeleton />
        <PostSkeleton />
      </div>
    </PageShell>
  );
}
