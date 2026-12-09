import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/avatar";
import { signOut } from "./actions";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VIT Collab",
  description: "Find VIT projects to join and teammates to build with.",
};

async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, avatar_url")
    .eq("id", user.id)
    .single();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center gap-1 px-4 py-3 text-sm sm:gap-4">
        <Link href="/" className="mr-auto text-lg font-bold tracking-tight text-slate-900">
          VIT <span className="text-indigo-600">Collab</span>
        </Link>
        <Link href="/" className="rounded-md px-2 py-1 text-slate-600 hover:bg-slate-100 hover:text-slate-900">
          Feed
        </Link>
        <Link href="/my" className="rounded-md px-2 py-1 text-slate-600 hover:bg-slate-100 hover:text-slate-900">
          My projects
        </Link>
        <Link
          href="/projects/new"
          className="rounded-md bg-indigo-600 px-3 py-1.5 font-medium text-white hover:bg-indigo-700"
        >
          <span className="sm:hidden">Post</span>
          <span className="hidden sm:inline">Post a project</span>
        </Link>
        <Link href={`/profile/${user.id}`} title="Your profile" className="ml-1">
          <Avatar name={profile?.full_name ?? user.email ?? "?"} url={profile?.avatar_url} size={32} />
        </Link>
        <form action={signOut}>
          <button className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
            Sign out
          </button>
        </form>
      </nav>
    </header>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Header />
        {children}
      </body>
    </html>
  );
}
