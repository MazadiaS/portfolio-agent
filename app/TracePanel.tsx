"use client";

import { useEffect, useState } from "react";
import { Activity, BookOpen, Database, Inbox, MessageSquareText, ShieldCheck, Sparkles, Wrench, type LucideIcon } from "lucide-react";
import { STEPS, type StepId, type Trace, type Usage } from "@/lib/workflow";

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
}: {
  trace: Trace;
  summary: Summary | null;
  running: boolean;
  /** performance.now() minus server ms, measured on the first event; lets open spans grow live. */
  clockOffset: number | null;
}) {
  const [now, setNow] = useState(0);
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

  return (
    <section className="panel trace" aria-label="Live trace of how the agent handles your message">
      <header className="panel-head">
        <div className="panel-title">
          <Activity size={15} />
          <span>Under the hood</span>
        </div>
        <span className={`badge ${running ? "badge-live" : ""}`}>{running ? "Live" : "Trace"}</span>
      </header>

      <p className="trace-sub">
        {started
          ? "What the server did for your last message: real spans, real timings."
          : "Send a message and every step lights up with real server timings."}
      </p>

      <ol className="steps">
        {STEPS.map((s) => {
          const st = trace[s.id];
          const Icon = ICONS[s.id];
          const dur = st.spans.reduce((a, sp) => a + ((sp.end ?? (running ? now : sp.start)) - sp.start), 0);
          return (
            <li key={s.id} className={`step ${st.status}`}>
              <span className="step-icon">
                <Icon size={14} />
              </span>
              <div className="step-main">
                <div className="step-top">
                  <span className="step-title">{s.title}</span>
                  <span className="step-time">
                    {st.status === "skipped" ? "skipped" : st.spans.length ? fmtMs(Math.max(0, dur)) : ""}
                  </span>
                </div>
                <div className="track">
                  {st.spans.map((sp, i) => {
                    const end = sp.end ?? (running ? Math.max(now, sp.start) : sp.start);
                    return (
                      <span
                        key={i}
                        className={`bar ${sp.end === undefined ? "open" : ""}`}
                        style={{ left: pct(sp.start), width: `max(3px, ${pct(end - sp.start)})` }}
                      />
                    );
                  })}
                </div>
                <div className="step-detail">{st.detail ?? s.blurb}</div>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="axis" aria-hidden>
        <span>0</span>
        <span>{started ? fmtMs(total) : "time →"}</span>
      </div>

      <div className="stats">
        <div className="stat">
          <span className="stat-label">Total</span>
          <span className="stat-value">{summary ? fmtMs(summary.t) : "—"}</span>
        </div>
        <div className="stat">
          <span className="stat-label">First token</span>
          <span className="stat-value">{firstToken !== undefined ? fmtMs(firstToken) : "—"}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Tokens in</span>
          <span className="stat-value">
            {summary ? fmtN(summary.usage.prompt) : "—"}
            {summary?.source === "cache" && <small> · cache hit</small>}
            {summary && summary.usage.prompt > 0 && (
              <small> · {Math.round((summary.usage.cached / summary.usage.prompt) * 100)}% cached</small>
            )}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Tokens out</span>
          <span className="stat-value">
            {summary ? fmtN(summary.usage.completion) : "—"}
            {summary && summary.usage.reasoning > 0 && <small> · {fmtN(summary.usage.reasoning)} thinking</small>}
          </span>
        </div>
      </div>

      <footer className="trace-foot">
        <span>{summary ? `${summary.model}${summary.source === "cache" ? " · from cache" : ""}` : "deepseek-flash"}</span>
        <span>Next.js · Vercel · DeepSeek · Upstash</span>
      </footer>
    </section>
  );
}
