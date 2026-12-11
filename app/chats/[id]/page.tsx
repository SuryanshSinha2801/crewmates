import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getProjectDetail, requireViewer } from "@/lib/api/queries";
import { Avatar } from "@/components/avatar";
import { CoverDot } from "@/components/cover";
import { IconBack } from "@/components/icons";
import { Chat } from "@/app/projects/[id]/chat";

export default async function ChatThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { profile: me } = await requireViewer();
  const d = await getProjectDetail(id);
  if (!d) notFound();
  if (!d.viewer.isMember) redirect(`/projects/${id}`);

  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-1 flex-col px-4 pt-3 pb-20 md:pt-8 md:pb-8">
      <header className="mb-3 flex items-center gap-3 border-b border-line pb-3">
        <Link href="/chats" className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full text-charcoal hover:bg-sand/70">
          <IconBack className="h-5 w-5" />
          <span className="sr-only">Back to chats</span>
        </Link>
        <CoverDot id={d.project.id} category={d.project.category} title={d.project.title} size={42} />
        <Link href={`/projects/${d.project.id}`} className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-charcoal">{d.project.title}</span>
          <span className="block truncate text-xs text-muted">
            {d.members.length} members · View project
          </span>
        </Link>
        <span className="hidden -space-x-2 sm:flex">
          {d.members.slice(0, 4).map((m) => (
            <span key={m.user.id} className="rounded-full ring-2 ring-ivory">
              <Avatar name={m.user.full_name ?? "Student"} url={m.user.avatar_url} size={28} />
            </span>
          ))}
        </span>
      </header>
      <Chat projectId={d.project.id} currentUserId={me.id} initialMessages={d.messages} names={d.memberNames} tall />
    </main>
  );
}
