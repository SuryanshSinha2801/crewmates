"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { AVAILABILITY, BRANCHES, CATEGORIES, INTERESTS, SKILLS } from "@/lib/constants";

// Keep only values from the fixed vocabulary, so matching stays exact.
function pick(form: FormData, name: string, allowed: readonly string[]) {
  return form
    .getAll(name)
    .map(String)
    .filter((v) => allowed.includes(v));
}

export async function updateProfile(form: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const welcome = form.get("welcome") === "1";
  const back = (error: string) =>
    redirect(`/profile/edit?${welcome ? "welcome=1&" : ""}error=${encodeURIComponent(error)}`);

  const fullName = String(form.get("full_name") ?? "").trim();
  const branch = String(form.get("branch") ?? "");
  const year = Number(form.get("year"));
  const bio = String(form.get("bio") ?? "").trim().slice(0, 500);
  const availability = String(form.get("availability") ?? "");
  const skills = pick(form, "skills", SKILLS);
  const interests = pick(form, "interests", INTERESTS);
  const lookingFor = pick(form, "looking_for", CATEGORIES);

  if (!fullName) back("Please add your name.");
  if (skills.length === 0) back("Pick at least one skill, so we can match you to projects.");

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      branch: BRANCHES.includes(branch as (typeof BRANCHES)[number]) ? branch : null,
      year: year >= 1 && year <= 5 ? year : null,
      bio: bio || null,
      availability: AVAILABILITY.includes(availability as (typeof AVAILABILITY)[number]) ? availability : null,
      skills,
      interests,
      looking_for: lookingFor,
      onboarded: true,
    })
    .eq("id", user.id);

  if (error) back(error.message);

  revalidatePath("/", "layout");
  redirect(welcome ? "/" : `/profile/${user.id}`);
}
