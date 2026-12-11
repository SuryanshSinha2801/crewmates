"use server";

import { redirect } from "next/navigation";
import { createProject } from "@/lib/api/actions";

// Form adapter for the "Post a project" form.
export async function submitProject(form: FormData) {
  const result = await createProject({
    title: String(form.get("title") ?? ""),
    description: String(form.get("description") ?? ""),
    category: String(form.get("category") ?? ""),
    team_size: Number(form.get("team_size")),
    skills_needed: form.getAll("skills_needed").map(String),
    tags: form.getAll("tags").map(String),
  });

  if (!result.ok) redirect(`/projects/new?error=${encodeURIComponent(result.error.message)}`);
  redirect(`/projects/${result.data.id}?posted=1`);
}
