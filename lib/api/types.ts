// Public types of the Crewmates backend API.
// Frontend code imports types from here (or from "@/lib/api"), never from Supabase.
// Database rows keep the database's snake_case column names.

export type {
  Profile,
  Project,
  ProjectStatus,
  RequestStatus,
  RankedProject,
  ProfileSummary,
  Member,
  Message,
} from "@/lib/types";

import type {
  Member,
  Message,
  Profile,
  ProfileSummary,
  Project,
  RequestStatus,
} from "@/lib/types";

// ---------------------------------------------------------------------------
// Results and errors
// ---------------------------------------------------------------------------

export type ErrorCode =
  | "NOT_SIGNED_IN" // no session; send the user to /login
  | "VALIDATION" // input failed a check; see error.field
  | "NOT_FOUND" // the project, request or person doesn't exist
  | "FORBIDDEN" // signed in, but not allowed to do this
  | "CONFLICT" // already done (e.g. already requested, already answered)
  | "TEAM_FULL" // the project's team has no open spots
  | "SERVER"; // anything unexpected

export type ApiError = {
  code: ErrorCode;
  message: string; // human-readable, safe to show to the user
  field?: string; // for VALIDATION: which input field is wrong
};

// Every mutation returns this. It never throws for expected failures.
export type ActionResult<T = null> = { ok: true; data: T } | { ok: false; error: ApiError };

// ---------------------------------------------------------------------------
// Inputs
// ---------------------------------------------------------------------------

export type ProfileInput = {
  full_name: string;
  branch: string | null; // one of BRANCHES, or null
  year: number | null; // 1-5, or null
  bio: string | null; // up to LIMITS.bioMax characters
  availability: string | null; // one of AVAILABILITY, or null
  skills: string[]; // from SKILLS, at least one
  interests: string[]; // from INTERESTS
  looking_for: string[]; // from CATEGORIES
};

export type ProjectInput = {
  title: string;
  description: string;
  category: string; // one of CATEGORIES
  team_size: number; // LIMITS.teamSizeMin..teamSizeMax, including the poster
  skills_needed: string[]; // from SKILLS, at least one
  tags: string[]; // from INTERESTS
};

// ---------------------------------------------------------------------------
// Read models (what the query functions return)
// ---------------------------------------------------------------------------

export type Viewer = {
  userId: string;
  email: string;
  profile: Profile;
};

export type HeaderUser = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
};

export type OwnerSummary = Pick<Profile, "id" | "full_name" | "avatar_url" | "branch" | "year">;

export type FollowState = {
  followers: number;
  following: number;
  isFollowing: boolean;
  isMe: boolean;
};

export type FollowingProject = Project & {
  owner: OwnerSummary;
  member_count: number;
  matched_skills: string[];
};

export type IncomingRequest = {
  id: string;
  message: string | null;
  created_at: string;
  user: ProfileSummary;
};

export type MyRequest = {
  id: string;
  status: RequestStatus;
  message: string | null;
};

export type ProjectDetail = {
  project: Project;
  owner: OwnerSummary;
  members: Member[]; // oldest first; the owner is always included
  isFull: boolean; // members.length >= project.team_size
  viewer: {
    isOwner: boolean;
    isMember: boolean; // true for the owner too
    myRequest: MyRequest | null; // the viewer's own request, if any
    canRequest: boolean; // true when a "Request to join" action is allowed right now
  };
  incomingRequests: IncomingRequest[]; // pending requests; only filled for the owner
  messages: Message[]; // chat history, oldest first; only filled for members
  memberNames: Record<string, string>; // user id -> display name, for chat bubbles
};

export type ProfilePageData = {
  profile: Profile;
  projects: Project[]; // projects this person posted, newest first
  isMe: boolean;
};

export type OwnedProject = Project & { pending_requests: number };

export type SentRequest = {
  id: string;
  status: RequestStatus;
  project: Pick<Project, "id" | "title">;
};

export type MyProjects = {
  owned: OwnedProject[]; // projects I posted, newest first
  joined: Project[]; // teams I'm a member (not owner) of
  requests: SentRequest[]; // my pending and declined requests, newest first
};
