import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Playfair_Display } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

/**
 * Root Layout — wraps EVERY page in the app.
 *
 * This is the top-level component in Next.js App Router. Whatever we
 * put here (Header, Footer) will appear on all pages automatically.
 * The {children} prop is where each page's content gets inserted.
 *
 * The @/ import alias maps to the project root (configured in tsconfig.json),
 * so @/components/Header means "components/Header.tsx at the project root".
 */

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Beyond Disability Club",
  description:
    "The Beyond Disability Club empowers students by connecting them with essential services, fostering skill development, and promoting active community engagement at Gulf Coast State College.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The font variable classes go on <html>, not <body>. Tailwind defines
    // --font-sans / --font-serif on :root (<html>) as var(--font-geist-sans) /
    // var(--font-playfair). CSS variables only pass DOWN the page, so if the
    // font variables lived on <body>, :root couldn't see them and every
    // font would fall back to the system font.
    <html lang="en" className={`${geistSans.variable} ${playfair.variable}`}>
      <body className="antialiased">
        <Header />
        <main className="min-h-screen">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
