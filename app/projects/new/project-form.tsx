"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createProject } from "@/lib/api/actions";
import { CATEGORIES, INTERESTS, LIMITS, SKILLS, validateProject, type ApiError } from "@/lib/api";
import { TagPicker } from "@/components/tags";
import { Card, Field, Notice, buttonClass, inputClass } from "@/components/ui";

export function ProjectForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, start] = useTransition();

  const fieldErr = (f: string) => (error?.field === f ? error.message : null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const input = {
      title: String(form.get("title") ?? ""),
      description: String(form.get("description") ?? ""),
      category: String(form.get("category") ?? ""),
      team_size: Number(form.get("team_size")),
      skills_needed: form.getAll("skills_needed").map(String),
      tags: form.getAll("tags").map(String),
    };
    const check = validateProject(input);
    if (check.error) {
      setError(check.error);
      focusField(check.error.field);
      return;
    }
    setError(null);
    start(async () => {
      const result = await createProject(check.value);
      if (result.ok) {
        router.push(`/projects/${result.data.id}?posted=1`);
      } else if (result.error.code === "NOT_SIGNED_IN") {
        router.push("/login");
      } else {
        setError(result.error);
        focusField(result.error.field);
      }
    });
  }

  function focusField(field?: string) {
    if (!field) return;
    const el = formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    el?.focus({ preventScroll: true });
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-5">
      {error && !error.field && <Notice>{error.message}</Notice>}

      <Card className="space-y-6">
        <Field label="Title" htmlFor="title" error={fieldErr("title")}>
          <input
            id="title"
            name="title"
            required
            minLength={LIMITS.titleMin}
            maxLength={LIMITS.titleMax}
            aria-invalid={!!fieldErr("title")}
            placeholder="e.g. Campus lost-and-found app"
            className={`${inputClass} text-lg font-semibold`}
          />
        </Field>
        <Field
          label="Description"
          htmlFor="description"
          hint="What you're building, why, and what help you need."
          error={fieldErr("description")}
        >
          <textarea
            id="description"
            name="description"
            required
            minLength={LIMITS.descriptionMin}
            maxLength={LIMITS.descriptionMax}
            rows={6}
            aria-invalid={!!fieldErr("description")}
            className={inputClass}
          />
        </Field>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Category" htmlFor="category" error={fieldErr("category")}>
            <select id="category" name="category" required defaultValue="" aria-invalid={!!fieldErr("category")} className={inputClass}>
              <option value="" disabled>
                Select a category
              </option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Team size" htmlFor="team_size" hint="Including you." error={fieldErr("team_size")}>
            <input
              id="team_size"
              name="team_size"
              type="number"
              inputMode="numeric"
              min={LIMITS.teamSizeMin}
              max={LIMITS.teamSizeMax}
              defaultValue={4}
              required
              aria-invalid={!!fieldErr("team_size")}
              className={inputClass}
            />
          </Field>
        </div>
      </Card>

      <Card className="space-y-8">
        <Field
          label="Skills you need"
          hint="Pick at least one. Students with these skills see your project first."
          error={fieldErr("skills_needed")}
        >
          <TagPicker name="skills_needed" options={SKILLS} />
        </Field>
        <Field label="Tags" hint="Optional. What the project is about, matched against students' interests.">
          <TagPicker name="tags" options={INTERESTS} />
        </Field>
      </Card>

      <div className="sticky bottom-24 z-10 md:static">
        <button type="submit" disabled={pending} className={`${buttonClass} w-full shadow-lg md:w-auto md:shadow-none`}>
          {pending ? "Posting…" : "Post project"}
        </button>
      </div>
    </form>
  );
}
