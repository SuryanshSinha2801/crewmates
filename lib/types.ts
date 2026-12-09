export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  branch: string | null;
  year: number | null;
  bio: string | null;
  skills: string[];
  interests: string[];
  looking_for: string[];
  availability: string | null;
  onboarded: boolean;
  created_at: string;
};

export type ProjectStatus = "recruiting" | "in_progress" | "completed";

export type Project = {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  category: string;
  skills_needed: string[];
  tags: string[];
  team_size: number;
  status: ProjectStatus;
  created_at: string;
};

export type RequestStatus = "pending" | "accepted" | "declined";

// One row of the ranked_projects() feed function.
export type RankedProject = {
  id: string;
  title: string;
  description: string;
  category: string;
  skills_needed: string[];
  tags: string[];
  team_size: number;
  created_at: string;
  owner_id: string;
  owner_name: string | null;
  member_count: number;
  matched_skills: string[];
  matched_tags: string[];
  score: number;
  request_status: RequestStatus | null;
};

export type ProfileSummary = Pick<
  Profile,
  "id" | "full_name" | "avatar_url" | "branch" | "year" | "skills"
>;

export type Member = {
  role: "owner" | "member";
  joined_at: string;
  user: ProfileSummary;
};

export type Message = {
  id: number;
  project_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};
