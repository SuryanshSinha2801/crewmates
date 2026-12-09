import Link from "next/link";
import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import type { Member, Message, Profile, Project, ProfileSummary } from "@/lib/types";
import { Avatar } from "@/components/avatar";
import { Tags } from "@/components/tags";
import { Card, Notice, PageShell, StatusBadge, buttonClass, inputClass, secondaryButtonClass } from "@/components/ui";
import { Chat } from "./chat";
import {
  cancelRequest,
  deleteProject,
  leaveProject,
  removeMember,
  requestToJoin,
  respondToRequest,
  setStatus,
} from "./actions";

type ProjectWithOwner = Project & {
  owner: Pick<Profile, "id" | "full_name" | "avatar_url" | "branch" | "year">;
};
type IncomingRequest = { id: string; message: string | null; created_at: string; user: ProfileSummary };

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; posted?: string }>;
}) {
  const { id } = await params;
  const { error, posted } = await searchParams;
  const { supabase, profile: me } = await requireProfile();

  const { data: project } = await supabase
    .from("projects")
    .select("*, owner:profiles(id, full_name, avatar_url, branch, year)")
    .eq("id", id)
    .maybeSingle<ProjectWithOwner>();
  if (!project) notFound();

  const { data: membersData } = await supabase
    .from("project_members")
    .select("role, joined_at, user:profiles(id, full_name, avatar_url, branch, year, skills)")
    .eq("project_id", id)
    .order("joined_at")
    .returns<Member[]>();
  const members = membersData ?? [];

  const isOwner = project.owner_id === me.id;
  const isMember = members.some((m) => m.user.id === me.id);
  const isFull = members.length >= project.team_size;

  const { data: myRequest } = await supabase
    .from("join_requests")
    .select("id, status, message")
    .eq("project_id", id)
    .eq("user_id", me.id)
    .maybeSingle<{ id: string; status: string; message: string | null }>();

  let incoming: IncomingRequest[] = [];
  if (isOwner) {
    const { data } = await supabase
      .from("join_requests")
      .select("id, message, created_at, user:profiles(id, full_name, avatar_url, branch, year, skills)")
      .eq("project_id", id)
      .eq("status", "pending")
      .order("created_at")
      .returns<IncomingRequest[]>();
    incoming = data ?? [];
  }

  let messages: Message[] = [];
  if (isMember) {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("project_id", id)
      .order("created_at", { ascending: true })
      .limit(500)
      .returns<Message[]>();
    messages = data ?? [];
  }
  const names = Object.fromEntries(members.map((m) => [m.user.id, m.user.full_name ?? "Teammate"]));

  return (
    <PageShell>
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
          {posted && <Notice kind="info">Your project is live. Students whose skills match will see it first.</Notice>}
          {error && <Notice>{error}</Notice>}

          <Card className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium tracking-wide text-indigo-600 uppercase">{project.category}</span>
              <StatusBadge status={project.status} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{project.title}</h1>
            <Link href={`/profile/${project.owner.id}`} className="flex w-fit items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
              <Avatar name={project.owner.full_name ?? "Student"} url={project.owner.avatar_url} size={24} />
              Posted by {project.owner.full_name ?? "a student"}
              {project.owner.branch && ` · ${project.owner.branch}`}
            </Link>
            <p className="whitespace-pre-wrap text-slate-700">{project.description}</p>
            <div>
              <h2 className="mb-2 text-sm font-semibold text-slate-800">Skills needed</h2>
              <Tags items={project.skills_needed} highlight={me.skills} />
            </div>
            {project.tags.length > 0 && (
              <div>
                <h2 className="mb-2 text-sm font-semibold text-slate-800">Tags</h2>
                <Tags items={project.tags} highlight={me.interests} />
              </div>
            )}
          </Card>

          {isOwner && (
            <Card>
              <h2 className="mb-3 font-semibold text-slate-900">
                Join requests {incoming.length > 0 && <span className="text-indigo-600">({incoming.length})</span>}
              </h2>
              {incoming.length === 0 ? (
                <p className="text-sm text-slate-500">No pending requests.</p>
              ) : (
                <ul className="space-y-4">
                  {incoming.map((r) => (
                    <li key={r.id} className="rounded-xl border border-slate-200 p-4">
                      <div className="flex flex-wrap items-start gap-3">
                        <Avatar name={r.user.full_name ?? "Student"} url={r.user.avatar_url} size={36} />
                        <div className="min-w-0 flex-1">
                          <Link href={`/profile/${r.user.id}`} className="font-medium text-slate-900 hover:underline">
                            {r.user.full_name ?? "A student"}
                          </Link>
                          <p className="text-xs text-slate-500">
                            {[r.user.branch, r.user.year && `Year ${r.user.year}`].filter(Boolean).join(" · ")}
                          </p>
                          {r.message && <p className="mt-2 text-sm text-slate-700">&ldquo;{r.message}&rdquo;</p>}
                          <div className="mt-2">
                            <Tags items={r.user.skills} highlight={project.skills_needed} />
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <form action={respondToRequest.bind(null, project.id, r.id, true)}>
                          <button disabled={isFull} className={buttonClass} title={isFull ? "Team is full" : undefined}>
                            Accept
                          </button>
                        </form>
                        <form action={respondToRequest.bind(null, project.id, r.id, false)}>
                          <button className={secondaryButtonClass}>Decline</button>
                        </form>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}

          {isMember ? (
            <Card>
              <h2 className="mb-3 font-semibold text-slate-900">Team chat</h2>
              <Chat projectId={project.id} currentUserId={me.id} initialMessages={messages} names={names} />
            </Card>
          ) : (
            <Card>
              <h2 className="mb-1 font-semibold text-slate-900">Want to join?</h2>
              {myRequest?.status === "pending" ? (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600">
                    Your request is waiting for {project.owner.full_name ?? "the poster"} to respond. The team chat opens
                    once you&apos;re accepted.
                  </p>
                  <form action={cancelRequest.bind(null, project.id)}>
                    <button className={secondaryButtonClass}>Cancel request</button>
                  </form>
                </div>
              ) : myRequest?.status === "declined" ? (
                <p className="text-sm text-slate-600">Your request to join this project was declined.</p>
              ) : myRequest?.status === "accepted" ? (
                <p className="text-sm text-slate-600">You were accepted earlier but are no longer on this team.</p>
              ) : project.status !== "recruiting" ? (
                <p className="text-sm text-slate-600">This project isn&apos;t recruiting right now.</p>
              ) : isFull ? (
                <p className="text-sm text-slate-600">The team is full.</p>
              ) : (
                <form action={requestToJoin.bind(null, project.id)} className="space-y-3">
                  <p className="text-sm text-slate-600">
                    Tell {project.owner.full_name?.split(" ")[0] ?? "them"} what you&apos;d bring. The team chat opens once
                    you&apos;re accepted.
                  </p>
                  <textarea
                    name="message"
                    rows={3}
                    maxLength={500}
                    placeholder="e.g. I've built two React apps and can take the frontend."
                    className={inputClass}
                  />
                  <button className={buttonClass}>Request to join</button>
                </form>
              )}
            </Card>
          )}
        </div>

        <aside className="space-y-6">
          <Card>
            <h2 className="mb-3 font-semibold text-slate-900">
              Team <span className="text-sm font-normal text-slate-500">{members.length}/{project.team_size}</span>
            </h2>
            <ul className="space-y-3">
              {members.map((m) => (
                <li key={m.user.id} className="flex items-center gap-3">
                  <Avatar name={m.user.full_name ?? "Student"} url={m.user.avatar_url} size={32} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/profile/${m.user.id}`} className="block truncate text-sm font-medium text-slate-900 hover:underline">
                      {m.user.full_name ?? "Student"}
                      {m.user.id === me.id && " (you)"}
                    </Link>
                    <p className="text-xs text-slate-500">{m.role === "owner" ? "Posted this project" : "Member"}</p>
                  </div>
                  {isOwner && m.role === "member" && (
                    <form action={removeMember.bind(null, project.id, m.user.id)}>
                      <button className="text-xs text-slate-400 hover:text-red-600" title="Remove from team">
                        Remove
                      </button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
            {isMember && !isOwner && (
              <form action={leaveProject.bind(null, project.id)} className="mt-4 border-t border-slate-100 pt-3">
                <button className="text-sm text-slate-500 hover:text-red-600">Leave this team</button>
              </form>
            )}
          </Card>

          {isOwner && (
            <Card className="space-y-4">
              <form action={setStatus.bind(null, project.id)} className="space-y-2">
                <label htmlFor="status" className="block text-sm font-semibold text-slate-800">
                  Project status
                </label>
                <div className="flex gap-2">
                  <select id="status" name="status" defaultValue={project.status} className={inputClass}>
                    <option value="recruiting">Recruiting</option>
                    <option value="in_progress">In progress</option>
                    <option value="completed">Completed</option>
                  </select>
                  <button className={secondaryButtonClass}>Save</button>
                </div>
                <p className="text-xs text-slate-500">Only recruiting projects appear in the feed.</p>
              </form>
              <details className="border-t border-slate-100 pt-3">
                <summary className="cursor-pointer text-sm text-slate-500">Delete project</summary>
                <form action={deleteProject.bind(null, project.id)} className="mt-2 space-y-2">
                  <p className="text-xs text-slate-500">This removes the project, its requests and its chat for everyone.</p>
                  <button className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700">
                    Delete permanently
                  </button>
                </form>
              </details>
            </Card>
          )}
        </aside>
      </div>
    </PageShell>
  );
}
