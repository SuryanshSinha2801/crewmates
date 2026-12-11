"use server";
// STAND-IN for followUser / unfollowUser (see docs/backend-request-follows.md).
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getViewer } from "@/lib/api/queries";
import type { ActionResult } from "@/lib/api";
import { FOLLOW_COOKIE, readFollowing } from "./queries";

async function write(ids: string[]) {
  (await cookies()).set(FOLLOW_COOKIE, JSON.stringify(ids), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
  revalidatePath("/", "layout");
}

export async function followUser(userId: string): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: { code: "NOT_SIGNED_IN", message: "Please sign in again." } };
  if (viewer.userId === userId) {
    return { ok: false, error: { code: "VALIDATION", message: "You can't follow yourself." } };
  }
  const ids = await readFollowing();
  if (!ids.includes(userId)) await write([userId, ...ids]);
  return { ok: true, data: null };
}

export async function unfollowUser(userId: string): Promise<ActionResult> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: { code: "NOT_SIGNED_IN", message: "Please sign in again." } };
  await write((await readFollowing()).filter((id) => id !== userId));
  return { ok: true, data: null };
}
