import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Privacy policy · Crewmates",
  description: "What Crewmates collects, why, who can see it, and how to remove it.",
};

const REPO_ISSUES = "https://github.com/SuryanshSinha2801/crewmates/issues";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold text-charcoal">{title}</h2>
      <div className="space-y-3 text-charcoal/85">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-10 px-4 py-12">
        <div>
          <Link href="/" className="text-sm text-oxblood hover:underline">
            ← Back to Crewmates
          </Link>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-charcoal">Privacy policy</h1>
          <p className="mt-2 text-sm text-muted">Last updated: 11 December 2026</p>
          <p className="mt-4 text-charcoal/85">
            Crewmates is a student project built for an internal hackathon at VIT. It helps VIT students find
            teammates and projects. This page explains what information we collect, why, who can see it, and how to
            have it removed.
          </p>
        </div>

        <Section title="Information we collect">
          <p>
            <b>From Google sign-in:</b> your name, email address and profile picture. We ask Google only for basic
            profile information (the openid, email and profile scopes). We never see your Google password.
          </p>
          <p>
            <b>What you add yourself:</b> your branch, year, a short bio, availability, skills, interests and the
            kinds of project you want; projects you post; join requests and their notes; and messages you send in team
            chats.
          </p>
          <p>
            <b>Sign-in cookies:</b> we store a session cookie so you stay signed in. We don&apos;t use advertising or
            analytics cookies.
          </p>
        </Section>

        <Section title="How we use it">
          <ul className="list-disc space-y-2 pl-6">
            <li>To check that you have a VIT student (@vitstudent.ac.in) account before letting you in.</li>
            <li>To rank projects by how well they match your skills, interests and preferences.</li>
            <li>To show your profile to students reviewing your join requests, and to run your team chats.</li>
          </ul>
          <p>
            We don&apos;t sell your information, show ads, or share it with anyone for marketing. Our use of
            information received from Google APIs follows the Google API Services User Data Policy, including its
            Limited Use requirements.
          </p>
        </Section>

        <Section title="Who can see what">
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <b>Your profile</b> (name, picture, branch, year, bio, skills, interests): other signed-in Crewmates
              users. Your email address is not shown on your profile.
            </li>
            <li>
              <b>Projects you post</b> and their team lists: other signed-in Crewmates users.
            </li>
            <li>
              <b>Join requests:</b> only you and the student who posted that project.
            </li>
            <li>
              <b>Team chat messages:</b> only the members of that project&apos;s team.
            </li>
          </ul>
          <p>These rules are enforced in the database itself, not only in the app.</p>
        </Section>

        <Section title="Where it is stored">
          <p>
            Data is stored with Supabase, our database and sign-in provider. The app is hosted on a cloud platform
            that serves the website. Both use encrypted connections (HTTPS).
          </p>
        </Section>

        <Section title="Keeping and deleting your information">
          <ul className="list-disc space-y-2 pl-6">
            <li>You can edit your profile at any time.</li>
            <li>
              If you posted a project, you can delete it; this also deletes its join requests, team list and chat.
            </li>
            <li>You can leave any team you joined, or cancel a pending request.</li>
            <li>
              To delete your whole account and everything linked to it, open a request on our{" "}
              <a href={REPO_ISSUES} className="text-oxblood underline">
                GitHub issues page
              </a>{" "}
              (don&apos;t include personal details there; we&apos;ll follow up). We keep your information only
              while your account exists.
            </li>
          </ul>
        </Section>

        <Section title="Changes and contact">
          <p>
            If this policy changes, we&apos;ll update this page and the date above. For questions, contact the
            Crewmates team through our{" "}
            <a href={REPO_ISSUES} className="text-oxblood underline">
              GitHub issues page
            </a>
            .
          </p>
        </Section>
      </main>
      <SiteFooter tone="light" />
    </div>
  );
}
