"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Briefcase } from "lucide-react";
import { EXPERIENCE } from "@/lib/content";

interface ExperienceSectionProps {
  onAsk: (question: string) => void;
  busy: boolean;
}

export default function ExperienceSection({ onAsk, busy }: ExperienceSectionProps) {
  return (
    <section id="experience" className="mx-auto max-w-[1480px] px-4 pt-20 sm:px-6 scroll-mt-16">
      <div>
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent">Experience</span>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
          Where he has worked and taught
        </h2>
      </div>

      <ol className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
        {EXPERIENCE.map((e, idx) => (
          <motion.li
            key={e.org}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.25, delay: idx * 0.05 }}
            className="glass-panel flex flex-col justify-between rounded-2xl p-5 transition-colors hover:border-accent/35"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-base font-semibold tracking-tight text-fg">{e.role}</div>
                  <div className="mt-0.5 font-mono text-xs text-fg-muted">{e.org}</div>
                </div>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-border bg-surface-2 text-accent">
                  <Briefcase size={14} />
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-fg-soft">{e.points}</p>
            </div>

            <div className="mt-4 border-t border-border/70 pt-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => onAsk(`Tell me more about Saidazam's role as ${e.role} at ${e.org}`)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent transition-transform hover:translate-x-0.5 disabled:opacity-45 cursor-pointer"
              >
                <span>Ask agent about this role</span>
                <ArrowUpRight size={13} />
              </button>
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
