"use client";

// The Interview: a full-screen conversation with the AI about Sameer. It opens
// out of whatever was clicked, sets the question in large type, and lays the
// matching public record beside the answer. Cards come from the content files
// (lib/evidence.ts), never from the model.

import { ArrowUp, ArrowUpRight, Check, Copy, RotateCcw, Square, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { JD, questions } from "@/content/interview";
import { person } from "@/content/person";
import { evidenceFor, type Card } from "@/lib/evidence";
import { matchJobDescription, missingFrom } from "@/lib/match";
import { site } from "@/lib/site";

type Exchange = { q: string; a: string; jd?: boolean; failed?: boolean };
type Rect = { top: number; right: number; bottom: number; left: number };

const STORAGE = "genfolio.interview";
const MAX = 4000;
const EASE = [0.22, 1, 0.36, 1] as const;

/** Tiny, safe markdown: **bold**, [label](url), "- " bullets, bare URLs and /paths as links. No HTML injection. */
function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*|(?<=\s|^)_[^_\n]+_(?=\s|$|[.,])|https?:\/\/[^\s)]+|(?<=\s|^)\/[\w.-]+\.pdf)/g);
  return parts.map((p, i) => {
    const link = p.match(/^\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link)
      return (
        <a key={i} href={link[2]} target="_blank" rel="noreferrer" className="text-accent underline-offset-2 hover:underline">
          {link[1]}
        </a>
      );
    if (/^\*\*[^*]+\*\*$/.test(p)) return <strong key={i} className="font-semibold text-fg">{p.slice(2, -2)}</strong>;
    if (/^_[^_]+_$/.test(p)) return <em key={i} className="text-faint">{p.slice(1, -1)}</em>;
    if (/^(https?:\/\/|\/)/.test(p))
      return (
        <a key={i} href={p} target="_blank" rel="noreferrer" className="break-all text-accent underline-offset-2 hover:underline">
          {p.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
        </a>
      );
    return <Fragment key={i}>{p}</Fragment>;
  });
}

const BULLET = /^\s*(?:[-*•]|\d+\.)\s+/;

function Markdown({ text }: { text: string }) {
  // Runs of bullet lines become a list even when a sentence sits right above them.
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const chunk of text.split(/\n{2,}/)) {
    let fresh = true;
    for (const line of chunk.split("\n")) {
      if (!line.trim()) continue;
      const list = BULLET.test(line);
      const last = blocks[blocks.length - 1];
      if (last && last.list === list && (list || !fresh)) last.lines.push(line);
      else blocks.push({ list, lines: [line] });
      fresh = false;
    }
  }
  return (
    <div className="space-y-3">
      {blocks.map((b, i) =>
        b.list ? (
          <ul key={i} className="space-y-1.5">
            {b.lines.map((l, j) => (
              <li key={j} className="flex gap-3">
                <span className="mt-[0.7em] size-1 shrink-0 rounded-full bg-accent" />
                <span className="min-w-0">{renderInline(l.replace(BULLET, ""))}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p key={i} className="whitespace-pre-wrap">{renderInline(b.lines.join("\n"))}</p>
        ),
      )}
    </div>
  );
}

/** The answer as plain text, for pasting into an email or a hiring doc. */
const plain = (text: string) => text.replace(/\[([^\]\n]+)\]\((https?:[^\s)]+)\)/g, "$1 ($2)").replace(/\*\*/g, "").trim();

