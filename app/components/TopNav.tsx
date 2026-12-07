"use client";

import { useState } from "react";
import { Check, Copy, Mail, Moon, Sun } from "lucide-react";
import { PROFILE } from "@/lib/content";
import { GitHubIcon } from "../icons";

interface TopNavProps {
  theme: "dark" | "light";
  onToggleTheme: () => void;
}

export default function TopNav({ theme, onToggleTheme }: TopNavProps) {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard is unavailable
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1480px] items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#" className="flex items-center gap-2.5 group">
          <span className="accent-gradient grid h-8 w-8 place-items-center rounded-lg text-xs font-extrabold tracking-tight text-accent-fg shadow-sm transition-transform group-hover:scale-105">
            {PROFILE.initials}
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold tracking-tight text-fg">{PROFILE.name}</span>
            <span className="hidden font-mono text-xs text-fg-faint sm:inline">/ portfolio agent</span>
          </div>
        </a>

        <nav className="flex items-center gap-1.5 sm:gap-2" aria-label="Primary navigation">
          <div className="hidden items-center gap-5 pr-3 text-sm text-fg-muted md:flex">
            <a href="#agent" className="transition-colors hover:text-fg">
              Agent
            </a>
            <a href="#work" className="transition-colors hover:text-fg">
              Work
            </a>
            <a href="#experience" className="transition-colors hover:text-fg">
              Experience
            </a>
            <a
              href={PROFILE.source}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-fg"
            >
              <GitHubIcon size={14} />
              <span>Source</span>
            </a>
          </div>

          <button
            type="button"
            onClick={copyEmail}
            className="hidden h-8 items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 text-xs font-medium text-fg-soft transition-colors hover:border-border-strong hover:bg-surface-hover lg:inline-flex cursor-pointer"
            title="Copy email address"
          >
            {copied ? <Check size={13} className="text-accent" /> : <Copy size={13} className="text-fg-muted" />}
            <span>{copied ? "Copied email" : PROFILE.email}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-surface-2 text-fg-muted transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-fg cursor-pointer"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <a
            href={`mailto:${PROFILE.email}`}
            className="accent-gradient inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold text-accent-fg shadow-sm transition-all hover:brightness-110"
          >
            <Mail size={13} />
            <span>Contact</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
