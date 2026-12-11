import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { getMyProjects, requireViewer } from "@/lib/api/queries";
import { CoverDot } from "@/components/cover";
import { IconArrow, IconCreate } from "@/components/icons";
import { Card, EmptyState, PageHeader, PageShell, SectionTitle, StatusBadge, buttonClass } from "@/components/ui";

export const metadata: Metadata = { title: "Activity · Crewmates" };

function Row({ href, id, title, category, children }: { href: string; id: string; title: string; category?: string; children: ReactNode }) {
  return (
    <li>
      <Link href={href} className="group flex items-center gap-3 rounded-2xl px-2 py-2.5 transition hover:bg-sand/60">
        {category ? (
          <CoverDot id={id} category={category} title={title} size={44} />
        ) : (
          <span className="h-11 w-11 shrink-0 rounded-2xl bg-sand" aria-hidden />
        )}
        <span className="min-w-0 flex-1 truncate font-semibold text-charcoal">{title}</span>
        <span className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-2">{children}</span>
        <IconArrow className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-1" />
      </Link>
    </li>
  );
}

export default async function MyProjectsPage() {
  await requireViewer();
  const { owned, joined, requests } = await getMyProjects();
  const newRequests = owned.reduce((n, p) => n + p.pending_requests, 0);

  return (
    <PageShell width="md">
      <PageHeader
        eyebrow="Activity"
        title="My projects"
        action={
          <Link href="/projects/new" className={buttonClass}>
            <IconCreate className="h-5 w-5" /> Post a project
          </Link>
        }
      >
        {newRequests > 0
          ? `You have ${newRequests} new join request${newRequests === 1 ? "" : "s"} waiting.`
          : "Your posts, your teams and the requests you've sent."}
      </PageHeader>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="md:col-span-2">
          <SectionTitle count={owned.length || undefined}>Projects I posted</SectionTitle>
          {owned.length > 0 ? (
            <ul className="-mx-2">
              {owned.map((p) => (
                <Row key={p.id} href={`/projects/${p.id}`} id={p.id} title={p.title} category={p.category}>
                  {p.pending_requests > 0 && (
                    <span className="rounded-full bg-wine px-2.5 py-1 text-[11px] font-semibold text-paper">
                      {p.pending_requests} new request{p.pending_requests > 1 ? "s" : ""}
                    </span>
                  )}
                  <StatusBadge status={p.status} />
                </Row>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No projects yet"
              action={
                <Link href="/projects/new" className={buttonClass}>
                  <IconCreate className="h-5 w-5" /> Post a project
                </Link>
              }
            >
              Got an idea? Post it and build a team for it.
            </EmptyState>
          )}
        </Card>

        <Card>
          <SectionTitle count={joined.length || undefined}>Teams I&apos;m on</SectionTitle>
          {joined.length > 0 ? (
            <ul className="-mx-2">
              {joined.map((p) => (
                <Row key={p.id} href={`/projects/${p.id}`} id={p.id} title={p.title} category={p.category}>
                  <StatusBadge status={p.status} />
                </Row>
              ))}
            </ul>
          ) : (
            <EmptyState title="Not on a team yet">
              <Link href="/explore" className="font-semibold text-oxblood underline underline-offset-4">
                Explore projects
              </Link>{" "}
              to find one that needs your skills.
            </EmptyState>
          )}
        </Card>

        <Card>
          <SectionTitle count={requests.length || undefined}>My join requests</SectionTitle>
          {requests.length > 0 ? (
            <ul className="-mx-2">
              {requests.map((r) => (
                <Row key={r.id} href={`/projects/${r.project.id}`} id={r.project.id} title={r.project.title}>
                  <StatusBadge status={r.status} />
                </Row>
              ))}
            </ul>
          ) : (
            <EmptyState title="No open requests">Requests you send show up here until they&apos;re answered.</EmptyState>
          )}
        </Card>
      </div>
    </PageShell>
  );
}
