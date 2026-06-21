import { createHash } from "node:crypto";
import type { AnalysisResult } from "@/types/analysis";

interface CacheEntry {
  value: AnalysisResult;
  expiresAt: number;
}

interface RateEntry {
  count: number;
  resetAt: number;
}

type ServerStore = typeof globalThis & {
  __cvRoasterCache?: Map<string, CacheEntry>;
  __cvRoasterRate?: Map<string, RateEntry>;
};

const store = globalThis as ServerStore;
store.__cvRoasterCache ??= new Map();
store.__cvRoasterRate ??= new Map();

export function analysisCacheKey(parts: string[]) {
  return createHash("sha256").update(parts.join("\u241f")).digest("hex");
}

export function getCachedAnalysis(key: string) {
  const entry = store.__cvRoasterCache?.get(key);
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    store.__cvRoasterCache?.delete(key);
    return null;
  }
  return entry.value;
}

export function setCachedAnalysis(key: string, value: AnalysisResult) {
  store.__cvRoasterCache?.set(key, { value, expiresAt: Date.now() + 30 * 60_000 });
}

export function checkRateLimit(identity: string) {
  const now = Date.now();
  const current = store.__cvRoasterRate?.get(identity);
  if (!current || current.resetAt < now) {
    store.__cvRoasterRate?.set(identity, { count: 1, resetAt: now + 60 * 60_000 });
    return { allowed: true, remaining: 4 };
  }
  if (current.count >= 5) return { allowed: false, remaining: 0, resetAt: current.resetAt };
  current.count += 1;
  return { allowed: true, remaining: 5 - current.count };
}