function Evidence({ card }: { card: Card }) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
      className="border-t-2 border-accent bg-surface p-5"
    >
      <p className="text-xs text-faint">{card.kind}</p>
      <p className="mt-1 font-display text-lg leading-snug font-bold tracking-tight">{card.title}</p>
      {card.figures && (
        <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          {card.figures.map((f) => (
            <div key={f.label} className="flex flex-col-reverse">
              <dt className="text-xs text-muted">{f.label}</dt>
              <dd className="font-display text-3xl font-extrabold tracking-tight">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="mt-2 text-sm text-pretty text-muted">{card.line}</p>
      {card.open ? (
        <p className="mt-3 flex flex-wrap gap-x-4">
          {card.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1 text-sm font-medium underline decoration-accent decoration-2 underline-offset-4 sm:min-h-8">
              {l.label} <ArrowUpRight className="size-3.5" />
            </a>
          ))}
        </p>
      ) : (
        <p className="mt-3 text-xs text-faint">From my resume. No public link to check.</p>
      )}
    </motion.li>
  );
}

/** A posting's named skills beside the work that backs them, gaps included. */
function JobMatch({ jd }: { jd: string }) {
  const { hits, gaps } = useMemo(() => ({ hits: matchJobDescription(jd, true).sort((a, b) => b.evidence.length - a.evidence.length), gaps: missingFrom(jd) }), [jd]);
  return (
    <div>
      <p className="font-display text-lg font-bold tracking-tight">
        {hits.length} named {hits.length === 1 ? "skill" : "skills"} backed by my work{gaps.length > 0 && `, ${gaps.length} not listed`}
      </p>
      <ul className="mt-4">
        {hits.map(({ skill, evidence }, i) => (
          <motion.li key={skill.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: Math.min(i, 12) * 0.05, ease: EASE }} className="grid grid-cols-[1.25rem_1fr] gap-x-3 border-t border-line py-3">
            <Check className="mt-0.5 size-4 text-ok" aria-label="Backed" />
            <div>
              <p className="text-sm font-medium">{skill.label}</p>
              <p className="text-sm text-muted">{[...new Set(evidence.map((e) => e.label))].slice(0, 2).join("; ")}</p>
            </div>
          </motion.li>
        ))}
        {gaps.map((g) => (
          <li key={g} className="grid grid-cols-[1.25rem_1fr] gap-x-3 border-t border-line py-3">
            <X className="mt-0.5 size-4 text-faint" aria-label="Not listed" />
            <p className="text-sm">
              <span className="font-medium">{g}</span> <span className="text-muted">isn&apos;t in my portfolio.</span>
            </p>
          </li>
        ))}
      </ul>
      <p className="border-t border-line pt-3 text-xs text-pretty text-faint">This checks named technologies only, against a fixed list. Seniority, location and work authorization need a question or an email.</p>
    </div>
  );
}

