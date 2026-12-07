"use client";

import { STEPS, type StepId, type StepState, type Usage } from "@/lib/workflow";

export type Summary = { t: number; usage: Usage; model: string };

const fmt = (n: number) => n.toLocaleString("en-US");
const when = (t?: number) => (t === undefined ? "" : t < 1000 ? `+${t} ms` : `+${(t / 1000).toFixed(2)} s`);

export default function Workflow({
  steps,
  summary,
  running,
}: {
  steps: Record<StepId, StepState>;
  summary: Summary | null;
  running: boolean;
}) {
  const touched = STEPS.some((s) => steps[s.id].status !== "idle");

  return (
    <section className="flow" aria-label="How this agent handles your message">
      <header className="flow-head">
        <h2>Under the hood</h2>
        <span className={`live ${running ? "on" : ""}`}>{running ? "running" : "live trace"}</span>
      </header>
      <p className="flow-sub">
        {touched
          ? "What the server just did for your last message, with real timings."
          : "Send a message and watch each step light up as it happens on the server."}
      </p>

      <ol className="nodes">
        {STEPS.map((s) => {
          const st = steps[s.id];
          return (
            <li key={s.id} className={`node ${st.status}`}>
              <span className="dot" aria-hidden />
              <div className="node-body">
                <div className="node-row">
                  <span className="node-title">{s.title}</span>
                  {st.status !== "idle" && st.status !== "skipped" && <time>{when(st.t)}</time>}
                </div>
                <div className="node-detail">{st.detail ?? s.blurb}</div>
              </div>
            </li>
          );
        })}
      </ol>

      <footer className="flow-foot">
        {summary ? (
          <>
            {(summary.t / 1000).toFixed(2)} s total · {fmt(summary.usage.prompt)} prompt tokens
            {summary.usage.cached > 0 && <> ({fmt(summary.usage.cached)} cached)</>} ·{" "}
            {fmt(summary.usage.completion)} output · {summary.model}
          </>
        ) : (
          <>Next.js 15 · Vercel Functions · DeepSeek API · Telegram Bot API</>
        )}
      </footer>
    </section>
  );
}
