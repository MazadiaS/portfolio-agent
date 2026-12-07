"use client";

import { useState } from "react";
import { Check, ChevronDown, Copy, Mail, MapPin } from "lucide-react";
import { PROFILE } from "@/lib/content";
import { cn } from "@/lib/utils";
import { GitHubIcon, LinkedInIcon } from "../icons";

interface ProfileSidebarProps {
  onAskQuestion: (q: string) => void;
  busy: boolean;
}

export default function ProfileSidebar({ onAskQuestion, busy }: ProfileSidebarProps) {
  const [copied, setCopied] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <aside className="glass-panel flex flex-col rounded-2xl p-5 xl:overflow-y-auto">
      {/* Header identity */}
      <div className="flex items-start gap-3.5 xl:block">
        <div className="accent-gradient h-14 w-14 shrink-0 rounded-full p-[2px] shadow-md xl:h-16 xl:w-16">
          <div className="grid h-full w-full place-items-center rounded-full bg-bg text-lg font-bold tracking-tight text-accent xl:text-xl">
            {PROFILE.initials}
          </div>
        </div>

        <div className="min-w-0 flex-1 xl:mt-4">
          <h1 className="text-lg font-semibold tracking-tight text-fg xl:text-[21px] xl:leading-snug">
            {PROFILE.name}
          </h1>
          <p className="mt-0.5 text-[13.5px] text-fg-muted">{PROFILE.role}</p>
          <div className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">
            <span className="pulse-ring h-1.5 w-1.5 rounded-full bg-accent" />
            <span>{PROFILE.status}</span>
          </div>
          <p className="mt-2.5 flex items-center gap-1.5 text-xs text-fg-muted">
            <MapPin size={13} className="shrink-0 text-fg-faint" />
            <span>{PROFILE.location}</span>
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="mt-4 flex items-center gap-2">
        <a
          href={`mailto:${PROFILE.email}`}
          className="accent-gradient inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-[13.5px] font-semibold text-accent-fg shadow-sm transition-all hover:brightness-110"
        >
          <Mail size={14} />
          <span>Email</span>
        </a>
        <button
          type="button"
          onClick={copyEmail}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border-strong bg-surface-2 text-fg-soft transition-colors hover:bg-surface-hover hover:text-fg cursor-pointer"
          aria-label="Copy email address"
          title={copied ? "Copied!" : `Copy ${PROFILE.email}`}
        >
          {copied ? <Check size={15} className="text-accent" /> : <Copy size={15} />}
        </button>
        <a
          href={PROFILE.linkedin}
          target="_blank"
          rel="noreferrer"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border-strong bg-surface-2 text-fg-soft transition-colors hover:bg-surface-hover hover:text-fg"
          aria-label="LinkedIn"
          title="LinkedIn"
        >
          <LinkedInIcon size={15} />
        </a>
        <a
          href={PROFILE.github}
          target="_blank"
          rel="noreferrer"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border-strong bg-surface-2 text-fg-soft transition-colors hover:bg-surface-hover hover:text-fg"
          aria-label="GitHub"
          title="GitHub"
        >
          <GitHubIcon size={15} />
        </a>
      </div>

      {/* Mobile collapsible toggle for details */}
      <button
        type="button"
        onClick={() => setMobileOpen((v) => !v)}
        className="mt-3.5 flex w-full items-center justify-between rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs font-medium text-fg-muted xl:hidden cursor-pointer"
        aria-expanded={mobileOpen}
      >
        <span>{mobileOpen ? "Hide profile details & skills" : "Show profile details & skills"}</span>
        <ChevronDown size={14} className={cn("transition-transform", mobileOpen && "rotate-180")} />
      </button>

      {/* Summary, Facts & Interactive Skills */}
      <div className={cn("mt-4 space-y-4", mobileOpen ? "block" : "hidden xl:block")}>
        <p className="text-[13.5px] leading-relaxed text-fg-soft">{PROFILE.summary}</p>

        <dl className="grid gap-2.5 border-y border-border py-3.5">
          {PROFILE.facts.map((f) => (
            <div key={f.label}>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-fg-faint">{f.label}</dt>
              <dd className="mt-0.5 text-[13px] font-medium text-fg-soft">{f.value}</dd>
            </div>
          ))}
        </dl>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-fg-faint">Core stack</span>
            <span className="text-[11px] text-fg-faint">Click to ask</span>
          </div>
          <ul className="flex flex-wrap gap-1.5">
            {PROFILE.skills.map((skill) => (
              <li key={skill}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onAskQuestion(`What is Saidazam's experience with ${skill}?`)}
                  className="rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-xs font-medium text-fg-soft transition-colors hover:border-accent/40 hover:bg-accent/10 hover:text-accent disabled:opacity-50 cursor-pointer"
                >
                  {skill}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
