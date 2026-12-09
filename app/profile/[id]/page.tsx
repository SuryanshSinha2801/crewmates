import Link from "next/link";
import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import type { Profile, Project } from "@/lib/types";
import { Avatar } from "@/components/avatar";
import { Tags } from "@/components/tags";
import { Card, PageShell, StatusBadge, secondaryButtonClass } from "@/components/ui";

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, profile: me } = await requireProfile();

  const { data: person } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle<Profile>();
  if (!person) notFound();

  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .eq("owner_id", id)
    .order("created_at", { ascending: false })
    .returns<Project[]>();

  const isMe = me.id === person.id;

  return (
    <PageShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <Card>
          <div className="flex flex-wrap items-start gap-4">
            <Avatar name={person.full_name ?? person.email} url={person.avatar_url} size={64} />
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-bold text-slate-900">{person.full_name ?? "VIT student"}</h1>
              <p className="text-sm text-slate-600">
                {[person.branch, person.year && `Year ${person.year}`, person.availability]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {person.bio && <p className="mt-3 text-slate-700">{person.bio}</p>}
            </div>
            {isMe && (
              <Link href="/profile/edit" className={secondaryButtonClass}>
                Edit profile
              </Link>
            )}
          </div>
        </Card>

        <Card className="space-y-5">
          <div>
            <h2 className="mb-2 text-sm font-semibold text-slate-800">Skills</h2>
            <Tags items={person.skills} highlight={isMe ? [] : me.skills} />
          </div>
          <div>
            <h2 className="mb-2 text-sm font-semibold text-slate-800">Interests</h2>
            <Tags items={person.interests} />
          </div>
          <div>
            <h2 className="mb-2 text-sm font-semibold text-slate-800">Looking for</h2>
            <Tags items={person.looking_for} />
          </div>
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-800">Projects posted</h2>
          {projects && projects.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {projects.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2">
                  <Link href={`/projects/${p.id}`} className="font-medium text-indigo-700 hover:underline">
                    {p.title}
                  </Link>
                  <StatusBadge status={p.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No projects posted yet.</p>
          )}
        </Card>
      </div>
    </PageShell>
  );
}
