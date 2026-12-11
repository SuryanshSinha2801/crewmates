"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { LIMITS, PROJECT_STATUSES } from "@/lib/constants";
import { fail, fromPg, ok } from "./errors";
import { validateJoinNote, validateProfile, validateProject } from "./validation";
import type { ActionResult, ProfileInput, ProjectInput, ProjectStatus } from "./types";

// Mutations (Server Functions). Call them from Client Components or from your own server actions.
// Each returns an ActionResult and never redirects, except signOut.
// After a successful change, every page is revalidated, so Server Components show fresh data.

async function session() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

function refresh() {
  revalidatePath("/", "layout");
}

/** Saves the signed-in student's profile and marks them onboarded. */
export async function updateProfile(input: ProfileInput): Promise<ActionResult> {
  const { supabase, user } = await session();
  if (!user) return fail("NOT_SIGNED_IN", "Please sign in again.");

  const { value, error: invalid } = validateProfile(input);
  if (invalid) return { ok: false, error: invalid };

  const { error } = await supabase
    .from("profiles")
    .update({ ...value, onboarded: true })
    .eq("id", user.id);
  if (error) return fromPg(error);

  refresh();
  return ok(null);
}

/** Posts a new project. The poster is added to its team automatically. Returns the new project's id. */
export async function createProject(input: ProjectInput): Promise<ActionResult<{ id: string }>> {
  const { supabase, user } = await session();
  if (!user) return fail("NOT_SIGNED_IN", "Please sign in again.");

  const { value, error: invalid } = validateProject(input);
  if (invalid) return { ok: false, error: invalid };

  const { data, error } = await supabase
    .from("projects")
    .insert({ ...value, owner_id: user.id })
    .select("id")
    .single<{ id: string }>();
  if (error || !data) return fromPg(error);

  refresh();
  return ok({ id: data.id });
}

/** Asks to join a project, with an optional note to the poster. */
export async function requestToJoin(projectId: string, note?: string | null): Promise<ActionResult> {
  const { supabase, user } = await session();
  if (!user) return fail("NOT_SIGNED_IN", "Please sign in again.");

  const { value, error: invalid } = validateJoinNote(note);
  if (invalid) return { ok: false, error: invalid };

  const { error } = await supabase
    .from("join_requests")
    .insert({ project_id: projectId, user_id: user.id, message: value });
  if (error) {
    if (error.code === "23505") return fail("CONFLICT", "You already asked to join this project.");
    if (error.code === "42501") return fail("FORBIDDEN", "You're already on this team.");
    if (error.code === "23503") return fail("NOT_FOUND", "This project no longer exists.");
    return fromPg(error);
  }

  refresh();
  return ok(null);
}

/** Withdraws the signed-in student's pending request for a project. */
export async function cancelRequest(projectId: string): Promise<ActionResult> {
  const { supabase, user } = await session();
  if (!user) return fail("NOT_SIGNED_IN", "Please sign in again.");

  const { data, error } = await supabase
    .from("join_requests")
    .delete()
    .eq("project_id", projectId)
    .eq("user_id", user.id)
    .eq("status", "pending")
    .select("id");
  if (error) return fromPg(error);
  if (!data?.length) return fail("NOT_FOUND", "There's no pending request to cancel.");

  refresh();
  return ok(null);
}

/** Accepts or declines a join request. Only the project's poster may call it. */
export async function respondToRequest(requestId: string, accept: boolean): Promise<ActionResult> {
  const { supabase, user } = await session();
  if (!user) return fail("NOT_SIGNED_IN", "Please sign in again.");

  const { error } = await supabase.rpc("respond_to_join_request", {
    p_request_id: requestId,
    p_accept: accept,
  });
  if (error) return fromPg(error);

  refresh();
  return ok(null);
}

/** The signed-in student leaves a team they joined. The poster can't leave their own project. */
export async function leaveProject(projectId: string): Promise<ActionResult> {
  const { supabase, user } = await session();
  if (!user) return fail("NOT_SIGNED_IN", "Please sign in again.");

  const { data, error } = await supabase
    .from("project_members")
    .delete()
    .eq("project_id", projectId)
    .eq("user_id", user.id)
    .eq("role", "member")
    .select("user_id");
  if (error) return fromPg(error);
  if (!data?.length) return fail("NOT_FOUND", "You're not a member of this team.");

  refresh();
  return ok(null);
}

