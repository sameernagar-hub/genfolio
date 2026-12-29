// Model providers for the assistant. Each turns a chat into a stream of answer
// text. The route tries them in order and falls through to the next one if a
// provider fails before producing its first token.

import type { ChatTurn } from "./assistant.ts";

export type ProviderName = "gemini" | "groq";

export type Provider = {
  name: ProviderName;
  model: string;
  stream: (args: { system: string; history: ChatTurn[]; message: string; signal: AbortSignal }) => AsyncGenerator<string>;
};

const MAX_TOKENS = 1100;
const TEMPERATURE = 0.4;

/** Yields the `data:` payload of each server-sent event in a response body. */
export async function* sseData(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() ?? "";
      for (const evt of events) {
        const data = evt.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("");
        if (data) yield data;
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/** Gemini frames: {candidates:[{content:{parts:[{text}]}}]} */
export function geminiText(frame: string): string {
  try {
    const parts: { text?: string }[] = JSON.parse(frame)?.candidates?.[0]?.content?.parts ?? [];
    return parts.map((p) => p.text ?? "").join("");
  } catch {
    return "";
  }
}

/** OpenAI-compatible frames (Groq): {choices:[{delta:{content}}]}, terminated by [DONE]. */
export function openAiText(frame: string): string {
  if (frame === "[DONE]") return "";
  try {
    return JSON.parse(frame)?.choices?.[0]?.delta?.content ?? "";
  } catch {
    return "";
  }
}

export class ProviderError extends Error {
  status: number;
  retryAfter: number;
  constructor(name: string, status: number, body: string, retryAfter = 0) {
    super(`${name} ${status}: ${body.slice(0, 300)}`);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

async function failIfNotOk(res: Response, name: string) {
  if (res.ok && res.body) return;
  const body = await res.text().catch(() => "");
  // Groq sends a Retry-After header; Gemini puts "retryDelay": "34s" in the body.
  const wait = Number(res.headers.get("retry-after")) || Number(body.match(/"retryDelay":\s*"([\d.]+)s"/)?.[1]) || 0;
  throw new ProviderError(name, res.status, body, wait);
}

const cooling = new Map<ProviderName, number>();
const MINUTE = 60_000;

/**
 * Remembers that a provider just failed, so the next visitors go straight to the
 * fallback instead of waiting on (and spending) requests that can't succeed.
 */
export function coolDown(name: ProviderName, err: unknown, now = Date.now()): number {
  const e = err instanceof ProviderError ? err : undefined;
  const badKey = !!e && (e.status === 401 || e.status === 403 || /api.?key/i.test(e.message));
  const dailyLimit = e?.status === 429 && /per.?day|\b(rpd|tpd)\b/i.test(e.message);
  const ms = badKey || dailyLimit ? 60 * MINUTE : e?.status === 429 ? Math.min(Math.max(e.retryAfter * 1000, 20_000), 60 * MINUTE) : 15_000;
  cooling.set(name, now + ms);
  return ms;
}

export const isCooling = (name: ProviderName, now = Date.now()) => (cooling.get(name) ?? 0) > now;

function gemini(key: string, model: string): Provider {
  return {
    name: "gemini",
    model,
    async *stream({ system, history, message, signal }) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
        {
          method: "POST",
          signal,
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: [
              ...history.map((t) => ({ role: t.role === "assistant" ? "model" : "user", parts: [{ text: t.content }] })),
              { role: "user", parts: [{ text: message }] },
            ],
            // Thinking would spend the output budget before the answer starts; chat answers come from the profile, not reasoning.
            generationConfig: { temperature: TEMPERATURE, maxOutputTokens: MAX_TOKENS, thinkingConfig: { thinkingBudget: 0 } },
          }),
        },
      );
      await failIfNotOk(res, "gemini");
      for await (const frame of sseData(res.body!)) {
        const text = geminiText(frame);
        if (text) yield text;
      }
    },
  };
}

function groq(key: string, model: string): Provider {
  return {
    name: "groq",
    model,
    async *stream({ system, history, message, signal }) {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        signal,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          stream: true,
          temperature: TEMPERATURE,
          max_completion_tokens: MAX_TOKENS,
          // gpt-oss models reason before answering; keep it short for chat latency.
          ...(model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" } : {}),
          messages: [{ role: "system", content: system }, ...history, { role: "user", content: message }],
        }),
      });
      await failIfNotOk(res, "groq");
      for await (const frame of sseData(res.body!)) {
        if (frame === "[DONE]") return;
        const text = openAiText(frame);
        if (text) yield text;
      }
    },
  };
}

/**
 * Providers with a key set, in preference order. AI_PROVIDER picks which goes
 * first ("gemini" or "groq"); the other stays as a fallback.
 */
export function providers(env: Record<string, string | undefined> = process.env): Provider[] {
  const list: Provider[] = [];
  // Unfilled placeholders from .env.example ("paste-your-...-key-here") count as unset.
  const real = (v?: string) => (v && !/^paste-|your-.*-key/i.test(v.trim()) ? v.trim() : undefined);
  const geminiKey = real(env.GEMINI_API_KEY);
  const groqKey = real(env.GROQ_API_KEY);
  if (geminiKey) list.push(gemini(geminiKey, env.GEMINI_MODEL?.trim() || "gemini-2.5-flash"));
  if (groqKey) list.push(groq(groqKey, env.GROQ_MODEL?.trim() || "openai/gpt-oss-120b"));
  const first = env.AI_PROVIDER?.trim().toLowerCase();
  if (first === "groq" || first === "gemini") list.sort((a, b) => Number(b.name === first) - Number(a.name === first));
  return list;
}
