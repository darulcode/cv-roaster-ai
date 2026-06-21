import { GoogleGenAI } from "@google/genai";

type KeyStatus = "active" | "cooldown" | "daily_exhausted" | "disabled";

interface ManagedKey {
  id: string;
  value: string;
  status: KeyStatus;
  cooldownUntil: number | null;
  failedCount: number;
  lastUsedAt: number | null;
}

type GlobalWithKeyStore = typeof globalThis & { __cvRoasterKeys?: ManagedKey[] };

function initializeKeys() {
  const globalStore = globalThis as GlobalWithKeyStore;
  if (globalStore.__cvRoasterKeys) return globalStore.__cvRoasterKeys;

  globalStore.__cvRoasterKeys = Array.from({ length: 10 }, (_, index) => {
    const value = process.env[`GEMINI_API_KEY_${index + 1}`] ?? "";
    return {
      id: `key_${index + 1}`,
      value,
      status: "active" as const,
      cooldownUntil: null,
      failedCount: 0,
      lastUsedAt: null,
    };
  }).filter((key) => key.value);

  return globalStore.__cvRoasterKeys;
}

function availableKeys() {
  const now = Date.now();
  return initializeKeys()
    .filter((key) => {
      if (key.status === "disabled" || key.status === "daily_exhausted") return false;
      if (key.status === "cooldown" && (key.cooldownUntil ?? 0) > now) return false;
      if (key.status === "cooldown") key.status = "active";
      return true;
    })
    .sort((a, b) => (a.lastUsedAt ?? 0) - (b.lastUsedAt ?? 0));
}

function errorStatus(error: unknown) {
  const candidate = error as { status?: number; code?: number; message?: string };
  return candidate.status ?? candidate.code ?? Number(candidate.message?.match(/\b(400|401|403|429|500|503)\b/)?.[1]);
}

function markFailure(key: ManagedKey, status: number) {
  key.failedCount += 1;
  if (status === 401 || status === 403) {
    key.status = "disabled";
    return;
  }
  if (status === 429) {
    const minutes = key.failedCount === 1 ? 10 : key.failedCount === 2 ? 30 : 60;
    key.status = "cooldown";
    key.cooldownUntil = Date.now() + minutes * 60_000;
  }
}

export function getAiHealth() {
  return {
    configured: initializeKeys().length,
    available: availableKeys().length,
  };
}

export async function generateWithFallback(prompt: string) {
  let lastError: unknown;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const key = availableKeys()[0];
    if (!key) break;

    try {
      const ai = new GoogleGenAI({ apiKey: key.value });
      const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.55,
          maxOutputTokens: 8192,
        },
      });

      key.lastUsedAt = Date.now();
      key.failedCount = 0;
      key.status = "active";
      return response.text ?? "";
    } catch (error) {
      lastError = error;
      const status = errorStatus(error);
      if (status === 400) throw error;
      markFailure(key, status);
      if (status === 500 || status === 503) {
        await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
      }
    }
  }

  throw lastError ?? new Error("Tidak ada Gemini API key yang tersedia.");
}
