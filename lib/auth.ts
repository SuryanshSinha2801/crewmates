import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

// The signed-in user and their profile. Sends signed-out visitors to /login.
// With requireOnboarded, students who haven't filled in their profile are
// sent to the profile form first.
export async function requireProfile({ requireOnboarded = true } = {}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single<Profile>();

  if (!profile) {
    // No profile means the sign-up trigger rejected or never ran.
    await supabase.auth.signOut();
    redirect("/login?error=no_profile");
  }

  if (requireOnboarded && !profile.onboarded) redirect("/profile/edit?welcome=1");

  return { supabase, user, profile };
}
