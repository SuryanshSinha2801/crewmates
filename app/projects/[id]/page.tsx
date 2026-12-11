import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectDetail, requireViewer } from "@/lib/api/queries";
import { LIMITS, PROJECT_STATUSES } from "@/lib/api";
import { Avatar } from "@/components/avatar";
import { Tags } from "@/components/tags";
import { Knots } from "@/components/knots";
import { Cover } from "@/components/cover";
import { ConfirmSubmit, SubmitButton } from "@/components/form-buttons";
import { IconBack } from "@/components/icons";
import { firstName, timeAgo } from "@/components/format";
import {
  Card,
  Field,
  Notice,
  PageShell,
  SectionTitle,
  StatusBadge,
  buttonClass,
  dangerButtonClass,
  ghostButtonClass,
  inputClass,
  secondaryButtonClass,
} from "@/components/ui";
import { Chat } from "./chat";
import {
  cancelRequest,
  deleteProject,
  leaveProject,
  removeMember,
  requestToJoin,
  respondToRequest,
  setStatus,
  setTeamSize,
} from "./actions";

const STATUS_LABEL: Record<string, string> = {
  recruiting: "Recruiting",
  in_progress: "In progress",
  completed: "Completed",
};

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; field?: string; posted?: string; sent?: string }>;
}) {
  const { id } = await params;
  const { error, field, posted, sent } = await searchParams;
  const { profile: me } = await requireViewer();

  const d = await getProjectDetail(id);
  if (!d) notFound();
  const { project, owner, members, isFull, viewer, incomingRequests: incoming, messages, memberNames } = d;
  const { isOwner, isMember, myRequest, canRequest } = viewer;
  const ownerFirst = firstName(owner.full_name, "the poster");
  const noteError = field === "message" ? error : null;
  const pageError = error && !noteError ? error : null;
  const matched = project.skills_needed.filter((s) => me.skills.includes(s)).length;

  // ── Join area: exactly one of these applies, checked in this order ──
  let joinArea: React.ReactNode = null;
  if (!isMember) {
    let body: React.ReactNode;
    if (myRequest?.status === "pending") {
      body = (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <StatusBadge status="pending" />
          </div>
          <p className="text-sm text-muted">
            Waiting for {ownerFirst} to respond. The team chat opens once you&apos;re accepted.
          </p>
          <form action={cancelRequest.bind(null, project.id)}>
            <SubmitButton className={secondaryButtonClass} pendingText="Cancelling…">
              Cancel request
            </SubmitButton>
          </form>
        </div>
      );
    } else if (myRequest?.status === "declined") {
      body = <p className="text-sm text-muted">Your request was declined.</p>;
    } else if (myRequest?.status === "accepted") {
      body = <p className="text-sm text-muted">You were accepted earlier but are no longer on this team.</p>;
    } else if (project.status !== "recruiting") {
      body = <p className="text-sm text-muted">This project isn&apos;t recruiting right now.</p>;
    } else if (isFull) {
      body = <p className="text-sm text-muted">The team is full.</p>;
    } else if (canRequest) {
      body = (
        <form action={requestToJoin.bind(null, project.id)} className="space-y-4">
          <Field
            label={`A note for ${ownerFirst}`}
            htmlFor="join-note"
            hint={`Optional. What would you bring? Up to ${LIMITS.joinNoteMax} characters.`}
            error={noteError}
          >
            <textarea
              id="join-note"
              name="message"
              rows={3}
              maxLength={LIMITS.joinNoteMax}
              aria-invalid={!!noteError}
              placeholder="e.g. I've built two React apps and can take the frontend."
              className={inputClass}
            />
          </Field>
          <SubmitButton className={`${buttonClass} w-full sm:w-auto`} pendingText="Sending request…">
            Request to join
          </SubmitButton>
        </form>
      );
    }
    joinArea = body ? (
      <Card tone="sand">
        <SectionTitle>Want to join?</SectionTitle>
        {body}
      </Card>
    ) : null;
  }

  return (
    <PageShell width="lg">
      <Link href="/" className={`${ghostButtonClass} -ml-3 mb-4`}>
        <IconBack /> Feed
      </Link>

      <div className="mb-6 space-y-3">
        {posted && <Notice kind="info">Your project is posted. Students whose skills match will see it first.</Notice>}
        {sent && !error && myRequest?.status === "pending" && (
          <Notice kind="info">Request sent. You&apos;ll find it under My projects.</Notice>
        )}
        {pageError && <Notice>{pageError}</Notice>}
      </div>

      {/* ───────── Title block ───────── */}
      <header className="enter mb-6 overflow-hidden rounded-3xl md:mb-8">
        <Cover id={project.id} title={project.title} category={project.category} size="lg" className="min-h-[300px] sm:min-h-[380px]">
          <div className="mt-4">
            <StatusBadge status={project.status} onDark />
          </div>
        </Cover>
      </header>
      <Link
        href={`/profile/${owner.id}`}
        className="enter mb-6 flex w-fit items-center gap-3 rounded-2xl py-1 pr-4 text-sm transition hover:bg-sand/60"
        style={{ animationDelay: "120ms" }}
      >
        <Avatar name={owner.full_name ?? "Student"} url={owner.avatar_url} size={40} />
        <span>
          <span className="block font-semibold text-charcoal">{owner.full_name ?? "A student"}</span>
          <span className="block text-xs text-muted">
            Posted {timeAgo(project.created_at)}
            {owner.branch && ` · ${owner.branch}`}
          </span>
        </span>
      </Link>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
        <div className="min-w-0 space-y-5">
          <Card>
            <SectionTitle>About the project</SectionTitle>
            <p className="text-[15px] leading-relaxed break-words whitespace-pre-wrap text-charcoal">{project.description}</p>
          </Card>

          <Card>
            <SectionTitle count={`${matched}/${project.skills_needed.length} yours`}>Skills needed</SectionTitle>
            <Tags items={project.skills_needed} highlight={me.skills} matchLabel="you have this" />
            {project.tags.length > 0 && (
              <div className="mt-6">
                <SectionTitle>Tags</SectionTitle>
                <Tags items={project.tags} highlight={me.interests} matchLabel="matches your interests" />
              </div>
            )}
          </Card>

          {joinArea}

          {isOwner && (
            <Card>
              <SectionTitle count={incoming.length > 0 ? `${incoming.length} waiting` : undefined}>Join requests</SectionTitle>
              {isFull && incoming.length > 0 && (
                <p className="mb-4 text-sm text-muted">
                  The team is full, so you can&apos;t accept anyone right now. Increase space by removing a member.
                </p>
              )}
              {incoming.length === 0 ? (
                <p className="text-sm text-muted">No pending requests.</p>
              ) : (
                <ul className="space-y-3">
                  {incoming.map((r) => (
                    <li key={r.id} data-reveal className="rounded-2xl border border-line bg-ivory p-4">
                      <div className="flex items-start gap-3">
                        <Avatar name={r.user.full_name ?? "Student"} url={r.user.avatar_url} size={40} />
                        <div className="min-w-0 flex-1">
                          <Link href={`/profile/${r.user.id}`} className="font-medium text-oxblood underline-offset-4 hover:underline">
                            {r.user.full_name ?? "A student"}
                          </Link>
                          <p className="text-xs text-muted">
                            {[r.user.branch, r.user.year && `Year ${r.user.year}`, timeAgo(r.created_at)].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                      </div>
                      {r.message && (
                        <blockquote className="mt-3 border-l-2 border-wine pl-3 text-[15px] leading-snug text-charcoal">
                          &ldquo;{r.message}&rdquo;
                        </blockquote>
                      )}
                      <div className="mt-3">
                        <Tags items={r.user.skills} highlight={project.skills_needed} matchLabel="needed by this project" />
                      </div>
                      <div className="mt-4 flex gap-2">
                        <form action={respondToRequest.bind(null, project.id, r.id, true)} className="flex-1 sm:flex-none">
                          <SubmitButton
                            className={`${buttonClass} w-full`}
                            disabled={isFull}
                            title={isFull ? "The team is full" : undefined}
                            pendingText="Accepting…"
                          >
                            Accept
                          </SubmitButton>
                        </form>
                        <form action={respondToRequest.bind(null, project.id, r.id, false)} className="flex-1 sm:flex-none">
                          <SubmitButton className={`${secondaryButtonClass} w-full`} pendingText="Declining…">
                            Decline
                          </SubmitButton>
                        </form>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}

          {isMember && (
            <Card tone="sand">
              <div id="chat" className="scroll-mt-24" />
              <div className="flex items-baseline justify-between gap-3">
                <SectionTitle count={`${members.length} in chat`}>Team chat</SectionTitle>
                <Link href={`/chats/${project.id}`} className="text-sm font-semibold text-oxblood underline-offset-4 hover:underline">
                  Full screen
                </Link>
              </div>
              <Chat projectId={project.id} currentUserId={me.id} initialMessages={messages} names={memberNames} />
            </Card>
          )}
        </div>

        {/* ───────── Sidebar ───────── */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <Card tone="ink">
            <SectionTitle light count={`${members.length}/${project.team_size}`}>
              The crew
            </SectionTitle>
            <div className="mb-5 flex items-center gap-3 text-sm text-rose">
              <Knots total={project.team_size} filled={members.length} tone="dark" size="sm" />
              <span>{isFull ? "Full" : `${project.team_size - members.length} open`}</span>
            </div>
            {isOwner && (
              <form action={setTeamSize.bind(null, project.id)} className="mb-5 border-b border-ivory/15 pb-5">
                <label htmlFor="team-capacity" className="block text-sm font-semibold text-ivory">
                  Team capacity
                </label>
                <p className="mt-1 text-xs text-rose">
                  Total spots, including you. Keep at least {members.length} for the current team.
                </p>
                <div className="mt-3 flex gap-2">
                  <input
                    id="team-capacity"
                    name="team_size"
                    type="number"
                    min={Math.max(LIMITS.teamSizeMin, members.length)}
                    max={LIMITS.teamSizeMax}
                    step={1}
                    required
                    defaultValue={project.team_size}
                    className={inputClass}
                  />
                  <SubmitButton className={`${secondaryButtonClass} shrink-0`} pendingText="Saving…">
                    Save
                  </SubmitButton>
                </div>
              </form>
            )}
            <ul className="space-y-3">
              {members.map((m) => (
                <li key={m.user.id} className="flex items-center gap-3">
                  <Avatar name={m.user.full_name ?? "Student"} url={m.user.avatar_url} size={36} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/profile/${m.user.id}`} className="block truncate text-sm font-medium text-ivory underline-offset-4 hover:underline">
                      {m.user.full_name ?? "Student"}
                      {m.user.id === me.id && " (you)"}
                    </Link>
                    <p className="text-xs text-rose">{m.role === "owner" ? "Posted this project" : "Member"}</p>
                  </div>
                  {isOwner && m.role === "member" && (
                    <form action={removeMember.bind(null, project.id, m.user.id)} className="shrink-0 text-right [&_p]:text-xs [&_p]:text-ivory">
                      <ConfirmSubmit
                        label="Remove"
                        question={`Remove ${firstName(m.user.full_name, "them")}?`}
                        confirmLabel="Remove"
                        pendingText="Removing…"
                        triggerClass="rounded-xl px-2.5 py-1.5 text-xs text-rose transition hover:bg-ivory/10 hover:text-ivory"
                        confirmClass="rounded-full bg-ivory px-3 py-1.5 text-xs font-medium text-oxblood"
                        cancelClass="rounded-xl px-2 py-1.5 text-xs text-rose"
                      />
                    </form>
                  )}
                </li>
              ))}
            </ul>
            {isMember && !isOwner && (
              <form action={leaveProject.bind(null, project.id)} className="mt-5 border-t border-ivory/15 pt-4 [&_p]:text-ivory">
                <ConfirmSubmit
                  label="Leave this team"
                  question="Leave this team? You'll lose access to the chat."
                  confirmLabel="Yes, leave"
                  pendingText="Leaving…"
                  triggerClass="rounded-xl px-3 py-2 text-sm text-rose transition hover:bg-ivory/10 hover:text-ivory"
                  confirmClass="rounded-full bg-ivory px-4 py-2 text-sm font-medium text-oxblood"
                  cancelClass="rounded-xl px-3 py-2 text-sm text-rose"
                />
              </form>
            )}
          </Card>

          {isOwner && (
            <Card>
              <SectionTitle>Owner tools</SectionTitle>
              <form action={setStatus.bind(null, project.id)} className="space-y-2">
                <label htmlFor="status" className="block text-sm font-semibold text-charcoal">
                  Project status
                </label>
                <div className="flex gap-2">
                  <select id="status" name="status" defaultValue={project.status} className={inputClass}>
                    {PROJECT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABEL[s] ?? s}
                      </option>
                    ))}
                  </select>
                  <SubmitButton className={secondaryButtonClass} pendingText="Saving…">
                    Save
                  </SubmitButton>
                </div>
                <p className="text-xs text-muted">Only recruiting projects appear in the feed.</p>
              </form>
              <form action={deleteProject.bind(null, project.id)} className="mt-5 border-t border-line pt-4">
                <ConfirmSubmit
                  label="Delete project"
                  question="Delete this project, its requests and chat for everyone? This can't be undone."
                  confirmLabel="Delete permanently"
                  pendingText="Deleting…"
                  triggerClass={ghostButtonClass}
                  confirmClass={dangerButtonClass}
                  cancelClass={ghostButtonClass}
                />
              </form>
            </Card>
          )}
        </aside>
      </div>
    </PageShell>
  );
}
