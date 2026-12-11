"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { HeaderUser } from "@/lib/api";
import { Avatar } from "./avatar";
import { IconActivity, IconChat, IconCompass, IconCreate, IconHome, IconOut, IconSearch } from "./icons";
import { LogoMark, Wordmark } from "./knots";

function useActive() {
  const path = usePathname();
  return (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
}

type Item = { href: string; label: string; icon: ReactNode };

function items(user: HeaderUser): Item[] {
  const name = user.full_name ?? user.email;
  return [
    { href: "/", label: "Home", icon: <IconHome /> },
    { href: "/search", label: "Search", icon: <IconSearch /> },
    { href: "/explore", label: "Explore", icon: <IconCompass /> },
    { href: "/chats", label: "Chats", icon: <IconChat /> },
    { href: "/projects/new", label: "Create", icon: <IconCreate /> },
    { href: "/my", label: "Activity", icon: <IconActivity /> },
    {
      href: `/profile/${user.id}`,
      label: "Profile",
      icon: (
        <span className="block rounded-full ring-2 ring-transparent group-aria-[current=page]:ring-oxblood">
          <Avatar name={name} url={user.avatar_url} size={26} />
        </span>
      ),
    },
  ];
}

/** Desktop: slim icon rail at md, full sidebar with labels at xl. */
export function SideNav({ user, signOut }: { user: HeaderUser; signOut: () => Promise<void> }) {
  const isActive = useActive();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-y-0 left-0 z-40 hidden w-[76px] flex-col border-r border-line bg-ivory px-3 py-6 md:flex xl:w-60"
    >
      <Link href="/" aria-label="Crewmates home" className="mb-8 px-2">
        <span className="xl:hidden">
          <LogoMark size={30} className="text-oxblood" />
        </span>
        <span className="hidden xl:inline">
          <Wordmark />
        </span>
      </Link>
      <ul className="flex flex-1 flex-col gap-1">
        {items(user).map((it) => (
          <li key={it.href}>
            <Link
              href={it.href}
              aria-current={isActive(it.href) ? "page" : undefined}
              title={it.label}
              className="group flex items-center gap-4 rounded-xl px-3 py-3 text-[15px] text-charcoal transition hover:bg-sand/70 aria-[current=page]:font-semibold"
            >
              <span className="transition group-hover:scale-105 group-aria-[current=page]:text-oxblood">{it.icon}</span>
              <span className="hidden xl:inline">{it.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <form action={signOut}>
        <button className="flex w-full items-center gap-4 rounded-xl px-3 py-3 text-[15px] text-muted transition hover:bg-sand/70 hover:text-charcoal">
          <IconOut className="h-6 w-6" />
          <span className="hidden xl:inline">Sign out</span>
          <span className="sr-only xl:hidden">Sign out</span>
        </button>
      </form>
    </nav>
  );
}

/** Phone: slim top bar (brand, activity, sign out). */
export function TopBar({ signOut }: { signOut: () => Promise<void> }) {
  const isActive = useActive();
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ivory/90 backdrop-blur-md md:hidden">
      <div className="flex h-14 items-center gap-1 px-4">
        <Link href="/" aria-label="Crewmates home" className="mr-auto">
          <Wordmark />
        </Link>
        <Link
          href="/search"
          aria-current={isActive("/search") ? "page" : undefined}
          className="flex h-11 w-11 items-center justify-center rounded-full text-charcoal aria-[current=page]:text-oxblood"
        >
          <IconSearch />
          <span className="sr-only">Search</span>
        </Link>
        <Link
          href="/my"
          aria-current={isActive("/my") ? "page" : undefined}
          className="flex h-11 w-11 items-center justify-center rounded-full text-charcoal aria-[current=page]:text-oxblood"
        >
          <IconActivity />
          <span className="sr-only">Activity</span>
        </Link>
        <form action={signOut}>
          <button className="flex h-11 w-11 items-center justify-center rounded-full text-muted">
            <IconOut className="h-5 w-5" />
            <span className="sr-only">Sign out</span>
          </button>
        </form>
      </div>
    </header>
  );
}

/** Phone: bottom tab bar, everything in thumb reach. */
export function BottomBar({ user }: { user: HeaderUser }) {
  const isActive = useActive();
  const tabs = items(user).filter((i) => i.href !== "/my" && i.href !== "/search");
  return (
    <nav
      aria-label="Main"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line/70 bg-ivory/95 backdrop-blur-md md:hidden"
    >
      <ul className="flex h-14 items-stretch">
        {tabs.map((it) => (
          <li key={it.href} className="flex-1">
            <Link
              href={it.href}
              aria-current={isActive(it.href) ? "page" : undefined}
              className="group flex h-full flex-col items-center justify-center text-charcoal/70 transition active:scale-90 aria-[current=page]:text-oxblood"
            >
              <span className="group-aria-[current=page]:[animation:pop_.35s_ease-out]">{it.icon}</span>
              <span className="sr-only">{it.label}</span>
              <span aria-hidden className="mt-1 h-1 w-1 rounded-full bg-oxblood opacity-0 group-aria-[current=page]:opacity-100" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
