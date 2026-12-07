// Shared between the API route (which emits trace events) and the page (which renders them).

export type StepId = "receive" | "guard" | "context" | "think" | "tool" | "answer";
export type StepStatus = "idle" | "active" | "done" | "skipped" | "error";

export type StepState = { status: StepStatus; detail?: string; t?: number };

export type Usage = { prompt: number; cached: number; completion: number; reasoning: number };

export type TraceEvent =
  | { type: "step"; id: StepId; status: Exclude<StepStatus, "idle">; t: number; detail?: string }
  | { type: "text"; delta: string }
  | { type: "done"; t: number; usage: Usage; model: string };

export const STEPS: { id: StepId; title: string; blurb: string }[] = [
  { id: "receive", title: "Message received", blurb: "Your browser POSTs to a Vercel serverless function." },
  { id: "guard", title: "Guardrails", blurb: "Per-visitor rate limit; history trimmed to recent turns." },
  {
    id: "context",
    title: "Context assembled",
    blurb: "Rules + a curated profile become the system prompt: its only source.",
  },
  {
    id: "think",
    title: "DeepSeek API call",
    blurb: "deepseek-flash reads the prompt and reasons before writing.",
  },
  {
    id: "tool",
    title: "Tool call: save_contact",
    blurb: "Runs only if you ask to connect: forwards your contact details.",
  },
  { id: "answer", title: "Answer streamed", blurb: "Tokens stream to your screen as they are generated." },
];
