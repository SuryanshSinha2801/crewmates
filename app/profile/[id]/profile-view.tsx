import Link from "next/link";
import type { Profile, Project } from "@/lib/api";
import type { FollowState } from "@/app/_follows/types";
import { Avatar } from "@/components/avatar";
import { CoverArt, CoverTile, Mesh, toneFor } from "@/components/cover";
import { CountUp, Tilt } from "@/components/motion";
import { Tags } from "@/components/tags";
import { Tabs } from "@/components/tabs";
import { IconActivity, IconCheck, IconCreate, IconGrid, IconSpark, IconUser } from "@/components/icons";
import { firstName } from "@/components/format";
import { EmptyState, StatusBadge, buttonClass } from "@/components/ui";
import { FollowButton } from "./follow-button";

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <li className="flex flex-col items-center sm:flex-row sm:items-baseline sm:gap-1.5">
      <CountUp to={n} className="text-lg font-semibold text-charcoal tabular-nums" />
      <span className="text-[13px] text-muted">{label}</span>
    </li>
  );
}

export function ProfileView({
  person,
  projects,
  isMe,
  me,
  follow,
}: {
  person: Profile;
  projects: Project[];
  isMe: boolean;
  me: Profile;
  follow: FollowState;
}) {
  const name = person.full_name ?? "VIT student";
  const first = firstName(person.full_name, "They");
  const shared = isMe ? [] : person.skills.filter((s) => me.skills.includes(s));
  const meta = [person.branch, person.year && `Year ${person.year}`].filter(Boolean).join(" · ");
  const signature = toneFor(person.looking_for[0] ?? projects[0]?.category ?? "Startup Idea");
  const recruiting = projects.filter((p) => p.status === "recruiting").length;

  // ── Tab panels ──
  const projectsPanel =
    projects.length > 0 ? (
      <ul className="mt-1 grid grid-cols-3 gap-1 sm:gap-1.5">
        {projects.map((p) => (
          <li key={p.id}>
            <Tilt max={10}>
            <CoverTile
              id={p.id}
              title={p.title}
              category={p.category}
              badge={p.status !== "recruiting" ? <StatusBadge status={p.status} /> : undefined}
            />
            </Tilt>
          </li>
        ))}
      </ul>
    ) : (
      <div className="mt-6">
        <EmptyState
          title={isMe ? "Share your first project" : "No projects yet"}
          action={
            isMe ? (
              <Link href="/projects/new" className={buttonClass}>
                <IconCreate className="h-5 w-5" /> Post a project
              </Link>
            ) : undefined
          }
        >
          {isMe ? "When you post a project, it shows up here." : `When ${first} posts a project, it shows up here.`}
        </EmptyState>
      </div>
    );

  const skillsPanel = (
    <div className="mt-6 space-y-6">
      {!isMe && shared.length > 0 && (
        <div className="rounded-3xl bg-oxblood p-5 text-ivory">
          <p className="text-sm text-rose">You both know</p>
          <p className="mt-1 text-2xl leading-tight font-semibold">
            {shared.length} skill{shared.length === 1 ? "" : "s"} in common
          </p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {shared.map((s) => (
              <li key={s} className="inline-flex items-center gap-1 rounded-full bg-ivory px-3 py-1 text-xs font-semibold text-oxblood">
                <IconCheck /> {s}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-charcoal">All skills</h3>
        <Tags items={person.skills} highlight={shared} matchLabel="you share this" />
      </div>
    </div>
  );

  const aboutPanel = (
    <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
      <div>
        <dt className="mb-2 text-sm font-semibold text-charcoal">Interests</dt>
        <dd>
          <Tags items={person.interests} />
        </dd>
      </div>
      <div>
        <dt className="mb-2 text-sm font-semibold text-charcoal">Looking for</dt>
        <dd>
          <Tags items={person.looking_for} />
        </dd>
      </div>
      <div>
        <dt className="mb-1 text-sm font-semibold text-charcoal">Branch and year</dt>
        <dd className="text-sm text-muted">{meta || "Not added yet"}</dd>
      </div>
      <div>
        <dt className="mb-1 text-sm font-semibold text-charcoal">Availability</dt>
        <dd className="text-sm text-muted">{person.availability ?? "Not added yet"}</dd>
      </div>
    </dl>
  );

  return (
    <main className="mx-auto w-full max-w-[935px] flex-1 pb-28 md:px-6 md:pt-8 md:pb-16">
      {/* Cover band: signature tone + generated art */}
      <div className="relative h-36 overflow-hidden sm:h-52 md:rounded-3xl" style={{ background: signature.bg }}>
        <div className="scroll-fade absolute inset-0 isolate">
          <Mesh seed={person.id} tone={signature} />
          <div className="absolute inset-0 opacity-30">
            <CoverArt seed={person.id} color={signature.fg} />
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/15 to-transparent" aria-hidden />
      </div>

      <div className="px-4 md:px-2">
        {/* Identity */}
        <section className="relative -mt-12 sm:-mt-16">
          <div className="flex flex-wrap items-end gap-4">
            <span className="enter ring-spin block rounded-full p-[3px]">
              <span className="block rounded-full bg-ivory p-1">
                <Avatar name={name} url={person.avatar_url} size={104} />
              </span>
            </span>
            <ul className="enter ml-auto flex gap-6 pb-2 sm:hidden" style={{ animationDelay: "80ms" }}>
              <Stat n={projects.length} label="projects" />
              {follow.followers !== null && <Stat n={follow.followers} label="followers" />}
              {follow.following !== null && <Stat n={follow.following} label="following" />}
              {follow.followers === null && follow.following === null && <Stat n={person.skills.length} label="skills" />}
            </ul>
          </div>

          <div className="enter mt-4 flex flex-wrap items-center gap-x-5 gap-y-3" style={{ animationDelay: "120ms" }}>
            <h1 className="text-[1.75rem] leading-tight font-semibold text-charcoal sm:text-[2rem]">{name}</h1>
            <div className="flex w-full gap-2 sm:w-auto">
              {isMe ? (
                <>
                  <Link href="/profile/edit" className="inline-flex min-h-10 flex-1 items-center justify-center rounded-xl bg-sand px-5 text-sm font-semibold text-charcoal hover:bg-sand-deep/60 sm:flex-none">
                    Edit profile
                  </Link>
                  <Link href="/my" className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-sand px-5 text-sm font-semibold text-charcoal hover:bg-sand-deep/60 sm:flex-none">
                    <IconActivity className="h-4 w-4" /> Activity
                  </Link>
                </>
              ) : (
                <FollowButton userId={person.id} initial={follow.isFollowing} />
              )}
            </div>
          </div>

          <ul className="enter mt-4 hidden gap-8 sm:flex" style={{ animationDelay: "160ms" }}>
            <Stat n={projects.length} label="projects" />
            {follow.followers !== null && <Stat n={follow.followers} label="followers" />}
            {follow.following !== null && <Stat n={follow.following} label="following" />}
            <Stat n={person.skills.length} label="skills" />
          </ul>

          <div className="enter mt-4 max-w-xl space-y-2" style={{ animationDelay: "200ms" }}>
            {meta && <p className="text-sm font-medium text-muted">{meta}</p>}
            {person.bio && <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-charcoal">{person.bio}</p>}
            <div className="flex flex-wrap gap-2 pt-1">
              {person.availability && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1 text-xs font-medium text-charcoal">
                  <span className="h-1.5 w-1.5 rounded-full bg-oxblood" aria-hidden />
                  {person.availability}
                </span>
              )}
              {recruiting > 0 && (
                <span className="inline-flex items-center rounded-full bg-oxblood px-3 py-1 text-xs font-medium text-ivory">
                  Recruiting for {recruiting} project{recruiting === 1 ? "" : "s"}
                </span>
              )}
              {!isMe && shared.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose/50 px-3 py-1 text-xs font-medium text-oxblood-900">
                  <IconCheck /> {shared.length} skill{shared.length === 1 ? "" : "s"} in common
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Highlights: the kinds of project they're after, each in its category tone */}
        {person.looking_for.length > 0 && (
          <section aria-label="Looking for" className="mt-7">
            <ul className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-1">
              {person.looking_for.map((c, i) => {
                const t = toneFor(c);
                return (
                  <li key={c} data-reveal="zoom" className="flex w-[76px] shrink-0 flex-col items-center gap-1.5">
                    <span className="ring-spin block rounded-full p-[3px]">
                      <span className="block rounded-full bg-ivory p-[3px]">
                        <span className="relative isolate block h-16 w-16 overflow-hidden rounded-full" style={{ background: t.bg }}>
                          <CoverArt seed={`${c}${i}`} color={t.art} />
                        </span>
                      </span>
                    </span>
                    <span className="w-full truncate text-center text-[11px] text-charcoal">{c}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Tabs */}
        <div className="mt-6">
          <Tabs
            tabs={[
              { label: "Projects", icon: <IconGrid />, panel: projectsPanel },
              { label: "Skills", icon: <IconSpark />, panel: skillsPanel },
              { label: "About", icon: <IconUser />, panel: aboutPanel },
            ]}
          />
        </div>
      </div>
    </main>
  );
}
