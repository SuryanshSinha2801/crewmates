// Crewmates backend API: the only module frontend code should import data functions from.
//
//   Server Components (pages, layouts):  import { getFeed, requireViewer, ... } from "@/lib/api/queries";
//   Mutations (server or client):        import { createProject, ... } from "@/lib/api/actions";
//   Client Components only:              import { signInWithGoogle, sendMessage, ... } from "@/lib/api/client";
//   Types, validation, constants:        import from "@/lib/api" (this file) — safe everywhere.
//
// Never import from "@/lib/supabase/*" in frontend code.

export * from "./types";
export * from "./validation";
export {
  SKILLS,
  INTERESTS,
  CATEGORIES,
  AVAILABILITY,
  BRANCHES,
  LIMITS,
  PROJECT_STATUSES,
} from "@/lib/constants";
