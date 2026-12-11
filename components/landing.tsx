import Link from "next/link";
import { GoogleButton } from "@/app/login/google-button";
import { SiteFooter } from "@/components/site-footer";
import { Tags } from "@/components/tags";

// Public home page for signed-out visitors. It explains the product, shows an example of a
// ranked feed card, and links to the privacy policy (both required for Google's OAuth review).
export function Landing() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-slate-200 bg-white/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="text-lg font-bold tracking-tight text-slate-900">
            Crew<span className="text-indigo-600">mates</span>
          </Link>
          <Link
            href="/login"
            className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
          <div>
            <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">For VIT students</p>
            <h1 className="mt-3 text-4xl leading-tight font-bold tracking-tight text-slate-900 sm:text-5xl">
              Find your crew.
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              Crewmates matches students who have project ideas with students who have the skills to build them.
              Tell us what you can do, and we&apos;ll show you the projects you might be interested in, best match
              first.
            </p>
            <div className="mt-8 max-w-sm space-y-2">
              <GoogleButton />
              <p className="text-xs text-slate-500">
                Only @vitstudent.ac.in accounts can sign in. See our{" "}
                <Link href="/privacy" className="underline hover:text-slate-700">
                  privacy policy
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">Example feed card</p>
            <p className="mt-3 text-xs font-medium tracking-wide text-indigo-600 uppercase">Top match · Web App</p>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">Campus lost-and-found app</h2>
            <p className="mt-2 text-sm text-slate-600">
              A web app where students post lost and found items around campus, with photos and a campus map.
            </p>
            <div className="mt-3">
              <Tags items={["React", "Next.js", "UI/UX Design", "SQL"]} highlight={["React", "SQL"]} />
            </div>
            <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
              <span className="font-semibold text-emerald-700">Matches 2 of 4 skills</span>
              <span>1/4 members</span>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-5xl px-4 py-14">
            <h2 className="text-2xl font-bold text-slate-900">How it works</h2>
            <ol className="mt-6 grid gap-4 md:grid-cols-3">
              <li className="rounded-2xl border border-slate-200 p-5">
                <p className="text-3xl font-bold text-indigo-600">1</p>
                <h3 className="mt-2 font-semibold text-slate-900">Set up your profile</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Pick your skills, interests and the kinds of project you want to work on.
                </p>
              </li>
              <li className="rounded-2xl border border-slate-200 p-5">
                <p className="text-3xl font-bold text-indigo-600">2</p>
                <h3 className="mt-2 font-semibold text-slate-900">See projects ranked for you</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Projects that need your skills come first, and each card says why it matches.
                </p>
              </li>
              <li className="rounded-2xl border border-slate-200 p-5">
                <p className="text-3xl font-bold text-indigo-600">3</p>
                <h3 className="mt-2 font-semibold text-slate-900">Join and build together</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Request to join with a short note. Once accepted, your team gets its own group chat.
                </p>
              </li>
            </ol>
            <p className="mt-8 text-sm text-slate-600">
              Have an idea of your own? Post it with the skills it needs, and the right students will see it first.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
