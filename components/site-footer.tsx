import Link from "next/link";

export function SiteFooter({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const dark = tone === "dark";
  return (
    <footer className={dark ? "border-t border-ivory/10 bg-oxblood-950 text-sand/80" : "border-t border-line bg-paper text-muted"}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm sm:px-8">
        <p>
          <span className={`font-semibold ${dark ? "text-ivory" : "text-charcoal"}`}>Crewmates</span> · Find your crew at VIT
        </p>
        <nav aria-label="Footer" className="flex gap-5">
          <Link href="/" className={dark ? "hover:text-ivory" : "hover:text-charcoal"}>Home</Link>
          <Link href="/privacy" className={dark ? "hover:text-ivory" : "hover:text-charcoal"}>Privacy policy</Link>
          <a href="https://github.com/SuryanshSinha2801/crewmates" className={dark ? "hover:text-ivory" : "hover:text-charcoal"}>GitHub</a>
        </nav>
      </div>
    </footer>
  );
}
