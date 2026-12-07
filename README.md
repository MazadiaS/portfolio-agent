# Portfolio Agent

A one-page portfolio site with an AI agent that answers recruiters' questions about you,
using only `knowledge/profile.md`. Built with Next.js + DeepSeek, deployed on Vercel.

## What it does
- Chat answers about your experience, projects and skills (EN / UZ / RU), streamed.
- Refuses to invent facts; points to your email when it doesn't know.
- Optional lead capture: when a recruiter wants to connect, the agent calls a `save_contact`
  tool and sends their details to your Telegram.

## 1. Edit your knowledge base
Open `knowledge/profile.md`, fill in every `TODO`, remove anything you don't want public.
The `<!-- ... -->` comments are stripped before reaching the model.

## 2. Run locally
```bash
npm install
cp .env.example .env.local   # paste your DeepSeek key
npm run dev                  # http://localhost:3000
```

## 3. Deploy to Vercel (free)
1. Push this folder to a new GitHub repo (e.g. `MazadiaS/portfolio-agent`).
2. vercel.com → **Add New → Project** → import the repo (framework auto-detected: Next.js).
3. **Environment Variables**: add `DEEPSEEK_API_KEY` (and `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` if you want leads).
4. Deploy. Optional: **Settings → Domains** to attach your own domain.

Or from the CLI: `npm i -g vercel && vercel --prod`.

## Notes
- Cost: one chat turn is a few thousand tokens on `deepseek-flash` — pennies per hundred conversations.
  Set a spending limit in the DeepSeek console anyway.
- The rate limiter is in-memory (per server instance). For strict limits, swap in Upstash Redis.
- Want to change the agent's behavior? Edit `SYSTEM_PROMPT` in `app/api/chat/route.ts`.
