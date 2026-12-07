import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Saidazam Saidov — AI Engineer, End-to-End Development",
  description: "Ask my AI agent about my experience, projects and skills.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
