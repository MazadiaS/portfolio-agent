// Shared between the API route (which emits trace events) and the page (which renders them).

export type StepId = "receive" | "guard" | "cache" | "context" | "think" | "tool" | "answer";
export type StepStatus = "idle" | "active" | "done" | "skipped" | "error";

/** A stretch of server time (ms since the request arrived) during which a step was running. */
export type Span = { start: number; end?: number };
export type StepTrace = { status: StepStatus; detail?: string; spans: Span[] };
export type Trace = Record<StepId, StepTrace>;

export type Usage = { prompt: number; cached: number; completion: number; reasoning: number };

export type TraceEvent =
  | { type: "step"; id: StepId; status: Exclude<StepStatus, "idle">; t: number; detail?: string }
  | { type: "text"; delta: string }
  | { type: "done"; t: number; usage: Usage; model: string; source?: "cache" | "model" };

export const STEPS: { id: StepId; title: string; blurb: string }[] = [
  { id: "receive", title: "Request", blurb: "Your message hits a Vercel serverless function." },
  { id: "guard", title: "Guardrails", blurb: "Per-visitor rate limit; history trimmed to recent turns." },
  { id: "cache", title: "Answer cache", blurb: "A question asked before is answered from Upstash Redis." },
  { id: "context", title: "Context", blurb: "Rules + a curated profile become the system prompt." },
  { id: "think", title: "DeepSeek", blurb: "deepseek-flash reads the prompt and reasons before writing." },
  { id: "tool", title: "Tool · save_contact", blurb: "Runs only if you ask to connect." },
  { id: "answer", title: "Stream", blurb: "Tokens stream to your screen as they are generated." },
];

export const emptyTrace = (): Trace =>
  Object.fromEntries(STEPS.map((s) => [s.id, { status: "idle", spans: [] }])) as unknown as Trace;

const latestEnd = (trace: Trace) =>
  Math.max(0, ...Object.values(trace).flatMap((s) => s.spans.map((sp) => sp.end ?? sp.start)));

/** Fold one server step event into the trace. Steps reported only as "done" get a span from the previous step's end. */
export function applyStep(trace: Trace, ev: Extract<TraceEvent, { type: "step" }>): Trace {
  const cur = trace[ev.id];
  const spans = [...cur.spans];
  const last = spans[spans.length - 1];
  if (ev.status === "active") {
    if (!last || last.end !== undefined) spans.push({ start: ev.t });
  } else if (ev.status === "done" || ev.status === "error") {
    if (last && last.end === undefined) spans[spans.length - 1] = { ...last, end: ev.t };
    else if (!last || last.end !== ev.t) spans.push({ start: Math.min(latestEnd(trace), ev.t), end: ev.t });
  }
  return { ...trace, [ev.id]: { status: ev.status, detail: ev.detail ?? cur.detail, spans } };
}
