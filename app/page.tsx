import Link from "next/link";
import { redirect } from "next/navigation";
import { getFeed, getViewer } from "@/lib/api/queries";
import type { RankedProject } from "@/lib/api";
import { Landing } from "@/components/landing";
import { Tags } from "@/components/tags";
import { Card, PageShell, StatusBadge, buttonClass, secondaryButtonClass } from "@/components/ui";

function timeAgo(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days < 1) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function matchLabel(p: RankedProject) {
  const total = p.skills_needed.length;
  const hit = p.matched_skills.length;
  if (total === 0) return null;
  if (hit === 0) return "No matching skills yet";
  return `Matches ${hit} of ${total} skills`;
}

// Home: signed-out visitors get the public landing page (Google's OAuth review needs a public
// home page); signed-in students get the projects they're most likely to be interested in.
export default async function HomePage() {
  const viewer = await getViewer();
  if (!viewer) return <Landing />;
  if (!viewer.profile.onboarded) redirect("/profile/edit?welcome=1");
  const { profile } = viewer;
  let projects: RankedProject[] = [];
  let error: Error | null = null;
  try {
    projects = await getFeed();
  } catch (e) {
    error = e as Error;
  }
  const firstName = profile.full_name?.split(" ")[0] ?? "there";

  return (
    <PageShell>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hi {firstName}, projects you might be interested in</h1>
          <p className="mt-1 text-slate-600">
            Ranked by how well they match your skills, interests and the kinds of project you want.
          </p>
        </div>
        <Link href="/profile/edit" className={secondaryButtonClass}>
          Update preferences
        </Link>
      </div>

      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          Couldn&apos;t load the feed: {error.message}
        </p>
      )}

      {projects.length === 0 && !error ? (
        <Card className="py-12 text-center">
          <p className="text-lg font-semibold text-slate-800">No open projects yet</p>
          <p className="mt-1 text-slate-600">Be the first: post your idea and build a team for it.</p>
          <Link href="/projects/new" className={`${buttonClass} mt-5`}>
            Post a project
          </Link>
        </Card>
      ) : (
        <ol className="grid gap-4 md:grid-cols-2">
          {projects.map((p, i) => {
            const label = matchLabel(p);
            const strong = p.matched_skills.length > 0;
            return (
              <li key={p.id}>
                <Link href={`/projects/${p.id}`} className="block h-full">
                  <Card className="flex h-full flex-col gap-3 transition hover:border-indigo-300 hover:shadow-md">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-medium tracking-wide text-indigo-600 uppercase">
                          {i === 0 && strong ? "Top match · " : ""}
                          {p.category}
                        </p>
                        <h2 className="mt-0.5 text-lg leading-snug font-semibold text-slate-900">{p.title}</h2>
                      </div>
                      {p.request_status && <StatusBadge status={p.request_status} />}
                    </div>

                    <p className="line-clamp-2 text-sm text-slate-600">{p.description}</p>

                    <Tags items={p.skills_needed} highlight={p.matched_skills} />

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                      <span className={strong ? "font-semibold text-emerald-700" : ""}>{label}</span>
                      <span>
                        {p.owner_name ?? "A student"} · {timeAgo(p.created_at)} · {p.member_count}/{p.team_size}{" "}
                        members
                      </span>
                    </div>
                  </Card>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </PageShell>
  );
}
