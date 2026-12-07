"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  BookOpen,
  Database,
  HelpCircle,
  Inbox,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { STEPS, type StepId, type Trace, type Usage } from "@/lib/workflow";
import { cn } from "@/lib/utils";

export type Summary = { t: number; usage: Usage; model: string; source?: "cache" | "model" };

const ICONS: Record<StepId, LucideIcon> = {
  receive: Inbox,
  guard: ShieldCheck,
  cache: Database,
  context: BookOpen,
  think: Sparkles,
  tool: Wrench,
  answer: MessageSquareText,
};

const fmtMs = (ms: number) => (ms < 1 ? "<1 ms" : ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`);
const fmtN = (n: number) => n.toLocaleString("en-US");

export default function TracePanel({
  trace,
  summary,
  running,
  clockOffset,
  className,
}: {
  trace: Trace;
  summary: Summary | null;
  running: boolean;
  /** performance.now() minus server ms, measured on the first event; lets open spans grow live. */
  clockOffset: number | null;
  className?: string;
}) {
  const [now, setNow] = useState(0);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    if (!running || clockOffset === null) return;
    let raf = 0;
    const tick = () => {
      setNow(performance.now() - clockOffset);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, clockOffset]);

  const spanEnds = Object.values(trace).flatMap((s) => s.spans.map((sp) => sp.end ?? sp.start));
  const total = Math.max(1, summary?.t ?? 0, ...spanEnds, running ? now : 0);
  const pct = (ms: number) => `${Math.min(100, Math.max(0, (ms / total) * 100))}%`;
  const started = STEPS.some((s) => trace[s.id].status !== "idle");
  const firstToken = trace.answer.spans[0]?.start;
  const cachePct =
    summary && summary.usage.prompt > 0 ? Math.round((summary.usage.cached / summary.usage.prompt) * 100) : null;

  return (
    <section
      className={cn("glass-panel flex flex-col rounded-2xl p-5 xl:overflow-y-auto", className)}
      aria-label="Live trace of how the agent handles your message"
    >
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-fg">
          <Activity size={15} className="text-accent" />
          <span>Under the hood</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowHelp((v) => !v)}
            className={cn(
              "grid h-6 w-6 place-items-center rounded-full border border-border text-fg-muted transition-colors hover:border-border-strong hover:text-fg cursor-pointer",
              showHelp && "border-accent/40 bg-accent/10 text-accent"
            )}
            aria-label="Explain execution trace"
            title="What is this panel?"
          >
            <HelpCircle size={13} />
          </button>

          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider",
              running
                ? "border-accent/40 bg-accent/10 text-accent"
                : summary?.source === "cache"
                  ? "border-accent-2/40 bg-accent-2/10 text-accent-2"
                  : "border-border text-fg-muted"
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                running
                  ? "pulse-ring bg-accent"
                  : summary?.source === "cache"
                    ? "bg-accent-2"
                    : started
                      ? "bg-accent"
                      : "bg-fg-faint"
              )}
            />
            {running ? "Live" : summary?.source === "cache" ? "Cached" : summary ? "Complete" : "Ready"}
          </span>
        </div>
      </header>

      {showHelp ? (
        <div className="mt-3 rounded-xl border border-accent/25 bg-accent/5 p-3 text-xs leading-relaxed text-fg-soft">
          Each prompt runs a real serverless pipeline: rate-limit guardrails, Upstash Redis caching, grounding in{" "}
          <code className="font-mono text-[11px] text-accent">profile.md</code>, and DeepSeek streaming with live
          server timings.
        </div>
      ) : (
        <p className="mt-2 text-xs leading-relaxed text-fg-muted">
          {started
            ? "Real-time server spans, timings, and token usage for the last message."
            : "Ask a question to watch every backend step execute with live server timings."}
        </p>
      )}

      {/* Waterfall steps */}
      <ol className="mt-4 flex flex-col gap-3">
        {STEPS.map((s) => {
          const st = trace[s.id];
          const Icon = ICONS[s.id];
          const dur = st.spans.reduce((a, sp) => a + ((sp.end ?? (running ? now : sp.start)) - sp.start), 0);
          const isSkipped = st.status === "skipped";
          const isError = st.status === "error";
          const isActive = st.status === "active";
          const isDone = st.status === "done";

          return (
            <li
              key={s.id}
              className={cn("grid grid-cols-[28px_minmax(0,1fr)] gap-2.5 transition-opacity", isSkipped && "opacity-45")}
            >
              <span
                className={cn(
                  "grid h-7 w-7 place-items-center rounded-lg border transition-colors",
                  isActive && "pulse-ring border-accent/55 bg-accent/15 text-accent",
                  isDone && "border-accent/30 bg-accent/10 text-accent",
                  isError && "border-danger/40 bg-danger/10 text-danger",
                  !isActive && !isDone && !isError && "border-border bg-surface-2 text-fg-faint"
                )}
              >
                <Icon size={13} />
              </span>

              <div className="min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className={cn(
                      "text-[12.5px] font-semibold",
                      isActive || isDone || isError ? "text-fg" : "text-fg-muted"
                    )}
                  >
                    {s.title}
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[11px] tabular-nums whitespace-nowrap",
                      isError ? "text-danger" : isSkipped ? "text-fg-faint" : "text-accent"
                    )}
                  >
                    {isSkipped ? "skipped" : st.spans.length ? fmtMs(Math.max(0, dur)) : ""}
                  </span>
                </div>

                {/* Waterfall track with subtle 50% marker */}
                <div className="relative my-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <span className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-border" aria-hidden />
                  {st.spans.map((sp, i) => {
                    const end = sp.end ?? (running ? Math.max(now, sp.start) : sp.start);
                    return (
                      <span
                        key={i}
                        className={cn(
                          "absolute inset-y-0 rounded-full",
                          isError ? "bg-danger" : sp.end === undefined ? "shimmer-bar" : "accent-gradient"
                        )}
                        style={{ left: pct(sp.start), width: `max(3px, ${pct(end - sp.start)})` }}
                      />
                    );
                  })}
                </div>

                <div
                  className={cn(
                    "text-[11.5px] leading-snug",
                    isDone || isActive ? "text-fg-soft" : "text-fg-muted"
                  )}
                >
                  {st.detail ?? s.blurb}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Waterfall time axis */}
      <div
        className="mt-3 ml-[38px] flex justify-between border-t border-dashed border-border pt-1.5 font-mono text-[10px] tabular-nums text-fg-faint"
        aria-hidden
      >
        <span>0 ms</span>
        {started && <span>{fmtMs(total / 2)}</span>}
        <span>{started ? fmtMs(total) : "time →"}</span>
      </div>

      {/* Telemetry metrics */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-border bg-surface-2 px-3 py-2.5">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-fg-faint">Total</span>
          <span className="mt-0.5 block font-mono text-base font-semibold tabular-nums text-fg">
            {summary ? fmtMs(summary.t) : "—"}
          </span>
        </div>

        <div className="rounded-xl border border-border bg-surface-2 px-3 py-2.5">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-fg-faint">First token</span>
          <span className="mt-0.5 block font-mono text-base font-semibold tabular-nums text-fg">
            {firstToken !== undefined ? fmtMs(firstToken) : "—"}
          </span>
        </div>

        <div className="rounded-xl border border-border bg-surface-2 px-3 py-2.5">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-fg-faint">Tokens in</span>
          <span className="mt-0.5 block font-mono text-base font-semibold tabular-nums text-fg">
            {summary ? fmtN(summary.usage.prompt) : "—"}
          </span>
          {summary?.source === "cache" ? (
            <span className="mt-0.5 block text-[11px] font-medium text-accent-2">Redis cache hit</span>
          ) : cachePct !== null ? (
            <span className="mt-0.5 block text-[11px] text-fg-muted">{cachePct}% prompt cached</span>
          ) : null}
        </div>

        <div className="rounded-xl border border-border bg-surface-2 px-3 py-2.5">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-fg-faint">Tokens out</span>
          <span className="mt-0.5 block font-mono text-base font-semibold tabular-nums text-fg">
            {summary ? fmtN(summary.usage.completion) : "—"}
          </span>
          {summary && summary.usage.reasoning > 0 && (
            <span className="mt-0.5 block text-[11px] text-fg-muted">{fmtN(summary.usage.reasoning)} reasoning</span>
          )}
        </div>
      </div>

      <footer className="mt-auto flex items-center justify-between gap-2 pt-4 font-mono text-[11px] text-fg-faint">
        <span>{summary?.source === "cache" ? "served from cache" : (summary?.model ?? "deepseek-flash")}</span>
        <span>Next.js · DeepSeek · Upstash</span>
      </footer>
    </section>
  );
}
