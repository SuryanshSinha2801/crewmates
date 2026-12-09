import type { Metadata } from "next";
import { GoogleButton } from "./google-button";

export const metadata: Metadata = { title: "Sign in · VIT Collab" };

const ERRORS: Record<string, string> = {
  not_vit: "Only VIT student emails can sign in. Use your @vitstudent.ac.in Google account.",
  no_profile: "We couldn't find your profile. Please sign in again with your VIT account.",
  auth: "Sign-in didn't complete. Please try again.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const message = error ? (ERRORS[error] ?? ERRORS.auth) : null;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-16">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          VIT <span className="text-indigo-600">Collab</span>
        </h1>
        <p className="mt-3 text-slate-600">
          Find projects to join and teammates to build with, from students across VIT.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {message && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {message}
          </p>
        )}
        <GoogleButton />
        <p className="mt-4 text-center text-xs text-slate-500">
          Only @vitstudent.ac.in accounts can sign in.
        </p>
      </div>
    </main>
  );
}
