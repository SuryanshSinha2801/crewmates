import type { Metadata } from "next";
import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import type { Project, RequestStatus } from "@/lib/types";
import { Card, PageShell, StatusBadge, buttonClass } from "@/components/ui";

export const metadata: Metadata = { title: "My projects · VIT Collab" };

type OwnedProject = Project & { join_requests: { status: RequestStatus }[] };
type Joined = { project: Project };
type SentRequest = { id: string; status: RequestStatus; project: Pick<Project, "id" | "title"> };

export default async function MyProjectsPage() {
  const { supabase, profile } = await requireProfile();

  const [{ data: owned }, { data: joined }, { data: sent }] = await Promise.all([
    supabase
      .from("projects")
      .select("*, join_requests(status)")
      .eq("owner_id", profile.id)
      .order("created_at", { ascending: false })
      .returns<OwnedProject[]>(),
    supabase
      .from("project_members")
      .select("project:projects(*)")
      .eq("user_id", profile.id)
      .eq("role", "member")
      .returns<Joined[]>(),
    supabase
      .from("join_requests")
      .select("id, status, project:projects(id, title)")
      .eq("user_id", profile.id)
      .neq("status", "accepted")
      .order("created_at", { ascending: false })
      .returns<SentRequest[]>(),
  ]);

  return (
    <PageShell>
      <h1 className="mb-6 text-2xl font-bold text-slate-900">My projects</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="md:col-span-2">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-semibold text-slate-900">Projects I posted</h2>
            <Link href="/projects/new" className={buttonClass}>
              Post a project
            </Link>
          </div>
          {owned && owned.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {owned.map((p) => {
                const pending = p.join_requests.filter((r) => r.status === "pending").length;
                return (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <Link href={`/projects/${p.id}`} className="font-medium text-indigo-700 hover:underline">
                      {p.title}
                    </Link>
                    <div className="flex items-center gap-2">
                      {pending > 0 && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          {pending} new request{pending > 1 ? "s" : ""}
                        </span>
                      )}
                      <StatusBadge status={p.status} />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">You haven&apos;t posted a project yet.</p>
          )}
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold text-slate-900">Teams I&apos;m on</h2>
          {joined && joined.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {joined.map(({ project: p }) => (
                <li key={p.id} className="flex items-center justify-between gap-2 py-3">
                  <Link href={`/projects/${p.id}`} className="font-medium text-indigo-700 hover:underline">
                    {p.title}
                  </Link>
                  <StatusBadge status={p.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">
              Not on a team yet. <Link href="/" className="text-indigo-700 hover:underline">Browse the feed</Link>.
            </p>
          )}
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold text-slate-900">My join requests</h2>
          {sent && sent.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {sent.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2 py-3">
                  <Link href={`/projects/${r.project.id}`} className="font-medium text-indigo-700 hover:underline">
                    {r.project.title}
                  </Link>
                  <StatusBadge status={r.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No open requests.</p>
          )}
        </Card>
      </div>
    </PageShell>
  );
}
