// Types proposed in docs/backend-request-follows.md. Delete this file once @/lib/api exports them.
import type { OwnerSummary, Project } from "@/lib/api";

export type FollowState = {
  /** null until the backend can count followers; the UI hides the stat when null. */
  followers: number | null;
  /** null when it can't be known (the stand-in only knows the viewer's own list). */
  following: number | null;
  isFollowing: boolean;
  isMe: boolean;
};

export type FollowingProject = Project & {
  owner: OwnerSummary;
  member_count: number;
  matched_skills: string[];
};
