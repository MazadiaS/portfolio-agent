"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import TopNav from "./TopNav";
import ProfileSidebar from "./ProfileSidebar";
import ChatWorkspace, { type ChatMsg } from "./ChatWorkspace";
import WorkSection from "./WorkSection";
import ExperienceSection from "./ExperienceSection";
import TracePanel, { type Summary } from "../TracePanel";
import { GitHubIcon, LinkedInIcon } from "../icons";
import { PROFILE } from "@/lib/content";
import { cn } from "@/lib/utils";
import { applyStep, emptyTrace, STEPS, type Trace, type TraceEvent } from "@/lib/workflow";

export default function PortfolioClient() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [trace, setTrace] = useState<Trace>(emptyTrace);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [clockOffset, setClockOffset] = useState<number | null>(null);
  const [mobileView, setMobileView] = useState<"chat" | "trace">("chat");

  const chatRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "light" || current === "dark") setTheme(current);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("portfolio-theme", next);
    } catch {
      // Ignore storage failures
    }
  }

  function reset() {
    if (busy) return;
    setMessages([]);
    setTrace(emptyTrace());
    setSummary(null);
    inputRef.current?.focus();
  }

  function stop() {
    abortRef.current?.abort();
  }

  function ask(q: string) {
    setMobileView("chat");
    chatRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    void send(q);
  }

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setInput("");
    setMobileView("chat");

    const next: ChatMsg[] = [...messages, { role: "user", content: q }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setBusy(true);
    setSummary(null);
    setClockOffset(null);
    setTrace(emptyTrace());

    const controller = new AbortController();
    abortRef.current = controller;
    let offsetSet = false;
    let acc = "";

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
        signal: controller.signal,
      });

      if (res.status === 429) {
        setTrace((t) =>
          applyStep(t, { type: "step", id: "guard", status: "error", t: 0, detail: "Rate limit reached" })
        );
      }
      if (!res.ok || !res.body) throw new Error(await res.text());

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      const handle = (ev: TraceEvent) => {
        if (ev.type === "text") acc += ev.delta;
        else if (ev.type === "step") {
          if (!offsetSet) {
            offsetSet = true;
            setClockOffset(performance.now() - ev.t);
          }
          setTrace((t) => applyStep(t, ev));
        } else if (ev.type === "done") {
          setSummary({ t: ev.t, usage: ev.usage, model: ev.model, source: ev.source });
        }
      };

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (line.trim()) handle(JSON.parse(line) as TraceEvent);
        }
        setMessages([...next, { role: "assistant", content: acc }]);
      }

      if (buf.trim()) handle(JSON.parse(buf) as TraceEvent);
      setMessages([...next, { role: "assistant", content: acc }]);
    } catch (e) {
      if ((e as Error).name === "AbortError") {
        setMessages([
          ...next,
          { role: "assistant", content: acc || "*Generation stopped.*" },
        ]);
      } else {
        setMessages([
          ...next,
          { role: "assistant", content: String((e as Error).message || "Something went wrong.") },
        ]);
      }
    } finally {
      abortRef.current = null;
      setBusy(false);
    }
  }

  const hasTraceActivity = STEPS.some((s) => trace[s.id].status !== "idle");

  return (
    <>
      <div className="ambient-bg" aria-hidden />

      <TopNav theme={theme} onToggleTheme={toggleTheme} />

      <main className="mx-auto grid max-w-[1480px] grid-cols-1 gap-4 px-4 pt-4 pb-2 sm:px-6 xl:h-[calc(100dvh-64px)] xl:min-h-[650px] xl:grid-cols-[310px_minmax(0,1fr)_370px] xl:pb-5">
        <ProfileSidebar onAskQuestion={ask} busy={busy} />

        <ChatWorkspace
          messages={messages}
          input={input}
          setInput={setInput}
          busy={busy}
          hasTraceActivity={hasTraceActivity}
          mobileView={mobileView}
          setMobileView={setMobileView}
          onSend={send}
          onStop={stop}
          onReset={reset}
          chatRef={chatRef}
          inputRef={inputRef}
        />

        <div className={cn("flex min-h-0 flex-col gap-2", mobileView === "chat" && "hidden xl:flex")}>
          {mobileView === "trace" && (
            <button
              type="button"
              onClick={() => setMobileView("chat")}
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-xs font-medium text-fg-soft hover:text-fg xl:hidden cursor-pointer"
            >
              <ArrowLeft size={13} />
              <span>Back to chat</span>
            </button>
          )}
          <TracePanel trace={trace} summary={summary} running={busy} clockOffset={clockOffset} className="flex-1" />
        </div>
      </main>

      <WorkSection onAsk={ask} busy={busy} />
      <ExperienceSection onAsk={ask} busy={busy} />

      <footer className="mx-auto mt-20 max-w-[1480px] border-t border-border px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-sm font-semibold text-fg">Interested in working with {PROFILE.name}?</div>
            <p className="mt-0.5 text-xs text-fg-muted">
              {PROFILE.status} · {PROFILE.location}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`mailto:${PROFILE.email}`}
              className="accent-gradient inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-accent-fg shadow-xs transition-all hover:brightness-110"
            >
              <Mail size={13} />
              <span>{PROFILE.email}</span>
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-3 text-xs font-medium text-fg-soft transition-colors hover:border-border-strong hover:text-fg"
            >
              <LinkedInIcon size={13} />
              <span>LinkedIn</span>
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-3 text-xs font-medium text-fg-soft transition-colors hover:border-border-strong hover:text-fg"
            >
              <GitHubIcon size={13} />
              <span>GitHub</span>
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-fg-faint">
          <span>
            © {new Date().getFullYear()} {PROFILE.name}
          </span>
          <span>
            Built with Next.js, Tailwind CSS, DeepSeek &amp; Vercel ·{" "}
            <a href={PROFILE.source} target="_blank" rel="noreferrer" className="text-accent hover:underline">
              View source
            </a>
          </span>
        </div>
      </footer>
    </>
  );
}
