import type { Metadata } from "next";
import Link from "next/link";
import { getMyProjects, getProjectDetail, requireViewer } from "@/lib/api/queries";
import { CoverDot } from "@/components/cover";
import { IconCompass } from "@/components/icons";
import { timeAgo } from "@/components/format";
import { EmptyState, PageHeader, PageShell, secondaryButtonClass } from "@/components/ui";

export const metadata: Metadata = { title: "Chats · Crewmates" };

export default async function ChatsPage() {
  const { profile: me } = await requireViewer();
  const { owned, joined } = await getMyProjects();
  const teams = [...owned, ...joined];
  const details = await Promise.all(teams.map((p) => getProjectDetail(p.id)));

  const threads = details
    .filter((d): d is NonNullable<typeof d> => !!d && d.viewer.isMember)
    .map((d) => {
      const last = d.messages.at(-1) ?? null;
      return { d, last, at: last?.created_at ?? d.project.created_at };
    })
    .sort((a, b) => b.at.localeCompare(a.at));

  return (
    <PageShell width="sm">
      <PageHeader eyebrow="Chats" title="Your team chats">
        Every team you&apos;re on has a private chat. Only members can read it.
      </PageHeader>

      {threads.length === 0 ? (
        <EmptyState
          title="No team chats yet"
          action={
            <Link href="/explore" className={secondaryButtonClass}>
              <IconCompass className="h-5 w-5" /> Find a team
            </Link>
          }
        >
          Join a team or post a project, and its chat appears here.
        </EmptyState>
      ) : (
        <ul className="-mx-2">
          {threads.map(({ d, last }) => {
            const who = last ? (last.sender_id === me.id ? "You" : (d.memberNames[last.sender_id] ?? "Former member").split(" ")[0]) : null;
            return (
              <li key={d.project.id} data-reveal>
                <Link
                  href={`/chats/${d.project.id}`}
                  className="flex items-center gap-3.5 rounded-2xl px-2 py-3 transition hover:bg-sand/60 active:bg-sand"
                >
                  <CoverDot id={d.project.id} category={d.project.category} title={d.project.title} size={56} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2">
                      <span className="truncate text-[15px] font-semibold text-charcoal">{d.project.title}</span>
                      <span className="ml-auto shrink-0 text-xs text-muted">{timeAgo(last?.created_at ?? d.project.created_at)}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-muted">
                      {last ? (
                        <>
                          <span className="font-medium text-charcoal">{who}:</span> {last.body}
                        </>
                      ) : (
                        "No messages yet. Say hi to your team!"
                      )}
                    </span>
                    <span className="mt-1 block text-xs text-muted">
                      {d.members.length} member{d.members.length === 1 ? "" : "s"}
                      {d.viewer.isOwner ? " · You posted this" : ""}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </PageShell>
  );
}
