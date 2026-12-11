"use server";

import { redirect } from "next/navigation";
import * as api from "@/lib/api/actions";
import type { ActionResult, ProjectStatus } from "@/lib/api";
import { errorQuery } from "@/components/format";

// Form adapters for the project page. Each calls the API and returns to the project page,
// with ?error= (and ?field=) when something went wrong.

function back(projectId: string, result: ActionResult, ok = "") {
  if (!result.ok) {
    if (result.error.code === "NOT_SIGNED_IN") redirect("/login");
    redirect(`/projects/${projectId}?${errorQuery(result.error.message, result.error.field)}`);
  }
  redirect(`/projects/${projectId}${ok}`);
}

export async function requestToJoin(projectId: string, form: FormData) {
  back(projectId, await api.requestToJoin(projectId, String(form.get("message") ?? "")), "?sent=1");
}

export async function cancelRequest(projectId: string) {
  back(projectId, await api.cancelRequest(projectId));
}

export async function respondToRequest(projectId: string, requestId: string, accept: boolean) {
  back(projectId, await api.respondToRequest(requestId, accept));
}

export async function leaveProject(projectId: string) {
  const result = await api.leaveProject(projectId);
  if (!result.ok) back(projectId, result);
  redirect("/my");
}

export async function removeMember(projectId: string, userId: string) {
  back(projectId, await api.removeMember(projectId, userId));
}

export async function setStatus(projectId: string, form: FormData) {
  back(projectId, await api.setProjectStatus(projectId, String(form.get("status")) as ProjectStatus));
}

export async function setTeamSize(projectId: string, form: FormData) {
  back(projectId, await api.setProjectTeamSize(projectId, String(form.get("team_size") ?? "")));
}

export async function deleteProject(projectId: string) {
  const result = await api.deleteProject(projectId);
  if (!result.ok) back(projectId, result);
  redirect("/my");
}
