import type { Metadata } from "next";
import { Hero } from "@/components/hero";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = { title: "Sign in · Crewmates" };

const ERRORS: Record<string, string> = {
  not_vit: "Only VIT student emails can sign in. Use your @vitstudent.ac.in Google account.",
  no_profile: "We couldn't find your profile. Please sign in again with your VIT account.",
  auth: "Sign-in didn't complete. Please try again.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const message = error ? (ERRORS[error] ?? ERRORS.auth) : null;
  return (
    <main className="flex-1 bg-oxblood-950">
      <Hero message={message} />
      <SiteFooter />
    </main>
  );
}
