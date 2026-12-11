"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateProfile } from "@/lib/api/actions";
import {
  AVAILABILITY,
  BRANCHES,
  CATEGORIES,
  INTERESTS,
  LIMITS,
  SKILLS,
  validateProfile,
  type ApiError,
  type Profile,
} from "@/lib/api";
import { TagPicker } from "@/components/tags";
import { Card, Field, Notice, buttonClass, inputClass } from "@/components/ui";

export function ProfileForm({ profile, welcome }: { profile: Profile; welcome: boolean }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, start] = useTransition();
  const fieldErr = (f: string) => (error?.field === f ? error.message : null);

  function focusField(field?: string) {
    if (!field) return;
    const el = formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    el?.focus({ preventScroll: true });
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const year = Number(form.get("year"));
    const input = {
      full_name: String(form.get("full_name") ?? ""),
      branch: (form.get("branch") as string) || null,
      year: Number.isFinite(year) && year > 0 ? year : null,
      bio: (form.get("bio") as string) || null,
      availability: (form.get("availability") as string) || null,
      skills: form.getAll("skills").map(String),
      interests: form.getAll("interests").map(String),
      looking_for: form.getAll("looking_for").map(String),
    };
    const check = validateProfile(input);
    if (check.error) {
      setError(check.error);
      focusField(check.error.field);
      return;
    }
    setError(null);
    start(async () => {
      const result = await updateProfile(check.value);
      if (result.ok) router.push(welcome ? "/" : `/profile/${profile.id}`);
      else if (result.error.code === "NOT_SIGNED_IN") router.push("/login");
      else {
        setError(result.error);
        focusField(result.error.field);
      }
    });
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-5">
      {error && !error.field && <Notice>{error.message}</Notice>}

      <Card tone="ink" className="space-y-1">
        <p className="text-xl leading-tight font-semibold">Skills count most in matching.</p>
        <p className="text-sm text-rose">Pick the skills you actually have. Your feed ranks projects by them first.</p>
      </Card>

      <Card className="space-y-8">
        <Field label="Your skills" hint="Pick at least one." error={fieldErr("skills")}>
          <TagPicker name="skills" options={SKILLS} selected={profile.skills} />
        </Field>
      </Card>

      <Card className="space-y-6">
        <Field label="Name" htmlFor="full_name" error={fieldErr("full_name")}>
          <input
            id="full_name"
            name="full_name"
            required
            maxLength={LIMITS.fullNameMax}
            autoComplete="name"
            aria-invalid={!!fieldErr("full_name")}
            defaultValue={profile.full_name ?? ""}
            className={inputClass}
          />
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Branch" htmlFor="branch">
            <select id="branch" name="branch" defaultValue={profile.branch ?? ""} className={inputClass}>
              <option value="">Select branch</option>
              {BRANCHES.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </Field>
          <Field label="Year" htmlFor="year">
            <select id="year" name="year" defaultValue={profile.year ?? ""} className={inputClass}>
              <option value="">Select year</option>
              {Array.from({ length: LIMITS.yearMax - LIMITS.yearMin + 1 }, (_, i) => i + LIMITS.yearMin).map((y) => (
                <option key={y} value={y}>
                  Year {y}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field
          label="About you"
          htmlFor="bio"
          hint={`A line or two about what you like to build. Up to ${LIMITS.bioMax} characters.`}
          error={fieldErr("bio")}
        >
          <textarea
            id="bio"
            name="bio"
            rows={3}
            maxLength={LIMITS.bioMax}
            aria-invalid={!!fieldErr("bio")}
            defaultValue={profile.bio ?? ""}
            className={inputClass}
          />
        </Field>

        <Field label="Availability" htmlFor="availability">
          <select id="availability" name="availability" defaultValue={profile.availability ?? ""} className={inputClass}>
            <option value="">Select availability</option>
            {AVAILABILITY.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </Field>
      </Card>

      <Card className="space-y-8">
        <Field label="Interests" hint="Optional. Matched against project tags.">
          <TagPicker name="interests" options={INTERESTS} selected={profile.interests} />
        </Field>
        <Field label="Kinds of project you're looking for" hint="Optional.">
          <TagPicker name="looking_for" options={CATEGORIES} selected={profile.looking_for} />
        </Field>
      </Card>

      <div className="sticky bottom-24 z-10 md:static">
        <button type="submit" disabled={pending} className={`${buttonClass} w-full shadow-lg md:w-auto md:shadow-none`}>
          {pending ? "Saving…" : welcome ? "Save and see my feed" : "Save profile"}
        </button>
      </div>
    </form>
  );
}
