import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

const sans = Geist({ subsets: ["latin", "cyrillic"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Saidazam Saidov — AI Engineer, End-to-End Development",
  description: "Ask my AI agent about my experience, projects and skills, and watch a live trace of how it answers.",
  openGraph: {
    title: "Saidazam Saidov — AI Engineer",
    description: "A portfolio you can talk to: an LLM agent grounded in my verified profile, with a live execution trace.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#07090c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
