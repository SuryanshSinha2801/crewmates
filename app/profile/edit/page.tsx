import type { Metadata } from "next";
import { requireViewer } from "@/lib/api/queries";
import { PageHeader, PageShell } from "@/components/ui";
import { firstName } from "@/components/format";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Your profile · Crewmates" };

export default async function EditProfilePage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { welcome } = await searchParams;
  const { profile } = await requireViewer({ requireOnboarded: false });
  const isWelcome = welcome === "1" || !profile.onboarded;

  return (
    <PageShell width="sm">
      <div className="mx-auto max-w-2xl">
        {isWelcome ? (
          <PageHeader eyebrow="Welcome" title={`Hi ${firstName(profile.full_name)}, let's set up your profile`}>
            Tell us what you can do and what you care about. It takes a minute, and it decides which projects you see
            first.
          </PageHeader>
        ) : (
          <PageHeader eyebrow="Profile" title="Edit profile">
            Your skills and interests decide which projects show up first in your feed.
          </PageHeader>
        )}
        <ProfileForm profile={profile} welcome={isWelcome} />
      </div>
    </PageShell>
  );
}
