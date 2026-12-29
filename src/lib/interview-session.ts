// What the Interview remembers between visits: the open tab, unsent text, the job
// description and every answer. Kept in the visitor's own browser for a week.

export const STORAGE = "genfolio.interview.v2";
export const HOME = "home";
export const JOB = "job";

export type Status = "writing" | "done" | "stopped" | "failed";
export type Answer = { a: string; mode: string; status: Status; error?: string };
export type Exchange = Answer & { id: string; q: string };
export type Session = { view: string; draft: string; jd: string; note: (Answer & { forJd: string }) | null; log: Exchange[] };

/** What a question is called on screen. A rude one is never repeated in large type. */
export const titleOf = (e: Pick<Exchange, "q" | "mode">) => (e.mode === "guard:quiet" ? "Let's keep it kind" : e.mode === "guard:care" ? "Please take care" : e.q);

export const emptySession: Session = { view: HOME, draft: "", jd: "", note: null, log: [] };

const WEEK = 7 * 24 * 60 * 60 * 1000;
const STATUSES: Status[] = ["writing", "done", "stopped", "failed"];
const text = (v: unknown, max = 20_000) => (typeof v === "string" ? v.slice(0, max) : "");

/** An answer that was still being written when the page closed can't resume, so it is offered again. */
function answer(v: unknown): Answer | null {
  const x = v as Partial<Answer> | null;
  if (!x || typeof x.a !== "string" || !STATUSES.includes(x.status as Status)) return null;
  const cut = x.status === "writing";
  return { a: text(x.a), mode: text(x.mode, 40), status: cut ? "stopped" : x.status!, error: cut ? "The page closed before this finished." : text(x.error, 300) || undefined };
}

/** Reads saved state, dropping anything damaged, outdated or tampered with instead of failing. */
export function restore(raw: string | null, now = Date.now()): Session {
  try {
    const s = JSON.parse(raw ?? "null");
    if (!s || typeof s !== "object" || typeof s.at !== "number" || now - s.at > WEEK) return emptySession;
    const seen = new Set<string>([HOME, JOB]);
    const log: Exchange[] = [];
    for (const e of Array.isArray(s.log) ? s.log : []) {
      const a = answer(e);
      const id = text(e?.id, 40);
      const q = text(e?.q, 4000);
      if (!a || !id || !q || seen.has(id)) continue;
      seen.add(id);
      log.push({ id, q, ...a });
    }
    const kept = log.slice(-20);
    const n = answer(s.note);
    const view = s.view === JOB || kept.some((e) => e.id === s.view) ? s.view : HOME;
    return { view, draft: text(s.draft, 4000), jd: text(s.jd, 4000), note: n ? { ...n, forJd: text(s.note.forJd, 4000) } : null, log: kept };
  } catch {
    return emptySession;
  }
}
