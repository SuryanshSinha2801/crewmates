import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type {
  HeaderUser,
  FollowState,
  FollowingProject,
  IncomingRequest,
  Member,
  Message,
  MyProjects,
  MyRequest,
  OwnedProject,
  OwnerSummary,
  Profile,
  ProfilePageData,
  Project,
  ProjectDetail,
  RankedProject,
  SentRequest,
  Viewer,
} from "./types";

// Read functions for Server Components (pages and layouts).
// They throw on unexpected database errors, so put an error.tsx next to pages that use them.

/** The signed-in student and their profile, or null when signed out. Never redirects. */
export async function getViewer(): Promise<Viewer | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<Profile>();
  if (error) throw new Error(error.message);
  if (!profile) return null;

  return { userId: user.id, email: user.email ?? profile.email, profile };
}

/**
 * Like getViewer, but for pages that need a signed-in student:
 * - signed out (or no profile) → redirects to /login
 * - profile not filled in yet → redirects to /profile/edit?welcome=1 (unless requireOnboarded is false)
 */
export async function requireViewer({ requireOnboarded = true } = {}): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (requireOnboarded && !viewer.profile.onboarded) redirect("/profile/edit?welcome=1");
  return viewer;
}

/** Minimal data for a header or nav bar, or null when signed out. Never redirects. */
export async function getHeaderUser(): Promise<HeaderUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("profiles")
    .select("full_name, avatar_url")
    .eq("id", user.id)
    .maybeSingle<{ full_name: string | null; avatar_url: string | null }>();
  return {
    id: user.id,
    email: user.email ?? "",
    full_name: data?.full_name ?? null,
    avatar_url: data?.avatar_url ?? null,
  };
}

/**
 * The ranked feed for the signed-in student, best match first.
 * Leaves out the student's own projects, teams they're on, full teams and non-recruiting projects.
 */
export async function getFeed(): Promise<RankedProject[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("ranked_projects");
  if (error) throw new Error(error.message);
  return ((data ?? []) as RankedProject[]).map((p) => ({ ...p, score: Number(p.score) }));
}

/** Counts follows for a profile and reports whether the signed-in student follows them. */
export async function getFollowState(userId: string): Promise<FollowState> {
  const { userId: viewerId } = await requireViewer();
  const supabase = await createClient();
  const [followers, following, relationship] = await Promise.all([
    supabase.from("follows").select("follower_id", { count: "exact", head: true }).eq("followee_id", userId),
    supabase.from("follows").select("followee_id", { count: "exact", head: true }).eq("follower_id", userId),
    supabase
      .from("follows")
      .select("follower_id")
      .eq("follower_id", viewerId)
      .eq("followee_id", userId)
      .maybeSingle<{ follower_id: string }>(),
  ]);
  for (const result of [followers, following, relationship]) {
    if (result.error) throw new Error(result.error.message);
  }

  return {
    followers: followers.count ?? 0,
    following: following.count ?? 0,
    isFollowing: Boolean(relationship.data),
    isMe: viewerId === userId,
  };
}

/** Newest recruiting projects from followed students, using the same open-project filters as For You. */
export async function getFollowingFeed(): Promise<FollowingProject[]> {
  const { userId } = await requireViewer();
  const supabase = await createClient();
  const [follows, feed] = await Promise.all([
    supabase.from("follows").select("followee_id").eq("follower_id", userId),
    getFeed(),
  ]);
  if (follows.error) throw new Error(follows.error.message);

  const followeeIds = new Set((follows.data ?? []).map((row) => row.followee_id));
  const projects = feed
    .filter((project) => followeeIds.has(project.owner_id))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 20);
  if (projects.length === 0) return [];

  const ownerIds = [...new Set(projects.map((project) => project.owner_id))];
  const { data: owners, error: ownersError } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url, branch, year")
    .in("id", ownerIds)
    .returns<OwnerSummary[]>();
  if (ownersError) throw new Error(ownersError.message);

  const ownersById = new Map((owners ?? []).map((owner) => [owner.id, owner]));
  return projects.flatMap((project): FollowingProject[] => {
    const owner = ownersById.get(project.owner_id);
    if (!owner) return [];
    return [{
      id: project.id,
      owner_id: project.owner_id,
      title: project.title,
      description: project.description,
      category: project.category,
      skills_needed: project.skills_needed,
      tags: project.tags,
      team_size: project.team_size,
      status: "recruiting",
      created_at: project.created_at,
      owner,
      member_count: project.member_count,
      matched_skills: project.matched_skills,
    }];
  });
}

