import "server-only";
// STAND-IN for the follow API requested in docs/backend-request-follows.md.
// Follows live in a cookie on this device. When the backend ships, replace imports of
// "@/app/_follows/queries" with "@/lib/api/queries" and delete this folder.
import { cookies } from "next/headers";
import { getProfilePage, getProjectDetail, requireViewer } from "@/lib/api/queries";
import type { FollowState, FollowingProject } from "./types";

export const FOLLOW_COOKIE = "cm_following";

export async function readFollowing(): Promise<string[]> {
  const raw = (await cookies()).get(FOLLOW_COOKIE)?.value;
  if (!raw) return [];
  try {
    const ids = JSON.parse(raw);
    return Array.isArray(ids) ? ids.filter((x): x is string => typeof x === "string").slice(0, 200) : [];
  } catch {
    return [];
  }
}

export async function getFollowState(userId: string): Promise<FollowState> {
  const { profile: me } = await requireViewer();
  const following = await readFollowing();
  const isMe = me.id === userId;
  return {
    followers: null,
    following: isMe ? following.length : null,
    isFollowing: !isMe && following.includes(userId),
    isMe,
  };
}

export async function getFollowingFeed(): Promise<FollowingProject[]> {
  const { profile: me } = await requireViewer();
  const ids = (await readFollowing()).slice(0, 40);
  const pages = await Promise.all(ids.map((id) => getProfilePage(id)));
  const projects = pages
    .flatMap((p) => (p ? p.projects.map((proj) => ({ proj, owner: p.profile })) : []))
    .filter(({ proj }) => proj.owner_id !== me.id && proj.status === "recruiting")
    .sort((a, b) => b.proj.created_at.localeCompare(a.proj.created_at))
    .slice(0, 20);

  const details = await Promise.all(projects.map(({ proj }) => getProjectDetail(proj.id)));
  return projects.map(({ proj, owner }, i) => ({
    ...proj,
    owner: {
      id: owner.id,
      full_name: owner.full_name,
      avatar_url: owner.avatar_url,
      branch: owner.branch,
      year: owner.year,
    },
    member_count: details[i]?.members.length ?? 1,
    matched_skills: proj.skills_needed.filter((s) => me.skills.includes(s)),
  }));
}