/** The poster removes a member from their team. */
export async function removeMember(projectId: string, userId: string): Promise<ActionResult> {
  const { supabase, user } = await session();
  if (!user) return fail("NOT_SIGNED_IN", "Please sign in again.");

  const { data, error } = await supabase
    .from("project_members")
    .delete()
    .eq("project_id", projectId)
    .eq("user_id", userId)
    .eq("role", "member")
    .select("user_id");
  if (error) return fromPg(error);
  if (!data?.length) return fail("FORBIDDEN", "Only the student who posted this project can remove members.");

  refresh();
  return ok(null);
}

/** The poster changes the project's status. Only "recruiting" projects appear in the feed. */
export async function setProjectStatus(projectId: string, status: ProjectStatus): Promise<ActionResult> {
  const { supabase, user } = await session();
  if (!user) return fail("NOT_SIGNED_IN", "Please sign in again.");
  if (!PROJECT_STATUSES.includes(status)) return fail("VALIDATION", "Unknown status.", "status");

  const { data, error } = await supabase.from("projects").update({ status }).eq("id", projectId).select("id");
  if (error) return fromPg(error);
  if (!data?.length) return fail("FORBIDDEN", "Only the student who posted this project can change it.");

  refresh();
  return ok(null);
}

/** The poster changes team capacity without dropping below the current member count. */
export async function setProjectTeamSize(projectId: string, rawTeamSize: string): Promise<ActionResult> {
  const { supabase, user } = await session();
  if (!user) return fail("NOT_SIGNED_IN", "Please sign in again.");

  const teamSize = Number(rawTeamSize);
  if (!Number.isInteger(teamSize) || teamSize < LIMITS.teamSizeMin || teamSize > LIMITS.teamSizeMax) {
    return fail(
      "VALIDATION",
      `Team capacity must be between ${LIMITS.teamSizeMin} and ${LIMITS.teamSizeMax}.`,
      "team_size",
    );
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("owner_id")
    .eq("id", projectId)
    .maybeSingle<{ owner_id: string }>();
  if (projectError) return fromPg(projectError);
  if (!project) return fail("NOT_FOUND", "This project no longer exists.");
  if (project.owner_id !== user.id) return fail("FORBIDDEN", "Only the project owner can change team capacity.");

  const { count, error: memberError } = await supabase
    .from("project_members")
    .select("user_id", { count: "exact", head: true })
    .eq("project_id", projectId);
  if (memberError) return fromPg(memberError);
  if (teamSize < (count ?? 0)) {
    return fail("VALIDATION", `Capacity can't be lower than the ${count} current team members.`, "team_size");
  }

  const { data, error } = await supabase
    .from("projects")
    .update({ team_size: teamSize })
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .select("id");
  if (error) return fromPg(error);
  if (!data?.length) return fail("FORBIDDEN", "Only the project owner can change team capacity.");

  refresh();
  return ok(null);
}

/** Follows another student's profile. Repeating the action is a no-op. */
export async function followUser(userId: string): Promise<ActionResult> {
  const { supabase, user } = await session();
  if (!user) return fail("NOT_SIGNED_IN", "Please sign in again.");
  if (user.id === userId) return fail("VALIDATION", "You can't follow yourself.");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle<{ id: string }>();
  if (profileError) return fromPg(profileError);
  if (!profile) return fail("NOT_FOUND", "That student could not be found.");

  const { error } = await supabase.from("follows").insert({ follower_id: user.id, followee_id: userId });
  if (error?.code === "23505") return ok(null);
  if (error?.code === "23503") return fail("NOT_FOUND", "That student could not be found.");
  if (error) return fromPg(error);

  refresh();
  return ok(null);
}

/** Removes the signed-in student's follow of another profile. */
export async function unfollowUser(userId: string): Promise<ActionResult> {
  const { supabase, user } = await session();
  if (!user) return fail("NOT_SIGNED_IN", "Please sign in again.");

  const { error } = await supabase
    .from("follows")
    .delete()
    .eq("follower_id", user.id)
    .eq("followee_id", userId);
  if (error) return fromPg(error);

  refresh();
  return ok(null);
}

/** The poster deletes their project, with its requests, team and chat. Cannot be undone. */
export async function deleteProject(projectId: string): Promise<ActionResult> {
  const { supabase, user } = await session();
  if (!user) return fail("NOT_SIGNED_IN", "Please sign in again.");

  const { data, error } = await supabase.from("projects").delete().eq("id", projectId).select("id");
  if (error) return fromPg(error);
  if (!data?.length) return fail("FORBIDDEN", "Only the student who posted this project can delete it.");

  refresh();
  return ok(null);
}

/** Signs out and redirects to /login. Usable directly as a form action. */
export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  refresh();
  redirect("/login");
}
