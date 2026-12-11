import type { Metadata } from "next";
import { requireViewer } from "@/lib/api/queries";
import { AVAILABILITY, BRANCHES, CATEGORIES, INTERESTS, SKILLS } from "@/lib/constants";
import { TagPicker } from "@/components/tags";
import { Card, Field, Notice, PageShell, buttonClass, inputClass } from "@/components/ui";
import { submitProfile } from "./actions";

export const metadata: Metadata = { title: "Your profile · Crewmates" };

export default async function EditProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string; error?: string }>;
}) {
  const { welcome, error } = await searchParams;
  const { profile } = await requireViewer({ requireOnboarded: false });
  const isWelcome = welcome === "1" || !profile.onboarded;

  return (
    <PageShell>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isWelcome ? "Welcome! Set up your profile" : "Edit your profile"}
          </h1>
          <p className="mt-1 text-slate-600">
            Your skills and interests decide which projects show up first in your feed.
          </p>
        </div>

        {error && <Notice>{error}</Notice>}

        <form action={submitProfile} className="space-y-6">
          {isWelcome && <input type="hidden" name="welcome" value="1" />}

          <Card className="space-y-5">
            <Field label="Name">
              <input name="full_name" required defaultValue={profile.full_name ?? ""} className={inputClass} />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Branch">
                <select name="branch" defaultValue={profile.branch ?? ""} className={inputClass}>
                  <option value="">Select branch</option>
                  {BRANCHES.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </Field>
              <Field label="Year">
                <select name="year" defaultValue={profile.year ?? ""} className={inputClass}>
                  <option value="">Select year</option>
                  {[1, 2, 3, 4, 5].map((y) => (
                    <option key={y} value={y}>
                      Year {y}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="About you" hint="A line or two about what you like to build. Max 500 characters.">
              <textarea
                name="bio"
                rows={3}
                maxLength={500}
                defaultValue={profile.bio ?? ""}
                className={inputClass}
              />
            </Field>

            <Field label="Availability">
              <select name="availability" defaultValue={profile.availability ?? ""} className={inputClass}>
                <option value="">Select availability</option>
                {AVAILABILITY.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </Field>
          </Card>

          <Card className="space-y-6">
            <Field label="Your skills" hint="Counts most in matching. Pick at least one.">
              <TagPicker name="skills" options={SKILLS} selected={profile.skills} />
            </Field>
            <Field label="Interests" hint="Areas you care about. Matched against project tags.">
              <TagPicker name="interests" options={INTERESTS} selected={profile.interests} />
            </Field>
            <Field label="Kinds of project you're looking for">
              <TagPicker name="looking_for" options={CATEGORIES} selected={profile.looking_for} />
            </Field>
          </Card>

          <button className={`${buttonClass} w-full sm:w-auto`}>
            {isWelcome ? "Save and see my feed" : "Save profile"}
          </button>
        </form>
      </div>
    </PageShell>
  );
}
