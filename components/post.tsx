import Link from "next/link";
import type { RequestStatus } from "@/lib/api";
import { Avatar } from "./avatar";
import { Cover } from "./cover";
import { Knots } from "./knots";
import { Tags } from "./tags";
import { IconArrow } from "./icons";
import { timeAgo } from "./format";
import { StatusBadge } from "./ui";

export type PostData = {
  id: string;
  title: string;
  description: string;
  category: string;
  skills_needed: string[];
  matched_skills: string[];
  team_size: number;
  member_count: number;
  created_at: string;
  owner_id: string;
  owner_name: string | null;
  owner_avatar?: string | null;
  owner_meta?: string | null;
  request_status?: RequestStatus | null;
};

export function matchLabel(matched: number, total: number) {
  return matched === 0 ? "No matching skills yet" : `Matches ${matched} of ${total} skills`;
}

export function Post({ p, top = false }: { p: PostData; top?: boolean }) {
  const name = p.owner_name ?? "A student";
  const hit = p.matched_skills.length;
  const open = Math.max(0, p.team_size - p.member_count);
  return (
    <article data-reveal className="overflow-hidden border-b border-line pb-6 [content-visibility:auto] sm:rounded-3xl sm:border sm:bg-paper sm:pb-0">
      {/* Header */}
      <div className="flex items-center gap-3 py-3 sm:px-4">
        <Link href={`/profile/${p.owner_id}`} className="flex min-w-0 items-center gap-3">
          <Avatar name={name} url={p.owner_avatar} size={36} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-charcoal">{name}</span>
            <span className="block truncate text-xs text-muted">
              {p.owner_meta ? `${p.owner_meta} · ` : ""}
              {timeAgo(p.created_at)}
            </span>
          </span>
        </Link>
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {top && <span className="rounded-full bg-wine px-2.5 py-1 text-[11px] font-semibold text-paper">Top match</span>}
          {p.request_status && <StatusBadge status={p.request_status} />}
        </div>
      </div>

      {/* Cover */}
      <Link href={`/projects/${p.id}`} className="group -mx-4 block overflow-hidden sm:mx-0" aria-label={`Open ${p.title}`}>
        <Cover
          id={p.id}
          title={p.title}
          category={p.category}
          size="md"
          className="cover-zoom aspect-[5/4] transition duration-700 group-hover:scale-[1.02] sm:aspect-[16/10]"
        />
      </Link>

      {/* Actions + caption */}
      <div className="space-y-3 pt-3 sm:px-4 sm:pb-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className="flex items-center gap-2 text-sm font-semibold text-charcoal">
            <Knots total={p.skills_needed.length} filled={hit} size="sm" />
            {matchLabel(hit, p.skills_needed.length)}
          </p>
          <p className="flex items-center gap-2 text-sm text-muted">
            <Knots total={p.team_size} filled={p.member_count} size="sm" />
            {p.member_count}/{p.team_size} members{open > 0 ? ` · ${open} open` : ""}
          </p>
        </div>
        <p className="line-clamp-2 text-[15px] leading-snug text-charcoal">
          <span className="font-semibold">{name.split(" ")[0]}</span> {p.description}
        </p>
        <Tags items={p.skills_needed} highlight={p.matched_skills} matchLabel="you have this" />
        <Link
          href={`/projects/${p.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-oxblood underline-offset-4 hover:underline"
        >
          View project <IconArrow className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
