"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, INTERESTS, SKILLS } from "@/lib/constants";

function pick(form: FormData, name: string, allowed: readonly string[]) {
  return form
    .getAll(name)
    .map(String)
    .filter((v) => allowed.includes(v));
}

export async function createProject(form: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const back = (error: string) => redirect(`/projects/new?error=${encodeURIComponent(error)}`);

  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const category = String(form.get("category") ?? "");
  const teamSize = Number(form.get("team_size"));
  const skillsNeeded = pick(form, "skills_needed", SKILLS);
  const tags = pick(form, "tags", INTERESTS);

  if (title.length < 3) back("Give the project a title of at least 3 characters.");
  if (description.length < 10) back("Describe the project in at least a sentence.");
  if (!CATEGORIES.includes(category as (typeof CATEGORIES)[number])) back("Pick a category.");
  if (!(teamSize >= 2 && teamSize <= 20)) back("Team size must be between 2 and 20.");
  if (skillsNeeded.length === 0) back("Pick at least one skill you need, so the right people see it.");

  const { data, error } = await supabase
    .from("projects")
    .insert({
      owner_id: user.id,
      title,
      description,
      category,
      team_size: teamSize,
      skills_needed: skillsNeeded,
      tags,
    })
    .select("id")
    .single();

  if (error || !data) back(error?.message ?? "Couldn't post the project.");

  revalidatePath("/");
  redirect(`/projects/${data!.id}?posted=1`);
}
