// Static page copy. Every fact here also appears in knowledge/profile.md (the agent's source):
// change both together.

export const PROFILE = {
  name: "Saidazam Saidov",
  initials: "SS",
  role: "AI Engineer · End-to-End Development",
  status: "Open to AI Engineer roles",
  location: "Tashkent, Uzbekistan",
  summary:
    "Takes LLM products from idea to production on his own: agent logic, backend APIs, web frontend, Telegram and voice integrations, and deployment.",
  email: "saidevv.ai@gmail.com",
  linkedin: "https://www.linkedin.com/in/saidazam-saidov/",
  github: "https://github.com/MazadiaS",
  source: "https://github.com/MazadiaS/portfolio-agent",
  facts: [
    { label: "Experience", value: "~3 yrs building LLM products" },
    { label: "Focus", value: "LLM agents · Voice AI · RAG · LLM eval" },
    { label: "Languages", value: "Uzbek · English · Russian" },
    { label: "Work style", value: "Remote or hybrid" },
  ],
  skills: ["Python", "TypeScript", "Next.js", "FastAPI", "PostgreSQL", "Tool calling", "RAG", "LLM evaluation", "Langfuse", "MCP", "n8n", "SQL", "PySpark"],
};

export const SUGGESTIONS = [
  { q: "What has he built with LLM agents?", icon: "bot" },
  { q: "Tell me about CallPilot", icon: "mic" },
  { q: "Does he have LLM evaluation experience?", icon: "gauge" },
  { q: "I'm hiring — how do I reach him?", icon: "briefcase" },
] as const;

export const PROJECTS = [
  {
    name: "Ayon",
    kind: "Founder · SaaS",
    blurb:
      "His own SaaS: one screen for every branch of a chain on Google Maps, Yandex Maps, 2GIS and in AI-assistant answers. Live on a 94-branch chain's public data: 90/91 branches matched on Yandex, 83/91 on Google.",
    tags: ["SaaS", "Data pipelines", "LLM evaluation"],
    ask: "Tell me about Ayon, the visibility platform",
  },
  {
    name: "CallPilot",
    kind: "Voice + chat agent",
    blurb: "AI customer-service agent that works across voice and chat, built at Uztelecom AI Lab.",
    tags: ["Voice AI", "LLM agents"],
    ask: "Tell me about CallPilot",
  },
  {
    name: "Jarvis",
    kind: "Sales agent",
    blurb: "Agent for a US freight brokerage that negotiates and sells truck loads to carriers over Telegram, using LLM tool calling.",
    tags: ["Tool calling", "Telegram"],
    ask: "Tell me about Jarvis, the freight agent",
  },
  {
    name: "Load broadcast bot",
    kind: "Automation",
    blurb: "Telegram bot that distributes freight loads to hundreds of carrier groups.",
    tags: ["Telegram", "Automation"],
    ask: "What is the load broadcast bot?",
  },
  {
    name: "Personal RAG system",
    kind: "Retrieval",
    blurb: "Retrieval-augmented generation over his own documents.",
    tags: ["RAG"],
    ask: "Tell me about his personal RAG system",
  },
  {
    name: "This portfolio agent",
    kind: "You're using it",
    blurb: "Next.js + DeepSeek agent that answers only from a curated profile, with a live execution trace of every request.",
    tags: ["Next.js", "DeepSeek", "Vercel"],
    ask: "How does this portfolio agent work?",
    href: "https://github.com/MazadiaS/portfolio-agent",
  },
];

export const EXPERIENCE = [
  {
    org: "Uztelecom AI Lab (TelecomSoft)",
    role: "ML/AI Engineer",
    points: "Owned LLM evaluation and data-quality pipelines, built CallPilot, and set up self-hosted Langfuse observability.",
  },
  {
    org: "IT Park Uzbekistan · World Bank program",
    role: "Lead Mentor",
    points: "Lead mentor in a World Bank–connected digital reskilling program; manager on the IT Park Digital Inclusion project.",
  },
  {
    org: "IT Academy / BePro",
    role: "AI/ML Mentor",
    points: "Teaches the AI/ML Fundamentals course and how to build AI agents in self-hosted n8n.",
  },
  {
    org: "Government organizations",
    role: "AI literacy trainer",
    points: "Designed and delivers a 2-day AI literacy course for government employees, with Ustudy and Uzinfocom.",
  },
];
