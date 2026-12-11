import { Hero } from "@/components/hero";
import { SiteFooter } from "@/components/site-footer";

// Public home page for signed-out visitors: what Crewmates is, how to sign in, and a link to
// the privacy policy (both needed for Google's OAuth review).
export function Landing() {
  return (
    <main className="flex-1 bg-oxblood-950">
      <Hero />
      <SiteFooter />
    </main>
  );
}
