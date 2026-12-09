"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ProjectStatus } from "@/lib/types";

async function signedIn() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

function done(projectId: string, error?: string | null) {
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/");
  revalidatePath("/my");
  redirect(`/projects/${projectId}${error ? `?error=${encodeURIComponent(error)}` : ""}`);
}

export async function requestToJoin(projectId: string, form: FormData) {
  const { supabase, user } = await signedIn();
  const message = String(form.get("message") ?? "").trim().slice(0, 500);
  const { error } = await supabase
    .from("join_requests")
    .insert({ project_id: projectId, user_id: user.id, message: message || null });
  done(projectId, error && (error.code === "23505" ? "You already asked to join this project." : error.message));
}

export async function cancelRequest(projectId: string) {
  const { supabase, user } = await signedIn();
  const { error } = await supabase
    .from("join_requests")
    .delete()
    .eq("project_id", projectId)
    .eq("user_id", user.id)
    .eq("status", "pending");
  done(projectId, error?.message);
}

export async function respondToRequest(projectId: string, requestId: string, accept: boolean) {
  const { supabase } = await signedIn();
  const { error } = await supabase.rpc("respond_to_join_request", {
    p_request_id: requestId,
    p_accept: accept,
  });
  done(projectId, error?.message);
}

export async function leaveProject(projectId: string) {
  const { supabase, user } = await signedIn();
  const { error } = await supabase
    .from("project_members")
    .delete()
    .eq("project_id", projectId)
    .eq("user_id", user.id)
    .eq("role", "member");
  done(projectId, error?.message);
}

export async function removeMember(projectId: string, userId: string) {
  const { supabase } = await signedIn();
  const { error } = await supabase
    .from("project_members")
    .delete()
    .eq("project_id", projectId)
    .eq("user_id", userId)
    .eq("role", "member");
  done(projectId, error?.message);
}

export async function setStatus(projectId: string, form: FormData) {
  const { supabase } = await signedIn();
  const status = String(form.get("status")) as ProjectStatus;
  if (!["recruiting", "in_progress", "completed"].includes(status)) done(projectId, "Unknown status.");
  const { error } = await supabase.from("projects").update({ status }).eq("id", projectId);
  done(projectId, error?.message);
}

export async function deleteProject(projectId: string) {
  const { supabase } = await signedIn();
  const { error } = await supabase.from("projects").delete().eq("id", projectId);
  if (error) done(projectId, error.message);
  revalidatePath("/");
  revalidatePath("/my");
  redirect("/my");
}