export function Interview() {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState<Rect | null>(null);
  const [log, setLog] = useState<Exchange[]>([]);
  const [at, setAt] = useState(0);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [jdMode, setJdMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const reduce = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);
  const current = log[at] as Exchange | undefined;

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE) || "[]");
      if (Array.isArray(saved) && saved.every((e) => typeof e?.q === "string" && typeof e?.a === "string")) {
        setLog(saved);
        setAt(Math.max(saved.length - 1, 0));
      }
    } catch {}
    // A shared link (?ask=...) opens with the question typed in. The visitor presses send.
    const shared = new URLSearchParams(window.location.search).get("ask");
    if (shared) {
      setInput(shared.slice(0, 300));
      setLog([]);
      setOpen(true);
    }
  }, []);

  useEffect(() => {
    if (busy) return;
    try {
      sessionStorage.setItem(STORAGE, JSON.stringify(log.filter((e) => e.a && !e.failed).slice(-10)));
    } catch {}
  }, [log, busy]);

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);

  const send = useCallback(
    async (text: string, jd = false) => {
      const q = text.trim().slice(0, MAX);
      if (!q || busy) return;
      const kept = log.filter((e) => e.a && !e.failed);
      const history = kept.slice(-4).flatMap((e) => [{ role: "user", content: e.q }, { role: "assistant", content: e.a }]);
      const patch = (fn: (e: Exchange) => Exchange) => setLog((l) => l.map((e, i) => (i === kept.length ? fn(e) : e)));
      setLog([...kept, { q, a: "", jd }]);
      setAt(kept.length);
      setInput("");
      setJdMode(false);
      setBusy(true);
      body.current?.scrollTo({ top: 0 });
      const control = new AbortController();
      abort.current = control;
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: q, history }),
          signal: control.signal,
        });
        if (!res.ok || !res.body) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || "The AI is unavailable right now.");
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          patch((e) => ({ ...e, a: e.a + chunk }));
        }
      } catch (e) {
        const stopped = (e as Error).name === "AbortError";
        const note = stopped ? "Stopped." : `${(e as Error).message} You can email Sameer at ${person.email}.`;
        patch((x) => ({ ...x, a: x.a ? `${x.a}\n\n_${stopped ? "Stopped here." : "The answer was cut off."}_` : note, failed: true }));
      } finally {
        setBusy(false);
        abort.current = null;
      }
    },
    [busy, log],
  );

  useEffect(() => {
    const onAsk = (e: Event) => {
      const { prompt, rect } = (e as CustomEvent<{ prompt?: string; rect?: Rect }>).detail ?? {};
      setFrom(rect ?? null);
      setOpen(true);
      setJdMode(prompt === JD);
      if (prompt && prompt !== JD) void send(prompt);
      else setTimeout(() => field.current?.focus(), 350);
    };
    window.addEventListener("assistant:ask", onAsk);
    return () => window.removeEventListener("assistant:ask", onAsk);
  }, [send]);

  const restart = () => {
    abort.current?.abort();
    setLog([]);
    setAt(0);
    setJdMode(false);
    field.current?.focus();
  };

  const copy = async () => {
    const text = log
      .filter((e) => e.a && !e.failed)
      .map((e) => {
        const cards = e.jd ? [] : evidenceFor(e.q, e.a).flatMap((c) => c.links.slice(0, 1).map((l) => `- ${c.title}: ${l.href}`));
        return [`Q: ${e.jd ? "How does Sameer match this job description?" : e.q}`, plain(e.a), ...(cards.length ? ["Evidence:", ...cards] : [])].join("\n");
      })
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(`Interview with ${person.name}'s AI\n${site.url}\n\n${text}\n\nAI-generated from his portfolio. Confirm anything important with him: ${person.email}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const closed = from && !reduce ? `inset(${from.top}px ${from.right}px ${from.bottom}px ${from.left}px round 12px)` : null;
  const cards = current && !current.jd ? evidenceFor(current.q, current.a) : [];
  const asked = new Set(log.map((e) => e.q));
  const next = questions.filter((q) => !asked.has(q)).slice(0, 3);
  const opening = !current && !jdMode;
  const icon = "inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm text-muted transition hover:bg-surface-2 hover:text-fg";

  return (
    <dialog
      ref={dialog}
      aria-label={`Interview ${person.name}'s AI`}
      onCancel={(e) => {
        e.preventDefault();
        setOpen(false);
      }}
      className="interview fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-fg"
    >
      <AnimatePresence onExitComplete={() => dialog.current?.close()}>
        {open && (
          <motion.div
            initial={closed ? { clipPath: closed } : { opacity: 0 }}
            animate={closed ? { clipPath: "inset(0px 0px 0px 0px round 0px)" } : { opacity: 1 }}
            exit={closed ? { clipPath: closed, opacity: 0 } : { opacity: 0 }}
            transition={{ duration: closed ? 0.55 : 0.2, ease: [0.65, 0, 0.2, 1] }}
            className="flex h-full flex-col bg-bg"
          >
            {closed && <motion.div aria-hidden initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.4, delay: 0.25 }} className="pointer-events-none absolute inset-0 z-10 bg-gold" />}

            <header className="flex shrink-0 items-center gap-1 border-b border-line px-3 py-2 sm:px-8">
              <p className="mr-auto pl-2 text-sm font-medium sm:pl-0">Interview my AI</p>
              {log.some((e) => e.a && !e.failed) && !busy && (
                <>
                  <button onClick={copy} className={icon}>
                    {copied ? <Check className="size-4 text-ok" /> : <Copy className="size-4" />}
                    <span aria-live="polite" className="max-sm:sr-only">{copied ? "Copied" : "Copy for your team"}</span>
                  </button>
                  <button onClick={restart} className={icon}>
                    <RotateCcw className="size-4" /> <span className="max-sm:sr-only">Start over</span>
                  </button>
                </>
              )}
              <button onClick={() => setOpen(false)} aria-label="Close the interview" className={icon}>
                <X className="size-5" />
              </button>
            </header>

            <div ref={body} className="min-h-0 flex-1 overflow-y-auto">
              <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
                {log.length > 1 && !opening && (
                  <nav aria-label="Questions so far" className="mb-6 flex flex-wrap gap-1">
                    {log.map((e, i) => (
                      <button key={i} onClick={() => { setAt(i); setJdMode(false); }} aria-current={i === at && !jdMode ? "true" : undefined} title={e.jd ? "Job description" : e.q} className={`grid size-10 place-items-center rounded-lg font-mono text-sm transition ${i === at && !jdMode ? "bg-gold text-on-gold" : "text-muted hover:bg-surface-2"}`}>
                        <span className="sr-only">Question </span>{i + 1}
                      </button>
                    ))}
                  </nav>
                )}

                {opening && (
                  <div>
                    <h2 className="max-w-3xl font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-6xl">Ask what you&apos;d ask me in the room.</h2>
                    <p className="mt-4 max-w-xl text-pretty text-muted">My AI answers from my work and puts the evidence next to each answer. If something isn&apos;t in my portfolio, it&apos;s told to say so.</p>
                    <ul className="mt-10 grid gap-x-10 md:grid-cols-2">
                      {questions.slice(0, 6).map((q) => (
                        <li key={q} className="border-t border-line">
                          <button onClick={() => send(q)} className="group flex min-h-16 w-full items-center justify-between gap-4 py-3 text-left font-display text-lg leading-snug font-semibold tracking-tight hover:text-accent">
                            {q} <ArrowUpRight className="size-4 shrink-0 text-faint group-hover:text-accent" />
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button onClick={() => { setJdMode(true); setTimeout(() => field.current?.focus(), 50); }} className="mt-8 min-h-11 rounded-lg border border-accent px-4 text-sm font-medium transition hover:bg-accent hover:text-on-accent">
                      Match a job description
                    </button>
                  </div>
                )}

                {jdMode && (
                  <div>
                    <h2 className="max-w-3xl font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-6xl">Paste the job. See the proof, and the gaps.</h2>
                    <p className="mt-4 max-w-xl text-pretty text-muted">Paste the full posting below. You&apos;ll get each named skill beside the work that backs it, and the ones I don&apos;t list.</p>
                  </div>
                )}

                {current && !jdMode && (
                  <div className="grid gap-10 lg:grid-cols-[1fr_minmax(20rem,26rem)] lg:grid-rows-[auto_1fr] lg:gap-x-16">
                    <div className="min-w-0">
                      <motion.h2 key={`${at}-${current.q}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: closed && log.length === 1 ? 0.25 : 0 }} className={`font-display leading-[1.08] font-extrabold tracking-tight text-balance ${!current.jd && current.q.length > 110 ? "text-2xl sm:text-3xl" : "text-3xl sm:text-5xl"}`}>
                        {current.jd ? "How do I match this job?" : current.q}
                      </motion.h2>
                      <div aria-live="polite" aria-busy={busy} className="mt-8 max-w-[62ch] text-base leading-relaxed text-muted">
                        {current.a ? <Markdown text={current.a} /> : <p className="animate-pulse text-faint">Checking the record…</p>}
                      </div>
                    </div>
                    <aside aria-label="Evidence" className="min-w-0 lg:row-span-2">
                      {current.jd ? (
                        <JobMatch jd={current.q} />
                      ) : (
                        <>
                          {cards.length > 0 && <p className="mb-3 text-sm text-faint">Evidence</p>}
                          <ul className="space-y-3">
                            <AnimatePresence mode="popLayout">
                              {cards.map((c) => (
                                <Evidence key={c.id} card={c} />
                              ))}
                            </AnimatePresence>
                          </ul>
                        </>
                      )}
                    </aside>
                    {!busy && next.length > 0 && (
                      <div className="max-w-[62ch] min-w-0 self-start">
                        <p className="text-sm text-faint">Ask next</p>
                        <ul className="mt-2">
                          {next.map((q) => (
                            <li key={q} className="border-t border-line">
                              <button onClick={() => send(q)} className="min-h-12 w-full py-2.5 text-left font-medium transition hover:text-accent">{q}</button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(input, jdMode || input.length > 350);
              }}
              className="shrink-0 border-t border-line bg-surface px-3 pt-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-8"
            >
              <div className="mx-auto max-w-6xl">
                <div className="flex items-end gap-2">
                  <textarea
                    ref={field}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        void send(input, jdMode || input.length > 350);
                      }
                    }}
                    rows={jdMode ? 7 : input.length > 120 ? 4 : 1}
                    maxLength={MAX}
                    placeholder={jdMode ? "Paste the job description…" : current ? "Ask a follow-up…" : "Type your own question…"}
                    aria-label={jdMode ? "Job description" : "Your question"}
                    className="min-h-12 flex-1 resize-none rounded-lg border border-line bg-bg px-4 py-3 text-base outline-none placeholder:text-faint focus:border-accent"
                  />
                  {busy ? (
                    <button type="button" onClick={() => abort.current?.abort()} aria-label="Stop" className="grid size-12 shrink-0 place-items-center rounded-lg bg-surface-2">
                      <Square className="size-4" />
                    </button>
                  ) : (
                    <button type="submit" disabled={!input.trim()} aria-label="Send" className="grid size-12 shrink-0 place-items-center rounded-lg bg-gold text-on-gold transition disabled:opacity-40">
                      <ArrowUp className="size-5" />
                    </button>
                  )}
                </div>
                <p className="mt-2 text-xs text-faint">AI-generated from my portfolio, so it can be wrong. Confirm anything important with me.</p>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
  );
}
