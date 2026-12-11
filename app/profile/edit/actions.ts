"use server";

import { redirect } from "next/navigation";
import { updateProfile } from "@/lib/api/actions";

// Form adapter: turns the profile form's FormData into a ProfileInput, calls the API,
// and redirects (the page shows ?error= messages).
export async function submitProfile(form: FormData) {
  const welcome = form.get("welcome") === "1";
  const year = Number(form.get("year"));

  const result = await updateProfile({
    full_name: String(form.get("full_name") ?? ""),
    branch: (form.get("branch") as string) || null,
    year: Number.isFinite(year) && year > 0 ? year : null,
    bio: (form.get("bio") as string) || null,
    availability: (form.get("availability") as string) || null,
    skills: form.getAll("skills").map(String),
    interests: form.getAll("interests").map(String),
    looking_for: form.getAll("looking_for").map(String),
  });

  if (!result.ok) {
    redirect(`/profile/edit?${welcome ? "welcome=1&" : ""}error=${encodeURIComponent(result.error.message)}`);
  }
  redirect(welcome ? "/" : "/my");
}
