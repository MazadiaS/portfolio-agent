"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/lib/content";
import { cn } from "@/lib/utils";
import { GitHubIcon } from "../icons";

interface WorkSectionProps {
  onAsk: (question: string) => void;
  busy: boolean;
}

export default function WorkSection({ onAsk, busy }: WorkSectionProps) {
  const [selectedTag, setSelectedTag] = useState<string>("All");

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    for (const p of PROJECTS) {
      for (const t of p.tags) tags.add(t);
    }
    return ["All", ...Array.from(tags)];
  }, []);

  const filtered = useMemo(
    () => (selectedTag === "All" ? PROJECTS : PROJECTS.filter((p) => (p.tags as readonly string[]).includes(selectedTag))),
    [selectedTag]
  );

  return (
    <section id="work" className="mx-auto max-w-[1480px] px-4 pt-20 sm:px-6 scroll-mt-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent">Selected work</span>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-fg sm:text-3xl">Things he has built</h2>
        </div>

        {/* Tag Filter Pills */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter projects by tag">
          {allTags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                  active
                    ? "border-accent/40 bg-accent/15 text-accent"
                    : "border-border bg-surface-2 text-fg-muted hover:border-border-strong hover:text-fg"
                )}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p, idx) => {
          const isFeatured = "href" in p && Boolean(p.href) && selectedTag === "All";
          return (
            <motion.article
              key={p.name}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
              className={cn(
                "glass-panel group flex flex-col rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-accent/35",
                isFeatured && "lg:col-span-2 border-accent/25"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
                  {p.kind}
                </span>
                {"href" in p && p.href && (
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-xs font-medium text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
                    aria-label={`${p.name} source`}
                  >
                    <GitHubIcon size={13} />
                    <span>Repo</span>
                  </a>
                )}
              </div>

              <h3 className="mt-3 text-lg font-semibold tracking-tight text-fg">{p.name}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-fg-muted">{p.blurb}</p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3.5">
                <ul className="flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <li
                      key={t}
                      className="rounded-md border border-border bg-surface-2 px-2 py-0.5 text-[11.5px] font-medium text-fg-soft"
                    >
                      {t}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onAsk(p.ask)}
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-accent transition-transform hover:translate-x-0.5 disabled:opacity-45 cursor-pointer"
                >
                  <span>Ask the agent</span>
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
