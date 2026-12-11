import type { Metadata, Viewport } from "next";
import { Geist_Mono, Instrument_Sans } from "next/font/google";
import appLogo from "@/assets/logo-small-round.png";
import { getHeaderUser } from "@/lib/api/queries";
import { signOut } from "@/lib/api/actions";
import { BottomBar, SideNav, TopBar } from "@/components/nav";
import "./globals.css";

const sans = Instrument_Sans({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Crewmates · Find your crew.",
  description: "Find VIT projects to join and teammates to build with.",
  icons: { apple: appLogo.src },
};

export const viewport: Viewport = {
  themeColor: "#f6f1e9",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const user = await getHeaderUser();

  return (
    <html lang="en" className={`${sans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-xl bg-oxblood px-4 py-2 text-ivory focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        {user && (
          <>
            <SideNav user={user} signOut={signOut} />
            <TopBar signOut={signOut} />
          </>
        )}
        <div id="main" className={`flex flex-1 flex-col ${user ? "md:pl-[76px] xl:pl-60" : ""}`}>
          {children}
        </div>
        {user && <BottomBar user={user} />}
      </body>
    </html>
  );
}