/** Everything the project page needs, shaped for the signed-in student. Null if the project doesn't exist. */
export async function getProjectDetail(projectId: string): Promise<ProjectDetail | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: row, error } = await supabase
    .from("projects")
    .select("*, owner:profiles!projects_owner_id_fkey(id, full_name, avatar_url, branch, year)")
    .eq("id", projectId)
    .maybeSingle<Project & { owner: OwnerSummary }>();
  if (error) throw new Error(error.message);
  if (!row) return null;
  const { owner, ...project } = row;

  const { data: membersData, error: membersError } = await supabase
    .from("project_members")
    .select("role, joined_at, user:profiles(id, full_name, avatar_url, branch, year, skills)")
    .eq("project_id", projectId)
    .order("joined_at")
    .returns<Member[]>();
  if (membersError) throw new Error(membersError.message);
  const members = membersData ?? [];

  const isOwner = project.owner_id === user.id;
  const isMember = members.some((m) => m.user.id === user.id);
  const isFull = members.length >= project.team_size;

  const { data: myRequest } = await supabase
    .from("join_requests")
    .select("id, status, message")
    .eq("project_id", projectId)
    .eq("user_id", user.id)
    .maybeSingle<MyRequest>();

  let incomingRequests: IncomingRequest[] = [];
  if (isOwner) {
    const { data, error: reqError } = await supabase
      .from("join_requests")
      .select("id, message, created_at, user:profiles(id, full_name, avatar_url, branch, year, skills)")
      .eq("project_id", projectId)
      .eq("status", "pending")
      .order("created_at")
      .returns<IncomingRequest[]>();
    if (reqError) throw new Error(reqError.message);
    incomingRequests = data ?? [];
  }

  let messages: Message[] = [];
  if (isMember) {
    const { data, error: msgError } = await supabase
      .from("messages")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: true })
      .limit(500)
      .returns<Message[]>();
    if (msgError) throw new Error(msgError.message);
    messages = data ?? [];
  }

  const canRequest = !isMember && !myRequest && project.status === "recruiting" && !isFull;
  const memberNames = Object.fromEntries(members.map((m) => [m.user.id, m.user.full_name ?? "Teammate"]));

  return {
    project,
    owner,
    members,
    isFull,
    viewer: { isOwner, isMember, myRequest: myRequest ?? null, canRequest },
    incomingRequests,
    messages,
    memberNames,
  };
}

/** A student's public profile and the projects they posted. Null if they don't exist. */
export async function getProfilePage(userId: string): Promise<ProfilePageData | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle<Profile>();
  if (error) throw new Error(error.message);
  if (!profile) return null;

  const { data: projects, error: projError } = await supabase
    .from("projects")
    .select("*")
    .eq("owner_id", userId)
    .order("created_at", { ascending: false })
    .returns<Project[]>();
  if (projError) throw new Error(projError.message);

  return { profile, projects: projects ?? [], isMe: user.id === userId };
}

/** The signed-in student's own projects, teams and requests. */
export async function getMyProjects(): Promise<MyProjects> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { owned: [], joined: [], requests: [] };

  const [owned, joined, requests] = await Promise.all([
    supabase
      .from("projects")
      .select("*, join_requests(status)")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })
      .returns<(Project & { join_requests: { status: string }[] })[]>(),
    supabase
      .from("project_members")
      .select("project:projects(*)")
      .eq("user_id", user.id)
      .eq("role", "member")
      .returns<{ project: Project }[]>(),
    supabase
      .from("join_requests")
      .select("id, status, project:projects(id, title)")
      .eq("user_id", user.id)
      .neq("status", "accepted")
      .order("created_at", { ascending: false })
      .returns<SentRequest[]>(),
  ]);
  for (const r of [owned, joined, requests]) if (r.error) throw new Error(r.error.message);

  return {
    owned: (owned.data ?? []).map(({ join_requests, ...p }): OwnedProject => ({
      ...p,
      pending_requests: join_requests.filter((r) => r.status === "pending").length,
    })),
    joined: (joined.data ?? []).map((j) => j.project),
    requests: requests.data ?? [],
  };
}
