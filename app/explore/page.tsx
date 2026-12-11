import type { Metadata } from "next";
import Link from "next/link";
import { getFeed, requireViewer } from "@/lib/api/queries";
import { CATEGORIES } from "@/lib/api";
import { Cover, toneFor } from "@/components/cover";
import { Knots } from "@/components/knots";
import { Tilt } from "@/components/motion";
import { IconArrow, IconCreate } from "@/components/icons";
import { EmptyState, PageHeader, PageShell, StatusBadge, buttonClass } from "@/components/ui";

export const metadata: Metadata = { title: "Explore · Crewmates" };

const HEIGHTS = ["aspect-[4/5]", "aspect-square", "aspect-[3/4]", "aspect-[4/5]", "aspect-[5/6]", "aspect-[2/3]"];

export default async function ExplorePage() {
  await requireViewer();
  const projects = await getFeed();
  const top = projects.filter((p) => p.matched_skills.length > 0).slice(0, 6);
  const present = CATEGORIES.filter((c) => projects.some((p) => p.category === c));

  return (
    <PageShell width="lg">
      <PageHeader eyebrow="Explore" title="Every open project at VIT">
        Each colour is a category. Tiles you match best come first.
      </PageHeader>

      {top.length > 1 && (
        <section aria-label="Best matches for you" className="mb-8">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-lg font-semibold text-charcoal">Best matches for you</h2>
            <span className="text-xs text-muted">Swipe</span>
          </div>
          <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-[8vw] pb-2 sm:mx-0 sm:px-0">
            {top.map((p) => (
              <li key={p.id} className="snap-card w-[78vw] max-w-[380px] shrink-0 snap-center">
                <Link href={`/projects/${p.id}`} className="group block overflow-hidden rounded-3xl">
                  <Cover id={p.id} title={p.title} category={p.category} size="md" className="aspect-[4/5]">
                    <div className="mt-4 flex items-center justify-between gap-3 text-sm font-medium">
                      <span className="flex items-center gap-2">
                        <Knots total={p.skills_needed.length} filled={p.matched_skills.length} size="sm" tone={isDark(toneFor(p.category).bg) ? "dark" : "light"} />
                        Matches {p.matched_skills.length} of {p.skills_needed.length}
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-current/15 transition group-hover:translate-x-1">
                        <IconArrow />
                      </span>
                    </div>
                  </Cover>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {present.length > 0 && (
        <ul aria-label="Category colours" className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {present.map((c) => {
            const t = toneFor(c);
            return (
              <li key={c} className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-paper py-1.5 pr-3.5 pl-1.5 text-xs font-medium text-charcoal">
                <span className="h-5 w-5 rounded-full" style={{ background: t.bg, boxShadow: "inset 0 0 0 1px rgb(0 0 0 / .08)" }} aria-hidden />
                {c}
              </li>
            );
          })}
        </ul>
      )}

      {projects.length === 0 ? (
        <EmptyState
          title="No open projects yet"
          action={
            <Link href="/projects/new" className={buttonClass}>
              <IconCreate className="h-5 w-5" /> Post a project
            </Link>
          }
        >
          Be the first. Post your idea and build a team for it.
        </EmptyState>
      ) : (
        <div className="masonry">
          {projects.map((p, i) => {
            const t = toneFor(p.category);
            const hit = p.matched_skills.length;
            return (
              <Tilt key={p.id} className="rounded-2xl sm:rounded-3xl">
              <Link
                href={`/projects/${p.id}`}
                data-reveal="zoom"
                className="group block overflow-hidden rounded-2xl sm:rounded-3xl"
              >
                <Cover
                  id={p.id}
                  title={p.title}
                  category={p.category}
                  size="sm"
                  className={`${HEIGHTS[i % HEIGHTS.length]} transition duration-700 group-hover:scale-[1.03]`}
                >
                  <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium" style={{ color: t.fg }}>
                    <Knots total={p.skills_needed.length} filled={hit} size="sm" tone={isDark(t.bg) ? "dark" : "light"} />
                    <span className="opacity-90">{hit > 0 ? `${hit} of ${p.skills_needed.length} skills` : "No match yet"}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-[11px] opacity-85">
                    <span className="truncate">{p.owner_name ?? "A student"}</span>
                    <span className="shrink-0">
                      {p.member_count}/{p.team_size}
                    </span>
                  </div>
                  {p.request_status && (
                    <span className="absolute top-3 right-3">
                      <StatusBadge status={p.request_status} />
                    </span>
                  )}
                </Cover>
              </Link>
              </Tilt>
            );
          })}
        </div>
      )}
    </PageShell>
  );
}

function isDark(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b < 150;
}
