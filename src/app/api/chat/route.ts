import { BUSY_NOTE, CARE, directAnswer, emptyJob, FOUL, INSULT, isInjection, leaks, localAnswer, LOST_THREAD, REFUSE_INSTRUCTIONS, refusal, SYSTEM_INSTRUCTION, type ChatTurn } from "@/lib/assistant";
import { isPrepared } from "@/content/interview";
import { answerCache } from "@/lib/cache";
import { coolDown, isCooling, providers } from "@/lib/llm";
import { checkRate, clientKey } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MESSAGE = 4000;
const MAX_HISTORY = 8;
const TIMEOUT_MS = 20_000;
/** Hold back the opening of each answer until it has been checked for a prompt leak. */
const GUARD_CHARS = 240;

const plain = (body: BodyInit, mode: string) =>
  new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "X-Assistant-Mode": mode, "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { message?: unknown; history?: unknown; kind?: unknown };
  const message = typeof body?.message === "string" ? body.message.trim().slice(0, MAX_MESSAGE) : "";
  if (!message) return Response.json({ error: "Message is required." }, { status: 400 });

  const job = body.kind === "job";
  const followUp = Array.isArray(body.history) && body.history.length > 0;

  // The page's own suggested questions are answered from the portfolio: no model call, no quota.
  if (isPrepared(message)) return plain(localAnswer(message), "prepared");

  // Declined before anything else: injection, other people, fault-finding, foul language, off-topic, salary, personal.
  const blocked = refusal(message, job, followUp);
  if (blocked) return plain(blocked, blocked === CARE ? "guard:care" : blocked === FOUL || blocked === INSULT ? "guard:quiet" : "guard");

  // Simple questions the portfolio already answers. Only what's left needs a model.
  if (job ? emptyJob(message) : message.length <= 140) {
    const direct = job ? localAnswer(message, true) : directAnswer(message, followUp);
    if (direct) return plain(direct, "direct");
  }

  const rate = checkRate(clientKey(req.headers));
  if (!rate.ok) {
    return Response.json(
      { error: "You've asked some great questions, and I need a short pause to catch up. Please try again in a minute, or write to Sameer directly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfter) } },
    );
  }

  const history: ChatTurn[] = Array.isArray(body.history)
    ? body.history
        .filter((t): t is ChatTurn => !!t && typeof t === "object" && typeof (t as ChatTurn).content === "string")
        // The browser sends the history, so a planted turn gets the same check as a new message.
        .filter((t) => !isInjection(t.content) && (t.role !== "user" || !refusal(t.content, false, true)))
        .slice(-MAX_HISTORY)
        .map((t) => ({ role: t.role === "assistant" ? "assistant" : "user", content: t.content.slice(0, 1500) }))
    : [];

  // Fresh questions (no history) are cached: the starter prompts repeat a lot and model quota is small.
  const cacheable = history.length === 0;
  if (cacheable) {
    const hit = answerCache.get(message);
    if (hit) return plain(hit.text, `cache:${hit.provider}`);
  }

  const live = providers();

  // Try each configured provider until one produces output. One that just ran out of quota is skipped.
  for (const provider of live.filter((p) => !isCooling(p.name))) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const tokens = provider.stream({ system: SYSTEM_INSTRUCTION, history, message: job ? `Match Sameer to this job description:\n\n${message}` : message, signal: controller.signal });

    // Read the opening before committing to this provider, so a failure can still fall through
    // and a leaked prompt never reaches the browser.
    let head = "";
    let finished = false;
    try {
      while (head.length < GUARD_CHARS) {
        const next = await tokens.next();
        if (next.done) {
          finished = true;
          break;
        }
        head += next.value;
      }
      if (!head.trim()) throw new Error("empty response");
    } catch (err) {
      clearTimeout(timeout);
      coolDown(provider.name, err);
      console.error(`chat: ${provider.name} (${provider.model}) failed, trying next`, err);
      continue;
    }

    if (leaks(head)) {
      clearTimeout(timeout);
      controller.abort();
      console.warn(`chat: ${provider.name} began to leak its instructions; refused`);
      return plain(REFUSE_INSTRUCTIONS, `guard:${provider.name}`);
    }

    const encoder = new TextEncoder();
    let full = head;
    const stream = new ReadableStream<Uint8Array>({
      start(ctrl) {
        ctrl.enqueue(encoder.encode(head));
        if (finished) {
          clearTimeout(timeout);
          if (cacheable) answerCache.set(message, { text: full, provider: provider.name });
          ctrl.close();
        }
      },
      async pull(ctrl) {
        try {
          const next = await tokens.next();
          if (next.done) {
            clearTimeout(timeout);
            if (cacheable) answerCache.set(message, { text: full, provider: provider.name });
            ctrl.close();
            return;
          }
          full += next.value;
          if (leaks(full)) {
            clearTimeout(timeout);
            controller.abort();
            ctrl.enqueue(encoder.encode(`\n\n${REFUSE_INSTRUCTIONS}`));
            ctrl.close();
            return;
          }
          ctrl.enqueue(encoder.encode(next.value));
        } catch (err) {
          clearTimeout(timeout);
          console.error(`chat: ${provider.name} stream interrupted`, err);
          ctrl.enqueue(encoder.encode("\n\n_I'm sorry, this answer was cut short. Please ask again and I'll finish it._"));
          ctrl.close();
        }
      },
      cancel() {
        clearTimeout(timeout);
        controller.abort();
      },
    });
    return plain(stream, `live:${provider.name}`);
  }

  // No provider configured, or all of them failed (rate limit, outage): answer from the graph.
  const fallback = localAnswer(message, job, followUp);
  const lost = fallback === LOST_THREAD;
  return plain((live.length && !lost ? BUSY_NOTE : "") + fallback, live.length ? "local:busy" : "local");
}
