"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES } from "@/lib/api";
import { CoverDot, toneFor } from "@/components/cover";
import { Avatar } from "@/components/avatar";
import { IconSearch } from "@/components/icons";
import { inputClass } from "@/components/ui";

export type SearchItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  skills: string[];
  tags: string[];
  owner_id: string;
  owner_name: string | null;
  matched: string[];
  relation: "open" | "yours" | "team";
};
export type SearchPerson = { id: string; name: string; projects: number };

const RELATION: Record<SearchItem["relation"], string | null> = { open: null, yours: "Your project", team: "Your team" };

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

/** Every word must appear somewhere; title and skill hits rank higher. 0 means no match. */
function score(item: SearchItem, words: string[]) {
  const title = norm(item.title);
  const skills = norm(item.skills.join(" "));
  const rest = norm([item.description, item.category, item.tags.join(" "), item.owner_name ?? ""].join(" "));
  let total = 0;
  for (const w of words) {
    if (title.includes(w)) total += title.startsWith(w) ? 6 : 4;
    else if (skills.includes(w)) total += 3;
    else if (rest.includes(w)) total += 1;
    else return 0;
  }
  return total + item.matched.length * 0.1;
}

export function SearchView({ items, people, initialQuery }: { items: SearchItem[]; people: SearchPerson[]; initialQuery: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<string | null>(null);
  const deferred = useDeferredValue(query);
  const words = useMemo(() => norm(deferred).split(/\s+/).filter(Boolean), [deferred]);
  const active = words.length > 0 || category !== null;

  // Keep ?q= in the address so a search can be shared or survives going back.
  useEffect(() => {
    const t = setTimeout(() => {
      const q = query.trim();
      const url = q ? `${window.location.pathname}?q=${encodeURIComponent(q)}` : window.location.pathname;
      window.history.replaceState(window.history.state, "", url);
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  const results = useMemo(() => {
    if (!active) return [];
    return items
      .filter((i) => !category || i.category === category)
      .map((i) => ({ i, s: words.length ? score(i, words) : 1 }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((r) => r.i);
  }, [items, words, category, active]);

  const matchedPeople = useMemo(
    () => (words.length ? people.filter((p) => words.every((w) => norm(p.name).includes(w))).slice(0, 8) : []),
    [people, words],
  );

  const present = CATEGORIES.filter((c) => items.some((i) => i.category === c));

  return (
    <div className="enter">
      <h1 className="sr-only">Search</h1>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="sticky top-14 z-30 -mx-4 bg-ivory/90 px-4 pt-2 pb-3 backdrop-blur-md md:top-0 md:mx-0 md:px-0">
        <label htmlFor="q" className="mb-1.5 block text-sm font-semibold text-charcoal">
          Search projects, skills and people
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted">
            <IconSearch className="h-5 w-5" />
          </span>
          <input
            ref={inputRef}
            id="q"
            type="search"
            autoFocus
            autoComplete="off"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try “React”, “hackathon” or a name"
            className={`${inputClass} rounded-2xl py-3.5 pl-12 text-base`}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full px-3 py-1.5 text-sm font-medium text-muted hover:text-charcoal"
            >
              Clear
            </button>
          )}
        </div>
        {present.length > 0 && (
          <div role="group" aria-label="Filter by category" className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            {present.map((c) => {
              const on = category === c;
              const t = toneFor(c);
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCategory(on ? null : c)}
                  className={`flex shrink-0 items-center gap-2 rounded-full border py-1.5 pr-3.5 pl-1.5 text-xs font-medium transition active:scale-95 ${
                    on ? "border-oxblood bg-oxblood text-ivory" : "border-line bg-paper text-charcoal hover:border-wine/50"
                  }`}
                >
                  <span className="h-5 w-5 rounded-full" style={{ background: t.bg, boxShadow: "inset 0 0 0 1px rgb(0 0 0 / .08)" }} aria-hidden />
                  {on && <span aria-hidden>✓</span>}
                  {c}
                </button>
              );
            })}
          </div>
        )}
      </form>

      <p aria-live="polite" className="mt-4 text-sm text-muted">
        {!active
          ? `Search ${items.length} ${items.length === 1 ? "project" : "projects"} by title, skill, category or who posted it.`
          : results.length === 0 && matchedPeople.length === 0
            ? "Nothing matches that. Try a shorter word or another category."
            : `${results.length} ${results.length === 1 ? "project" : "projects"}${matchedPeople.length ? `, ${matchedPeople.length} ${matchedPeople.length === 1 ? "person" : "people"}` : ""}`}
      </p>

      {matchedPeople.length > 0 && (
        <section aria-label="People" className="mt-5">
          <h2 className="mb-2 text-xs font-semibold tracking-[0.15em] text-muted uppercase">People</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper">
            {matchedPeople.map((p) => (
              <li key={p.id}>
                <Link href={`/profile/${p.id}`} className="flex items-center gap-3 px-4 py-3 transition hover:bg-sand/40">
                  <Avatar name={p.name} url={null} size={40} />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-charcoal">{p.name}</span>
                    <span className="block text-xs text-muted">
                      {p.projects} open {p.projects === 1 ? "project" : "projects"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {results.length > 0 && (
        <section aria-label="Projects" className="mt-6">
          <h2 className="mb-2 text-xs font-semibold tracking-[0.15em] text-muted uppercase">Projects</h2>
          <ul className="space-y-2">
            {results.map((p, n) => {
              const rel = RELATION[p.relation];
              return (
                <li key={p.id} className="enter" style={{ animationDelay: `${Math.min(n, 8) * 30}ms`, animationDuration: ".35s" }}>
                  <Link href={`/projects/${p.id}`} className="group flex items-center gap-4 rounded-2xl border border-line bg-paper p-3 transition hover:border-wine/40 active:scale-[.99]">
                    <span className="shrink-0 overflow-hidden rounded-xl transition group-hover:scale-105">
                      <CoverDot id={p.id} category={p.category} title={p.title} size={56} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-charcoal">{p.title}</span>
                      <span className="block truncate text-xs text-muted">
                        {p.category}
                        {p.owner_name ? ` · ${p.owner_name}` : ""}
                      </span>
                      {(rel || p.matched.length > 0) && (
                        <span className="mt-1 flex flex-wrap gap-1.5 text-[11px] font-medium">
                          {rel && <span className="rounded-full bg-sand px-2 py-0.5 text-charcoal">{rel}</span>}
                          {p.matched.length > 0 && (
                            <span className="rounded-full bg-oxblood/10 px-2 py-0.5 text-oxblood">
                              ✓ Matches {p.matched.length} of {p.skills.length} skills
                            </span>
                          )}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
