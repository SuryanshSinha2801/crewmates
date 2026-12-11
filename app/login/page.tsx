import type { Metadata } from "next";
import { Cover, Mesh, toneFor } from "@/components/cover";
import { Kinetic } from "@/components/motion";
import { Wordmark } from "@/components/knots";
import { GoogleButton } from "./google-button";

export const metadata: Metadata = { title: "Sign in · Crewmates" };

const ERRORS: Record<string, string> = {
  not_vit: "Only VIT student emails can sign in. Use your @vitstudent.ac.in Google account.",
  no_profile: "We couldn't find your profile. Please sign in again with your VIT account.",
  auth: "Sign-in didn't complete. Please try again.",
};

// Example tiles for the collage (clearly decorative; not real listings).
const EXAMPLES = [
  { id: "e1", title: "Sign-language translator app", category: "AI / ML" },
  { id: "e2", title: "Smart water meter for hostels", category: "Hardware / IoT" },
  { id: "e3", title: "Campus events calendar", category: "Web App" },
  { id: "e4", title: "Mess menu ratings", category: "Mobile App" },
  { id: "e5", title: "Low-cost air quality study", category: "Research Paper" },
  { id: "e6", title: "Retro arcade for the fest", category: "Game" },
  { id: "e7", title: "Textbook resale marketplace", category: "Startup Idea" },
  { id: "e8", title: "36-hour hack: accessible maps", category: "Hackathon Team" },
  { id: "e9", title: "Open-source timetable maker", category: "Open Source" },
  { id: "e10", title: "Club brand refresh", category: "Design" },
];
const ASPECT = ["aspect-[4/5]", "aspect-square", "aspect-[3/4]", "aspect-[5/6]", "aspect-[4/5]"];

function Column({ items, dir, offset = 0 }: { items: typeof EXAMPLES; dir: "up" | "down"; offset?: number }) {
  const loop = [...items, ...items];
  return (
    <div className="overflow-hidden">
      <div className={`flex flex-col gap-3 ${dir === "up" ? "collage-up" : "collage-down"}`}>
        {loop.map((e, i) => (
          <Cover key={i} id={e.id} title={e.title} category={e.category} size="sm" className={`rounded-2xl ${ASPECT[(i + offset) % ASPECT.length]}`} />
        ))}
      </div>
    </div>
  );
}


export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const message = error ? (ERRORS[error] ?? ERRORS.auth) : null;

  return (
    <main className="flex-1 bg-ivory">
      {/* ───────── Hero ───────── */}
      <section className="relative isolate overflow-hidden bg-oxblood-950 text-ivory">
        {/* collage: behind the text on phones, beside it on desktop */}
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 -z-10 grid w-full grid-cols-2 gap-3 p-3 opacity-35 sm:grid-cols-3 lg:w-[52%] lg:opacity-100"
        >
          <Column items={EXAMPLES.slice(0, 5)} dir="up" />
          <Column items={EXAMPLES.slice(5)} dir="down" offset={2} />
          <div className="hidden sm:block">
            <Column items={[...EXAMPLES].reverse()} dir="up" offset={1} />
          </div>
        </div>
        <div aria-hidden className="absolute inset-0 -z-20 opacity-80 [&_.blob]:blur-[70px]">
          <Mesh seed="crewmates-hero" tone={toneFor("Startup Idea")} />
        </div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-oxblood-950 via-oxblood-950/70 to-oxblood-950/30 lg:bg-gradient-to-r lg:from-oxblood-950 lg:via-oxblood-950 lg:via-45% lg:to-transparent" />

        <div className="mx-auto flex min-h-[100svh] max-w-6xl flex-col px-5 py-6 sm:px-8">
          <div className="enter">
            <Wordmark light />
          </div>
          <div className="mt-auto max-w-lg pt-20 pb-6 lg:my-auto lg:pt-0">
            <p className="enter text-[11px] font-medium tracking-[0.2em] text-rose uppercase" style={{ animationDelay: ".1s" }}>
              For students at VIT
            </p>
            <h1 className="mt-4 text-[3.4rem] leading-[0.95] font-semibold tracking-[-0.045em] sm:text-7xl" style={{ animationDelay: ".2s" }}>
              <Kinetic text="Find your crew." delay={0.25} step={0.12} />
            </h1>
            <p className="enter mt-5 max-w-md text-[17px] leading-relaxed text-sand" style={{ animationDelay: ".3s" }}>
              Post a project idea, or join one that needs your skills. The best matches come first.
            </p>
            <div className="enter mt-8 max-w-sm space-y-3" style={{ animationDelay: ".45s" }}>
              {message && (
                <p role="alert" className="rounded-2xl bg-wine/30 px-4 py-3 text-sm text-ivory ring-1 ring-wine">
                  {message}
                </p>
              )}
              <GoogleButton />
              <p className="text-center text-xs text-sand/80">Only @vitstudent.ac.in accounts can sign in.</p>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}
