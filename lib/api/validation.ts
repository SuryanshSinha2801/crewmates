import { AVAILABILITY, BRANCHES, CATEGORIES, INTERESTS, LIMITS, SKILLS } from "@/lib/constants";
import type { ApiError, ProfileInput, ProjectInput } from "./types";

// Pure functions, safe on both server and client.
// The server actions run these too, so a client-side check is a convenience, not a guarantee.

const onlyFrom = (values: string[], allowed: readonly string[]) =>
  Array.from(new Set(values.filter((v) => allowed.includes(v))));

/** Cleans a profile input (trims text, drops unknown tags) and returns the first problem, if any. */
export function validateProfile(input: ProfileInput): { value: ProfileInput; error: ApiError | null } {
  const value: ProfileInput = {
    full_name: (input.full_name ?? "").trim(),
    branch: input.branch && (BRANCHES as readonly string[]).includes(input.branch) ? input.branch : null,
    year:
      typeof input.year === "number" && input.year >= LIMITS.yearMin && input.year <= LIMITS.yearMax
        ? Math.trunc(input.year)
        : null,
    bio: input.bio?.trim() ? input.bio.trim() : null,
    availability:
      input.availability && (AVAILABILITY as readonly string[]).includes(input.availability)
        ? input.availability
        : null,
    skills: onlyFrom(input.skills ?? [], SKILLS),
    interests: onlyFrom(input.interests ?? [], INTERESTS),
    looking_for: onlyFrom(input.looking_for ?? [], CATEGORIES),
  };

  let error: ApiError | null = null;
  if (!value.full_name) error = { code: "VALIDATION", field: "full_name", message: "Please add your name." };
  else if (value.full_name.length > LIMITS.fullNameMax)
    error = { code: "VALIDATION", field: "full_name", message: `Name must be ${LIMITS.fullNameMax} characters or fewer.` };
  else if (value.bio && value.bio.length > LIMITS.bioMax)
    error = { code: "VALIDATION", field: "bio", message: `Bio must be ${LIMITS.bioMax} characters or fewer.` };
  else if (value.skills.length === 0)
    error = { code: "VALIDATION", field: "skills", message: "Pick at least one skill, so we can match you to projects." };

  return { value, error };
}

/** Cleans a project input and returns the first problem, if any. */
export function validateProject(input: ProjectInput): { value: ProjectInput; error: ApiError | null } {
  const value: ProjectInput = {
    title: (input.title ?? "").trim(),
    description: (input.description ?? "").trim(),
    category: input.category,
    team_size: Number(input.team_size),
    skills_needed: onlyFrom(input.skills_needed ?? [], SKILLS),
    tags: onlyFrom(input.tags ?? [], INTERESTS),
  };

  let error: ApiError | null = null;
  if (value.title.length < LIMITS.titleMin || value.title.length > LIMITS.titleMax)
    error = { code: "VALIDATION", field: "title", message: `Title must be ${LIMITS.titleMin}–${LIMITS.titleMax} characters.` };
  else if (value.description.length < LIMITS.descriptionMin || value.description.length > LIMITS.descriptionMax)
    error = {
      code: "VALIDATION",
      field: "description",
      message: `Description must be ${LIMITS.descriptionMin}–${LIMITS.descriptionMax} characters.`,
    };
  else if (!(CATEGORIES as readonly string[]).includes(value.category))
    error = { code: "VALIDATION", field: "category", message: "Pick a category." };
  else if (
    !Number.isInteger(value.team_size) ||
    value.team_size < LIMITS.teamSizeMin ||
    value.team_size > LIMITS.teamSizeMax
  )
    error = {
      code: "VALIDATION",
      field: "team_size",
      message: `Team size must be between ${LIMITS.teamSizeMin} and ${LIMITS.teamSizeMax}.`,
    };
  else if (value.skills_needed.length === 0)
    error = { code: "VALIDATION", field: "skills_needed", message: "Pick at least one skill the project needs." };

  return { value, error };
}

/** Checks a join-request note. Returns the trimmed note (or null) and an error if it's too long. */
export function validateJoinNote(note: string | null | undefined): { value: string | null; error: ApiError | null } {
  const value = note?.trim() ? note.trim() : null;
  const error =
    value && value.length > LIMITS.joinNoteMax
      ? { code: "VALIDATION" as const, field: "message", message: `Note must be ${LIMITS.joinNoteMax} characters or fewer.` }
      : null;
  return { value, error };
}

/** Checks a chat message. */
export function validateMessage(body: string): { value: string; error: ApiError | null } {
  const value = (body ?? "").trim();
  let error: ApiError | null = null;
  if (!value) error = { code: "VALIDATION", field: "body", message: "Message can't be empty." };
  else if (value.length > LIMITS.messageMax)
    error = { code: "VALIDATION", field: "body", message: `Message must be ${LIMITS.messageMax} characters or fewer.` };
  return { value, error };
}
