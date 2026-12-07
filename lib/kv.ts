// Upstash Redis (Vercel Marketplace): persistent rate limit + answer cache.
// Everything here degrades to "no Redis" if the env vars are missing or Redis is slow or down:
// the chat must never break because of the cache.

import { createHash } from "crypto";
import { Redis } from "@upstash/redis";

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const redis = url && token ? new Redis({ url, token }) : null;

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

/** Resolve within `ms`, otherwise give up and return `fallback` (the request goes on without Redis). */
async function within<T>(p: Promise<T>, ms: number, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<T>((resolve) => (timer = setTimeout(() => resolve(fallback), ms)));
  try {
    return await Promise.race([p.catch(() => fallback), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

// ---------- Rate limit: fixed 10-minute window per visitor ----------

export const RATE_LIMIT = 30;
const WINDOW_S = 600;
const memoryHits = new Map<string, number[]>();

function memoryCount(ip: string) {
  const now = Date.now();
  const recent = (memoryHits.get(ip) || []).filter((t) => now - t < WINDOW_S * 1000);
  recent.push(now);
  memoryHits.set(ip, recent);
  return recent.length;
}

/** Count this request and return the visitor's total in the current window. The IP is stored only as a hash. */
export async function countRequest(ip: string): Promise<{ count: number; store: "redis" | "memory" }> {
  if (redis) {
    const key = `rl:${sha(ip).slice(0, 24)}:${Math.floor(Date.now() / 1000 / WINDOW_S)}`;
    const count = await within(
      (async () => {
        const p = redis.pipeline();
        p.incr(key);
        p.expire(key, WINDOW_S);
        const [n] = (await p.exec()) as [number, number];
        return n;
      })(),
      800,
      -1,
    );
    if (count > 0) return { count, store: "redis" };
  }
  return { count: memoryCount(ip), store: "memory" };
}

// ---------- Answer cache: identical first questions get the stored answer ----------

export const CACHE_TTL_S = 7 * 24 * 3600;
export type CachedAnswer = { text: string; model: string; savedAt: number };

// Messages that carry contact details are never cached (they may trigger save_contact, and they hold personal data).
const PERSONAL = /@|https?:\/\/|\+?\d[\d\s().-]{6,}\d/;

/** Cache key for a first-turn question, or null if it must not be cached. Changes when the prompt or model changes. */
export function answerKey(question: string, promptAndModel: string): string | null {
  const q = question.trim().toLowerCase().replace(/\s+/g, " ").replace(/[?!.\s]+$/, "");
  if (!q || q.length > 300 || PERSONAL.test(q)) return null;
  return `ans:v1:${sha(promptAndModel).slice(0, 16)}:${sha(q).slice(0, 32)}`;
}

export async function getAnswer(key: string): Promise<CachedAnswer | null> {
  if (!redis) return null;
  return within(redis.get<CachedAnswer>(key), 800, null);
}

export async function saveAnswer(key: string, value: CachedAnswer): Promise<boolean> {
  if (!redis) return false;
  return within(
    redis.set(key, value, { ex: CACHE_TTL_S }).then(() => true),
    1500,
    false,
  );
}
