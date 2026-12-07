"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowUp,
  ArrowUpRight,
  Bot,
  Briefcase,
  Check,
  Copy,
  FileSearch,
  Gauge,
  MessageSquare,
  Mic,
  RotateCcw,
  Sparkles,
  Square,
  type LucideIcon,
} from "lucide-react";
import { SUGGESTIONS } from "@/lib/content";
import { cn } from "@/lib/utils";

export type ChatMsg = { role: "user" | "assistant"; content: string };

const SUGGESTION_ICONS: Record<(typeof SUGGESTIONS)[number]["icon"], LucideIcon> = {
  bot: Bot,
  mic: Mic,
  gauge: Gauge,
  briefcase: Briefcase,
};

const FOLLOW_UPS = [
  "Summarize his fit for an AI Engineer role",
  "How does he handle LLM evaluation & observability?",
  "I'd like to pass my contact info to him",
];

interface ChatWorkspaceProps {
  messages: ChatMsg[];
  input: string;
  setInput: (v: string) => void;
  busy: boolean;
  hasTraceActivity: boolean;
  mobileView: "chat" | "trace";
  setMobileView: (v: "chat" | "trace") => void;
  onSend: (text: string) => void;
  onStop: () => void;
  onReset: () => void;
  chatRef: React.RefObject<HTMLElement | null>;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}

