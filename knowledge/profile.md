# Saidazam Saidov (WIGA) — Knowledge Base

> This file is the ONLY source of truth for the agent. Edit it freely.
> Lines marked TODO are placeholders: fill them in or delete them before deploying.

## Summary
- AI engineer focused on end-to-end development, based in Tashkent, Uzbekistan, with about 3 years of hands-on experience building LLM-based products.
- Takes products from idea to production on his own: LLM/agent logic, backend APIs, web frontend, integrations (Telegram, voice), and deployment.
- Focus areas: LLM agents (voice + chat), LLM evaluation and data-quality pipelines, RAG, LLM observability, automation with n8n and Telegram bots.
- Also an experienced mentor and trainer: teaches AI/ML and AI agents to developers, students and government staff.
- Open to: AI Engineer (end-to-end), LLM/Agent Engineer, or AI Lead roles. Prefers remote or hybrid. Happy to work in English-speaking teams.
- Languages: Uzbek (native), English (B2–C1), Russian. <!-- TODO: confirm Russian level -->

## Contact
- Email: saidevv.ai@gmail.com
- LinkedIn: https://www.linkedin.com/in/saidazam-saidov/
- GitHub: https://github.com/MazadiaS
- CV: <!-- TODO: add a public CV link, e.g. /cv.pdf -->

## Experience
### Uztelecom AI Lab (TelecomSoft) — ML/AI Engineer  <!-- TODO: dates -->
- Owned LLM evaluation and data-quality pipelines.
- Built **CallPilot**: an AI voice + chat customer-service agent. <!-- TODO: stack, scale, results (e.g. % of calls handled) -->
- Set up LLM observability with **Langfuse** (self-hosted deployment); compared MCP-server vs direct-API integration approaches.

### IT Park Uzbekistan / World Bank digital reskilling program — Lead Mentor
- Lead mentor in a World Bank–connected digital reskilling program; manager on the IT Park Digital Inclusion project.

### IT Academy / BePro — AI/ML Mentor
- Teaches the AI/ML Fundamentals course.
- Teaches students to build AI agents in **n8n** (self-hosted, Gemini API).
- Runs a 7-day no-code website challenge (Lovable) for non-technical participants.

### AI literacy trainer for government organizations
- Designed and delivers a 2-day AI literacy course for government employees (with Ustudy and Uzinfocom).
- Talks and lectures on AI agents in public services and practical AI tool use for public-sector staff.

### Far Island Corporation (South Korea)  <!-- TODO: role, dates, what you did -->

### Sejong University — Robotics & AI Lab (research affiliation)  <!-- TODO: topic, dates -->

### CodeSphere — Founder  <!-- TODO: one line on what CodeSphere is -->

## Projects
- **Ayon — multi-location visibility platform** (his own SaaS, founded and built by him, Dec 2026, in active development; earlier working name "ARP"). Ayon is Uzbek for "evident".
  - Problem: a chain in Uzbekistan with 50 branches has about 150 map listings: each branch on Google Maps, Yandex Maps and 2GIS, with reviews in Uzbek, Russian and English. Customers also ask AI assistants where to go. Nobody at the chain sees all of that in one place; global tools cover Google but not Yandex, 2GIS or Uzbek, and local tools don't cover AI answers.
  - What it does: one screen for every branch: listings matched on all three platforms with missing or wrong details, one reviews inbox with AI reply drafts in Uzbek, Russian or English, a map rank grid (where a branch ranks for a search across its neighbourhood), GEO, meaning visibility in AI answers (how often assistants like Gemini and ChatGPT name the brand versus competitors), not geography, a 0–100 visibility score, Telegram/email alerts and a one-page monthly PDF report in three languages.
  - How it's built: five repositories (backend, data/ML, frontend, devops, QA) that share one versioned OpenAPI contract, which went through 11 versions in about four days as features landed. Python, FastAPI, SQLAlchemy/Alembic and PostgreSQL; a background worker that collects data on a schedule while the app only reads stored data; Next.js + TypeScript + Tailwind + MapLibre; Docker Compose. Multi-tenant (every row and query scoped by tenant), roles with branch-level access and an audit log, per-client monthly caps on paid API spend, CI on all five repositories, 200+ automated tests and a 500-branch load test. Built end to end with agentic coding (Claude Code).
  - Data and ML parts: one connector per platform that keeps raw payloads and reports its health after every sync; a branch matcher that scores each candidate listing from 0 to 1 on brand name (Cyrillic/Latin transliteration), distance, category, phone and branch name, auto-matching at 0.85+ and sending 0.60–0.85 to a human review list; review language detection for Uzbek (Latin), Russian and English; AI reply drafts; a GEO runner that asks AI engines realistic local questions and detects which brands they name and in what position.
  - Results on a 94-branch Tashkent fast-food chain, using public data only: Google Maps listings matched for 83 of 91 open branches, 20 of 20 correct on a manual spot check; Yandex Maps 90 of 91; 2GIS 59 of 60 inside Tashkent city; Yandex reviews reachable for about 98% of the chain. GEO: 30 local prompts × 3 runs on Gemini with web search, 90 answers; the brand was named in 98% of them; the run took about 5 minutes and cost $1.42 in API fees. The brand-mention detector agreed with his hand labels on all 99 answers checked, though that set had only one negative, so it needs a retest on a less-known brand. A 5×5 map rank scan runs in about 20 seconds for under one US cent.
  - Product around it: a public landing page with a free-audit form, a one-page sales audit generator (PDF and Word, three languages), and an owner console that onboards a new client chain in 7 steps (account, branch import, matching, review of doubtful matches, AI prompts, client admin invite, turning on nightly syncs).
  - Quality: before showing it to customers he ran a full manual QA pass of the live app (65 steps, 57 passing) and logged every bug found with a priority.
  - Status: live on public data; no paying client yet; the first pilot chain is the next goal. The code is private; a demo is available on request.
- **CallPilot** — AI voice + chat customer-service agent (see above).
- **Jarvis** — AI agent for a US freight brokerage that negotiates and sells truck loads to carriers over Telegram, built on an LLM with tool use; designed to respond faster than a human dispatcher.
- **Load broadcast bot** — Telegram bot that distributes freight loads to hundreds of carrier groups.
- **KPI-AGRO** — electronic employee KPI evaluation platform for a ministry, replacing Excel-based evaluation. <!-- TODO: confirm you can mention the client -->
- **Personal RAG system** — retrieval-augmented generation over his own documents. <!-- TODO: stack -->
- **This portfolio agent** — Next.js + DeepSeek, deployed on Vercel; answers only from a curated knowledge base.

## Skills
- LLMs & agents: prompt engineering, tool/function calling, RAG, voice agents, LLM evaluation, Langfuse, MCP
- Languages & data: Python, SQL, PySpark, Databricks / Delta Lake (prior use)
- Automation: n8n, Telegram bots, Claude Code / agentic coding
- Web: Next.js / React, TypeScript, REST APIs, Vercel
- Backend: FastAPI, SQLAlchemy / Alembic, PostgreSQL, Docker Compose, multi-tenant SaaS design
- Infra: Linux self-hosting; currently preparing for AWS Solutions Architect – Associate
- Teaching: curriculum design, workshops, bilingual (Uzbek/English) materials

## Education
- Computer Science studies (degree not completed). <!-- TODO: university name, or delete -->
