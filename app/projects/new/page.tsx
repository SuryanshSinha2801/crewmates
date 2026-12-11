import type { Metadata } from "next";
import { requireViewer } from "@/lib/api/queries";
import { CATEGORIES, INTERESTS, SKILLS } from "@/lib/constants";
import { TagPicker } from "@/components/tags";
import { Card, Field, Notice, PageShell, buttonClass, inputClass } from "@/components/ui";
import { submitProject } from "./actions";

export const metadata: Metadata = { title: "Post a project · Crewmates" };

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  await requireViewer();

  return (
    <PageShell>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Post a project</h1>
          <p className="mt-1 text-slate-600">
            Share your idea and build a team. It shows up first for students whose skills match what you need.
          </p>
        </div>

        {error && <Notice>{error}</Notice>}

        <form action={submitProject} className="space-y-6">
          <Card className="space-y-5">
            <Field label="Title">
              <input
                name="title"
                required
                minLength={3}
                maxLength={120}
                placeholder="e.g. Campus lost-and-found app"
                className={inputClass}
              />
            </Field>
            <Field label="Description" hint="What you're building, why, and what help you need.">
              <textarea
                name="description"
                required
                minLength={10}
                maxLength={4000}
                rows={5}
                className={inputClass}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Category">
                <select name="category" required defaultValue="" className={inputClass}>
                  <option value="" disabled>
                    Select category
                  </option>
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Team size" hint="Including you.">
                <input
                  name="team_size"
                  type="number"
                  min={2}
                  max={20}
                  defaultValue={4}
                  required
                  className={inputClass}
                />
              </Field>
            </div>
          </Card>

          <Card className="space-y-6">
            <Field label="Skills you need" hint="Students with these skills see your project first.">
              <TagPicker name="skills_needed" options={SKILLS} />
            </Field>
            <Field label="Tags" hint="Areas the project is about. Matched against students' interests.">
              <TagPicker name="tags" options={INTERESTS} />
            </Field>
          </Card>

          <button className={`${buttonClass} w-full sm:w-auto`}>Post project</button>
        </form>
      </div>
    </PageShell>
  );
}
