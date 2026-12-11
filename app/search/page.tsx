import type { Metadata } from "next";
import { getFeed, getMyProjects, requireViewer } from "@/lib/api/queries";
import type { Project } from "@/lib/api";
import { PageShell } from "@/components/ui";
import { SearchView, type SearchItem, type SearchPerson } from "./search-view";

export const metadata: Metadata = { title: "Search · Crewmates" };

// Searches what the student can see: every open project, plus their own projects and teams.
// People are the students who posted those projects (there's no people directory in the API yet).
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [{ q = "" }, { profile }, feed, mine] = await Promise.all([
    searchParams,
    requireViewer(),
    getFeed(),
    getMyProjects(),
  ]);

  const items = new Map<string, SearchItem>();
  for (const p of feed) {
    items.set(p.id, {
      id: p.id,
      title: p.title,
      description: p.description,
      category: p.category,
      skills: p.skills_needed,
      tags: p.tags,
      owner_id: p.owner_id,
      owner_name: p.owner_name,
      matched: p.matched_skills,
      relation: "open",
    });
  }
  const add = (p: Project, relation: SearchItem["relation"]) => {
    if (items.has(p.id)) return;
    items.set(p.id, {
      id: p.id,
      title: p.title,
      description: p.description,
      category: p.category,
      skills: p.skills_needed,
      tags: p.tags,
      owner_id: p.owner_id,
      owner_name: relation === "yours" ? profile.full_name : null,
      matched: [],
      relation,
    });
  };
  mine.owned.forEach((p) => add(p, "yours"));
  mine.joined.forEach((p) => add(p, "team"));

  const people = new Map<string, SearchPerson>();
  for (const p of feed) {
    if (!p.owner_name) continue;
    const person = people.get(p.owner_id) ?? { id: p.owner_id, name: p.owner_name, projects: 0 };
    person.projects += 1;
    people.set(p.owner_id, person);
  }

  return (
    <PageShell width="md">
      <SearchView items={[...items.values()]} people={[...people.values()]} initialQuery={q} />
    </PageShell>
  );
}
