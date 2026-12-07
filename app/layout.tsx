import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

const sans = Geist({ subsets: ["latin", "cyrillic"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Saidazam Saidov — AI Engineer · End-to-End LLM Systems",
  description:
    "Interactive portfolio & live AI agent for Saidazam Saidov. Ask about experience, projects, LLM evaluation, and voice agents with a real-time execution trace.",
  openGraph: {
    title: "Saidazam Saidov — AI Engineer",
    description:
      "A portfolio you can talk to: an LLM agent grounded in Saidazam's verified profile, with a live execution trace.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07090d" },
    { media: "(prefers-color-scheme: light)", color: "#f6f8fb" },
  ],
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem("portfolio-theme");
    var theme = saved === "light" || saved === "dark" ? saved : "dark";
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {children}
      </body>
    </html>
  );
}