export default function ChatWorkspace({
  messages,
  input,
  setInput,
  busy,
  hasTraceActivity,
  mobileView,
  setMobileView,
  onSend,
  onStop,
  onReset,
  chatRef,
  inputRef,
}: ChatWorkspaceProps) {
  const logRef = useRef<HTMLDivElement>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  // Auto-resize composer textarea
  useEffect(() => {
    const ta = inputRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 144)}px`;
  }, [input, inputRef]);

  async function copyMessage(content: string, idx: number) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  function prefillRoleFit() {
    setInput("We're hiring for [Role Title]. Here is what we're looking for:\n- ");
    requestAnimationFrame(() => {
      const ta = inputRef.current;
      if (ta) {
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
      }
    });
  }

  return (
    <section
      id="agent"
      ref={chatRef}
      aria-label="Chat with the portfolio agent"
      className={cn(
        "glass-panel flex flex-col overflow-hidden rounded-2xl scroll-mt-20",
        "h-[76dvh] min-h-[520px] xl:h-auto xl:min-h-0",
        mobileView === "trace" && "hidden xl:flex"
      )}
    >
      {/* Chat Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="accent-gradient grid h-9 w-9 shrink-0 place-items-center rounded-xl text-accent-fg shadow-sm">
            <Sparkles size={16} />
          </span>
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-fg">
              <span>Portfolio agent</span>
              <span className="pulse-ring h-1.5 w-1.5 rounded-full bg-accent" />
            </div>
            <div className="text-xs text-fg-muted">Grounded in verified profile · EN · UZ · RU</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Mobile/tablet switcher */}
          <div className="flex items-center rounded-lg border border-border bg-surface-2 p-0.5 xl:hidden">
            <button
              type="button"
              onClick={() => setMobileView("chat")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                mobileView === "chat" ? "bg-surface text-fg shadow-xs" : "text-fg-muted hover:text-fg"
              )}
            >
              <MessageSquare size={12} />
              <span>Chat</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileView("trace")}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-fg-muted transition-colors hover:text-fg cursor-pointer"
            >
              <Activity size={12} className={cn(busy || hasTraceActivity ? "text-accent" : "")} />
              <span>Trace</span>
              {(busy || hasTraceActivity) && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
            </button>
          </div>

          <button
            type="button"
            onClick={onReset}
            disabled={busy || messages.length === 0}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs font-medium text-fg-muted transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-fg disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <RotateCcw size={13} />
            <span className="hidden sm:inline">New chat</span>
          </button>
        </div>
      </header>

      {/* Conversation Log */}
      <div ref={logRef} className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-5 sm:px-6">
        {messages.length === 0 ? (
          <div className="m-auto flex max-w-[590px] flex-col items-center py-4 text-center">
            <span className="accent-gradient mb-5 grid h-12 w-12 place-items-center rounded-2xl text-accent-fg shadow-lg">
              <Sparkles size={22} />
            </span>

            <h2 className="text-2xl font-semibold tracking-tight text-fg sm:text-[30px] sm:leading-tight">
              Hi, I&apos;m Saidazam&apos;s <span className="accent-gradient-text">AI agent</span>.
            </h2>

            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-fg-muted sm:text-[15px]">
              Ask about his production LLM systems, evaluation pipelines, or teaching background—or paste a role
              description to evaluate fit.
            </p>

            <div className="mt-6 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SUGGESTIONS.map(({ q, icon }) => {
                const Icon = SUGGESTION_ICONS[icon];
                return (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onSend(q)}
                    className="group flex items-start gap-2.5 rounded-xl border border-border bg-surface-2 p-3.5 text-left text-[13.5px] leading-snug text-fg transition-all hover:-translate-y-0.5 hover:border-accent/45 hover:bg-accent/5 cursor-pointer"
                  >
                    <Icon size={15} className="mt-0.5 shrink-0 text-accent" />
                    <span className="flex-1">{q}</span>
                    <ArrowUpRight
                      size={14}
                      className="mt-0.5 shrink-0 text-fg-faint opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={prefillRoleFit}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface-2 px-3.5 py-1.5 text-xs font-medium text-fg-soft transition-colors hover:border-accent/45 hover:bg-accent/10 hover:text-accent cursor-pointer"
            >
              <FileSearch size={13} />
              <span>Paste a job description to check role fit</span>
            </button>

            <p className="mt-5 text-xs text-fg-faint">
              Every reply is grounded strictly in{" "}
              <code className="font-mono text-[11px] text-fg-muted">profile.md</code> and traced live on the right.
            </p>
          </div>
        ) : (
          <>
            {messages.map((m, i) => {
              const isAssistant = m.role === "assistant";
              const isLast = i === messages.length - 1;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={cn("flex gap-2.5 max-w-[92%] sm:max-w-[85%]", isAssistant ? "self-start" : "self-end")}
                >
                  {isAssistant && (
                    <span className="accent-gradient mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-accent-fg">
                      <Sparkles size={13} />
                    </span>
                  )}

                  <div className="group flex min-w-0 flex-col gap-1">
                    <div
                      className={cn(
                        "px-4 py-2.5 text-[14.5px]",
                        isAssistant
                          ? "prose-agent rounded-2xl rounded-tl-sm border border-border bg-surface-2 text-fg"
                          : "rounded-2xl rounded-br-sm border border-accent/30 bg-accent/12 text-fg"
                      )}
                    >
                      {m.content ? (
                        isAssistant ? (
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                        ) : (
                          <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                        )
                      ) : (
                        <div className="flex items-center gap-2 py-1 text-xs text-fg-muted" aria-label="Agent is thinking">
                          <span className="inline-flex gap-1">
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:-0.2s]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:-0.1s]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent" />
                          </span>
                          <span>Thinking &amp; checking profile…</span>
                        </div>
                      )}
                    </div>

                    {isAssistant && m.content && !(busy && isLast) && (
                      <div className="flex items-center gap-2 px-1">
                        <button
                          type="button"
                          onClick={() => copyMessage(m.content, i)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-fg-faint transition-colors hover:text-fg-soft cursor-pointer"
                          title="Copy answer"
                        >
                          {copiedIdx === i ? (
                            <>
                              <Check size={11} className="text-accent" />
                              <span className="text-accent">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy size={11} />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}

            {!busy && messages[messages.length - 1]?.role === "assistant" && (
              <div className="mt-1 flex flex-wrap gap-1.5 pl-9">
                {FOLLOW_UPS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onSend(q)}
                    className="rounded-full border border-border bg-surface-2 px-3 py-1 text-xs text-fg-muted transition-colors hover:border-accent/40 hover:bg-accent/10 hover:text-accent cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Multiline Composer */}
      <div className="border-t border-border/60 px-3 pt-3 pb-2.5 sm:px-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSend(input);
          }}
          className="flex items-end gap-2 rounded-2xl border border-border-strong bg-bg/50 px-3.5 py-2 transition-all focus-within:border-accent/60 focus-within:ring-4 focus-within:ring-accent/10"
        >
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!busy && input.trim()) onSend(input);
              }
            }}
            placeholder="Ask about Saidazam's work, or paste a job description…"
            maxLength={2000}
            aria-label="Your message"
            className="max-h-36 min-h-[24px] flex-1 resize-none bg-transparent py-1 text-[14.5px] leading-relaxed text-fg placeholder:text-fg-faint focus:outline-none"
          />

          {busy ? (
            <button
              type="button"
              onClick={onStop}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border-strong bg-surface-2 text-fg transition-colors hover:border-danger/50 hover:bg-danger/10 hover:text-danger cursor-pointer"
              aria-label="Stop generating"
              title="Stop generating"
            >
              <Square size={14} fill="currentColor" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="accent-gradient grid h-9 w-9 shrink-0 place-items-center rounded-xl text-accent-fg transition-all hover:brightness-110 disabled:bg-surface-2 disabled:bg-none disabled:text-fg-faint disabled:opacity-60 cursor-pointer disabled:cursor-default"
              aria-label="Send"
            >
              <ArrowUp size={17} />
            </button>
          )}
        </form>

        <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-fg-faint">
          <span>Enter to send · Shift+Enter for new line</span>
          <span>AI answers can be imperfect · Confirm key details by email</span>
        </div>
      </div>
    </section>
  );
}
