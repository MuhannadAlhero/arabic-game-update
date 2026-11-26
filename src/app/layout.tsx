import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Rajdhani } from "next/font/google";
import { connection } from "next/server";
import { Suspense } from "react";
import { DemoBanner } from "@/components/DemoBanner";
import { Header } from "@/components/Header";
import { LogoMark } from "@/components/Logo";
import { NewsTicker } from "@/components/NewsTicker";
import { getLatestUpdates } from "@/lib/queries";
import "./globals.css";

const arabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
});

// خط الشعار الإنجليزي
const display = Rajdhani({ variable: "--font-rajdhani", subsets: ["latin"], weight: ["600", "700"] });

export const metadata: Metadata = {
  title: { default: "Gamer News — تحديثات الألعاب بالعربي", template: "%s · Gamer News" },
  description: "كل تحديثات ألعابك في مكان واحد، مع ملخص عربي لكل تحديث.",
};

async function Ticker() {
  await connection();
  return <NewsTicker updates={await getLatestUpdates(10)} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${arabic.variable} ${display.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <DemoBanner />
        <Header />
        <Suspense fallback={<div className="skeleton h-9" />}>
          <Ticker />
        </Suspense>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-7">{children}</main>
        <footer className="flex flex-col items-center gap-2 p-8 text-center text-sm text-muted">
          <span dir="ltr" className="flex items-center gap-2 font-display text-base font-bold uppercase tracking-[0.08em] text-ink">
            <LogoMark size={22} /> Gamer News
          </span>
          كل تحديثات ألعابك بالعربي
        </footer>
      </body>
    </html>
  );
}
