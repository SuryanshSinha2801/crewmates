import Link from "next/link";
import { redirect } from "next/navigation";
import { getFeed, getMyProjects, getViewer } from "@/lib/api/queries";
import { Landing } from "@/components/landing";
import { CoverDot } from "@/components/cover";
import { getFollowingFeed } from "@/app/_follows/queries";
import { Post } from "@/components/post";
import { IconCompass, IconCreate, IconPlus } from "@/components/icons";
import { firstName } from "@/components/format";
import { EmptyState, PageShell, buttonClass, secondaryButtonClass } from "@/components/ui";

// Home: signed-out visitors get the public landing page (Google's OAuth review needs a public
// home page); signed-in students get their feed.
export default async function HomePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const viewer = await getViewer();
  if (!viewer) return <Landing />;
  if (!viewer.profile.onboarded) redirect("/profile/edit?welcome=1");
  const { profile } = viewer;
  const { tab } = await searchParams;
  const following = tab === "following";

  const tabs = (
    <div role="tablist" aria-label="Feed" className="sticky top-14 z-30 -mx-4 mb-4 flex bg-ivory/90 px-4 backdrop-blur-md md:top-0 md:mx-0 md:px-0">
      {[
        { href: "/", label: "For you", on: !following },
        { href: "/?tab=following", label: "Following", on: following },
      ].map((t) => (
        <Link
          key={t.href}
          href={t.href}
          role="tab"
          aria-selected={t.on}
          className={`flex-1 border-b-2 py-3 text-center text-sm font-semibold transition ${
            t.on ? "border-oxblood text-charcoal" : "border-line text-muted hover:text-charcoal"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );

  return (
    <PageShell width="sm">
      <header className="enter mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Hi {firstName(profile.full_name)}</p>
          <h1 className="text-[1.75rem] leading-tight font-semibold text-charcoal">
            {following ? "From people you follow" : "Projects picked for you"}
          </h1>
        </div>
        <Link href="/profile/edit" className="shrink-0 text-sm font-semibold text-oxblood underline-offset-4 hover:underline">
          Update preferences
        </Link>
      </header>
      <TeamRail />
      {tabs}
      {following ? <FollowingFeed /> : <ForYouFeed />}
    </PageShell>
  );
}

async function ForYouFeed() {
  const projects = await getFeed();
  if (projects.length === 0) {
    return (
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
    );
  }
  const topIsMatch = projects[0].matched_skills.length > 0;
  return (
    <div className="space-y-6">
      {projects.map((p, i) => (
        <Post key={p.id} p={p} top={i === 0 && topIsMatch} />
      ))}
    </div>
  );
}

async function FollowingFeed() {
  const projects = await getFollowingFeed();
  if (projects.length === 0) {
    return (
      <EmptyState
        title="Nothing here yet"
        action={
          <Link href="/explore" className={secondaryButtonClass}>
            <IconCompass className="h-5 w-5" /> Explore projects
          </Link>
        }
      >
        Follow students from their profiles and their new projects show up here.
      </EmptyState>
    );
  }
  return (
    <div className="space-y-6">
      {projects.map((p) => (
        <Post
          key={p.id}
          p={{
            ...p,
            owner_name: p.owner.full_name,
            owner_avatar: p.owner.avatar_url,
            owner_meta: p.owner.branch,
          }}
        />
      ))}
    </div>
  );
}

/** Your teams as a row of circles, each with a slowly turning ring. Tap to open its chat. */
async function TeamRail() {
  const { owned, joined } = await getMyProjects();
  const teams = [...owned, ...joined];
  return (
    <nav aria-label="Your teams" className="no-scrollbar -mx-4 mb-4 flex gap-4 overflow-x-auto px-4 pt-1 pb-3">
      <Link href="/projects/new" className="group flex w-[72px] shrink-0 flex-col items-center gap-1.5">
        <span className="flex h-[68px] w-[68px] items-center justify-center rounded-full border-2 border-dashed border-wine/60 text-oxblood transition group-hover:rotate-90 group-active:scale-90">
          <IconPlus className="h-6 w-6" />
        </span>
        <span className="text-[11px] font-medium text-charcoal">New project</span>
      </Link>
      {teams.map((p, i) => (
        <Link
          key={p.id}
          href={`/chats/${p.id}`}
          className="enter group flex w-[72px] shrink-0 flex-col items-center gap-1.5"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <span className="ring-spin block rounded-full p-[3px] transition group-active:scale-90">
            <span className="block rounded-full bg-ivory p-[3px]">
              <span className="block overflow-hidden rounded-full">
                <CoverDot id={p.id} category={p.category} title={p.title} size={56} />
              </span>
            </span>
          </span>
          <span className="w-full truncate text-center text-[11px] text-charcoal">{p.title}</span>
        </Link>
      ))}
    </nav>
  );
}
