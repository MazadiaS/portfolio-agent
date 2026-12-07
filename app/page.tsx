"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  ArrowUp,
  ArrowUpRight,
  Bot,
  Briefcase,
  Gauge,
  Mail,
  MapPin,
  Mic,
  RotateCcw,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import TracePanel, { type Summary } from "./TracePanel";
import { GitHubIcon, LinkedInIcon } from "./icons";
import { applyStep, emptyTrace, type Trace, type TraceEvent } from "@/lib/workflow";
import { EXPERIENCE, PROFILE, PROJECTS, SUGGESTIONS } from "@/lib/content";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTION_ICONS: Record<(typeof SUGGESTIONS)[number]["icon"], LucideIcon> = {
  bot: Bot,
  mic: Mic,
  gauge: Gauge,
  briefcase: Briefcase,
};

export default function Home() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [trace, setTrace] = useState<Trace>(emptyTrace);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [clockOffset, setClockOffset] = useState<number | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the newest message in view. Scroll the log itself so the page doesn't jump.
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  function reset() {
    if (busy) return;
    setMessages([]);
    setTrace(emptyTrace());
    setSummary(null);
    inputRef.current?.focus();
  }

  function ask(q: string) {
    chatRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    void send(q);
  }

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setInput("");
    const next: Msg[] = [...messages, { role: "user", content: q }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setBusy(true);
    setSummary(null);
    setClockOffset(null);
    setTrace(emptyTrace());
    let offsetSet = false;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      if (res.status === 429) {
        setTrace((t) => applyStep(t, { type: "step", id: "guard", status: "error", t: 0, detail: "Rate limit reached" }));
      }
      if (!res.ok || !res.body) throw new Error(await res.text());
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      let buf = "";
      const handle = (ev: TraceEvent) => {
        if (ev.type === "text") acc += ev.delta;
        else if (ev.type === "step") {
          if (!offsetSet) {
            offsetSet = true;
            setClockOffset(performance.now() - ev.t);
          }
          setTrace((t) => applyStep(t, ev));
        } else if (ev.type === "done") setSummary({ t: ev.t, usage: ev.usage, model: ev.model, source: ev.source });
      };
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) if (line.trim()) handle(JSON.parse(line) as TraceEvent);
        setMessages([...next, { role: "assistant", content: acc }]);
      }
      if (buf.trim()) handle(JSON.parse(buf) as TraceEvent);
      setMessages([...next, { role: "assistant", content: acc }]);
    } catch (e) {
      setMessages([...next, { role: "assistant", content: String((e as Error).message || "Something went wrong.") }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="bg" aria-hidden />

      <header className="topbar">
        <a className="brand" href="#">
          <span className="logo">{PROFILE.initials}</span>
          <span className="brand-name">{PROFILE.name}</span>
          <span className="brand-sub">/ portfolio agent</span>
        </a>
        <nav className="topnav">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href={PROFILE.source} target="_blank" rel="noreferrer">
            Source
          </a>
          <a className="btn btn-primary btn-sm" href={`mailto:${PROFILE.email}`}>
            <Mail size={14} /> Contact
          </a>
        </nav>
      </header>

      <main className="workspace">
        <aside className="panel profile">
          <div className="avatar-wrap">
            <div className="avatar">{PROFILE.initials}</div>
          </div>
          <h1>{PROFILE.name}</h1>
          <p className="role">{PROFILE.role}</p>
          <div className="status">
            <span className="pulse-dot" /> {PROFILE.status}
          </div>
          <p className="loc">
            <MapPin size={13} /> {PROFILE.location}
          </p>
          <div className="profile-actions">
            <a className="btn btn-primary" href={`mailto:${PROFILE.email}`}>
              <Mail size={15} /> Email
            </a>
            <a className="btn btn-icon" href={PROFILE.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <LinkedInIcon />
            </a>
            <a className="btn btn-icon" href={PROFILE.github} target="_blank" rel="noreferrer" aria-label="GitHub">
              <GitHubIcon />
            </a>
          </div>

          <p className="summary">{PROFILE.summary}</p>

          <dl className="facts">
            {PROFILE.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>

          <ul className="skills">
            {PROFILE.skills.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>

        </aside>

        <section className="panel chat" ref={chatRef} aria-label="Chat with the portfolio agent">
          <header className="chat-head">
            <div className="agent-id">
              <span className="agent-avatar">
                <Sparkles size={15} />
              </span>
              <div>
                <div className="agent-name">
                  Portfolio agent <span className="online" />
                </div>
                <div className="agent-sub">Grounded in a verified profile · EN · UZ · RU</div>
              </div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={reset} disabled={busy || messages.length === 0}>
              <RotateCcw size={13} /> New chat
            </button>
          </header>

          <div className="log" ref={logRef}>
            {messages.length === 0 ? (
              <div className="empty">
                <span className="empty-icon">
                  <Sparkles size={22} />
                </span>
                <h2>
                  Hi, I&apos;m Saidazam&apos;s <span className="grad-text">AI agent</span>.
                </h2>
                <p>
                  Ask about his experience, projects or skills, or tell me the role you&apos;re hiring for and I&apos;ll
                  tell you how he fits.
                </p>
                <div className="suggestions">
                  {SUGGESTIONS.map(({ q, icon }) => {
                    const Icon = SUGGESTION_ICONS[icon];
                    return (
                      <button key={q} onClick={() => send(q)}>
                        <Icon size={15} />
                        <span>{q}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="hint">Every answer is traced live, step by step, with real server timings.</p>
              </div>
            ) : (
              messages.map((m, i) => (
                <div key={i} className={`msg ${m.role}`}>
                  {m.role === "assistant" && (
                    <span className="msg-avatar">
                      <Sparkles size={13} />
                    </span>
                  )}
                  <div className="bubble">
                    {m.content ? (
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    ) : (
                      <span className="typing" aria-label="Agent is thinking">
                        <i />
                        <i />
                        <i />
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Saidazam's work…"
              maxLength={2000}
              aria-label="Your message"
            />
            <button className="send" disabled={busy || !input.trim()} aria-label="Send">
              <ArrowUp size={17} />
            </button>
          </form>
          <p className="disclaimer">AI answers can be imperfect. Confirm details with Saidazam by email.</p>
        </section>

        <TracePanel trace={trace} summary={summary} running={busy} clockOffset={clockOffset} />
      </main>

      <section className="section" id="work">
        <div className="section-head">
          <span className="eyebrow">Selected work</span>
          <h2>Things he has built</h2>
        </div>
        <div className="projects">
          {PROJECTS.map((p) => (
            <article key={p.name} className={`project ${p.href ? "featured" : ""}`}>
              <div className="project-top">
                <span className="project-kind">{p.kind}</span>
                {p.href && (
                  <a href={p.href} target="_blank" rel="noreferrer" className="project-link" aria-label={`${p.name} source`}>
                    <GitHubIcon size={14} />
                  </a>
                )}
              </div>
              <h3>{p.name}</h3>
              <p>{p.blurb}</p>
              <div className="project-foot">
                <ul className="tags">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <button className="ask" onClick={() => ask(p.ask)} disabled={busy}>
                  Ask the agent <ArrowUpRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="experience">
        <div className="section-head">
          <span className="eyebrow">Experience</span>
          <h2>Where he has worked and taught</h2>
        </div>
        <ol className="timeline">
          {EXPERIENCE.map((e) => (
            <li key={e.org}>
              <div className="tl-role">{e.role}</div>
              <div className="tl-org">{e.org}</div>
              <p>{e.points}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="site-foot">
        <span>
          © {new Date().getFullYear()} {PROFILE.name}
        </span>
        <span>
          Built with Next.js, DeepSeek and Vercel ·{" "}
          <a href={PROFILE.source} target="_blank" rel="noreferrer">
            View source
          </a>
        </span>
      </footer>
    </>
  );
}
