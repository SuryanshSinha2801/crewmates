import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-slate-500">
        <p>
          <span className="font-semibold text-slate-700">Crewmates</span> · Find your crew at VIT
        </p>
        <nav className="flex gap-4">
          <Link href="/" className="hover:text-slate-900">
            Home
          </Link>
          <Link href="/privacy" className="hover:text-slate-900">
            Privacy policy
          </Link>
          <a href="https://github.com/SuryanshSinha2801/crewmates" className="hover:text-slate-900">
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
