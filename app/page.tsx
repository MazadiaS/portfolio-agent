"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What has he built with LLM agents?",
  "Tell me about CallPilot",
  "Does he have LLM evaluation experience?",
  "I'm hiring — how do I reach him?",
];

const GREETING: Msg = {
  role: "assistant",
  content:
    "Hi! I'm Saidazam's portfolio agent. Ask me about his experience, projects or skills — or tell me what role you're hiring for and I'll tell you how he fits.",
};

export default function Home() {
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  // Braces matter: newer Chrome returns a Promise from scrollIntoView, and React would call it as a cleanup.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setInput("");
    const next: Msg[] = [...messages, { role: "user", content: q }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(1) }), // skip static greeting
      });
      if (!res.ok || !res.body) throw new Error(await res.text());
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages([...next, { role: "assistant", content: acc }]);
      }
    } catch (e) {
      setMessages([...next, { role: "assistant", content: String((e as Error).message || "Something went wrong.") }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="wrap">
      <aside className="card">
        <div className="avatar">SS</div>
        <h1>Saidazam Saidov</h1>
        <p className="role">AI Engineer · End-to-End Development</p>
        <p className="loc">Tashkent, Uzbekistan · open to remote / hybrid</p>
        <ul className="tags">
          {["LLM agents", "Voice AI", "RAG", "LLM eval", "Next.js", "Python", "Deployment"].map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <nav className="links">
          <a href="mailto:saidevv.ai@gmail.com">Email</a>
          <a href="https://www.linkedin.com/in/saidazam-saidov/" target="_blank" rel="noreferrer">LinkedIn</a>
          <a href="https://github.com/MazadiaS" target="_blank" rel="noreferrer">GitHub</a>
        </nav>
      </aside>

      <section className="chat">
        <div className="log">
          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.role}`}>
              {m.content ? <ReactMarkdown>{m.content}</ReactMarkdown> : <span className="dots">···</span>}
            </div>
          ))}
          {messages.length === 1 && (
            <div className="chips">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)}>{s}</button>
              ))}
            </div>
          )}
          <div ref={endRef} />
        </div>
        <form
          className="bar"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about Saidazam's work…"
            maxLength={2000}
          />
          <button disabled={busy || !input.trim()}>Send</button>
        </form>
      </section>
    </main>
  );
}
