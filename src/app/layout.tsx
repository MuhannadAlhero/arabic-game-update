import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { DemoBanner } from "@/components/DemoBanner";
import { Header } from "@/components/Header";
import "./globals.css";

const arabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: { default: "باتش. — تحديثات الألعاب بالعربي", template: "%s · باتش." },
  description: "كل تحديثات ألعابك في مكان واحد، مع ملخص عربي لكل تحديث.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${arabic.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <DemoBanner />
        <Header />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-7">{children}</main>
        <footer className="p-8 text-center text-sm text-muted">باتش. — كل تحديثات ألعابك بالعربي</footer>
      </body>
    </html>
  );
}
