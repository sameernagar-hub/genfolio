"use client";

// The Interview: a full-screen conversation with the AI about Sameer. Opening it
// never sends anything. Each question asked gets its own tab, the job match keeps
// its own, and all of it survives closing, reloading and switching between tabs.
// Evidence cards come from the content files (lib/evidence.ts), never from the model.

import { ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, RotateCcw, Square, Trash2, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Fragment, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { JD, questions } from "@/content/interview";
import { person } from "@/content/person";
import { evidenceFor, type Card } from "@/lib/evidence";
import { emptySession, HOME, JOB, restore, STORAGE, titleOf, type Answer, type Session } from "@/lib/interview-session";
import { matchJobDescription, missingFrom } from "@/lib/match";
import { site } from "@/lib/site";

type Rect = { top: number; right: number; bottom: number; left: number };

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

/** Each block of an answer slides in as it arrives; a whole prepared answer plays in sequence. */
const rise = (i: number) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay: Math.min(i, 8) * 0.07, ease: EASE } });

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
          <motion.ul key={i} {...rise(i)} className="space-y-1.5">
            {b.lines.map((l, j) => (
              <li key={j} className="flex gap-3">
                <span className="mt-[0.7em] size-1 shrink-0 rounded-full bg-accent" />
                <span className="min-w-0">{renderInline(l.replace(BULLET, ""))}</span>
              </li>
            ))}
          </motion.ul>
        ) : (
          <motion.p key={i} {...rise(i)} className={/^\*\*Why it counts/.test(b.lines[0]) ? "border-t border-line pt-4 text-fg" : "whitespace-pre-wrap"}>{renderInline(b.lines.join("\n"))}</motion.p>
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

/** Says plainly where an answer came from. */
function Origin({ mode }: { mode: string }) {
  if (/^guard/.test(mode)) return null;
  const live = /^(live|cache)/.test(mode);
  return <p className="mb-4 text-sm text-faint">{live ? "Live AI, reading only my portfolio" : mode === "stopped" ? "" : "Straight from my portfolio"}</p>;
}

/** A posting's named skills beside the work that backs them, gaps included. Runs in the browser as the visitor pastes. */
function JobMatch({ jd }: { jd: string }) {
  const { hits, gaps } = useMemo(() => ({ hits: matchJobDescription(jd, true).sort((a, b) => b.evidence.length - a.evidence.length), gaps: missingFrom(jd) }), [jd]);
  if (hits.length + gaps.length === 0) return <p className="text-muted">{jd.trim() ? "No named technologies found in that yet. Paste the requirements section." : "Your matches will appear here as you paste."}</p>;
  return (
    <div>
      <p className="font-display text-2xl font-bold tracking-tight">
        {hits.length} {hits.length === 1 ? "skill" : "skills"} backed by my work{gaps.length > 0 && <span className="text-muted">, {gaps.length} not listed</span>}
      </p>
      <ul className="mt-4">
        <AnimatePresence initial={false}>
          {hits.map(({ skill, evidence }, i) => (
            <motion.li key={skill.id} layout="position" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, delay: Math.min(i, 10) * 0.04, ease: EASE }} className="grid grid-cols-[1.25rem_1fr] gap-x-3 border-t border-line py-3">
              <Check className="mt-0.5 size-4 text-ok" aria-label="Backed" />
              <div>
                <p className="text-sm font-medium">{skill.label}</p>
                <p className="text-sm text-muted">{[...new Set(evidence.map((e) => e.label))].slice(0, 2).join("; ")}</p>
              </div>
            </motion.li>
          ))}
          {gaps.map((g) => (
            <motion.li key={g} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-[1.25rem_1fr] gap-x-3 border-t border-line py-3">
              <X className="mt-0.5 size-4 text-faint" aria-label="Not listed" />
              <p className="text-sm">
                <span className="font-medium">{g}</span> <span className="text-muted">isn&apos;t in my portfolio.</span>
              </p>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <p className="border-t border-line pt-3 text-xs text-pretty text-faint">This checks named technologies against a fixed list. Seniority, location and work authorization need a question or an email.</p>
    </div>
  );
}

export function Interview() {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState<Rect | null>(null);
  const [session, setSession] = useState<Session>(emptySession);
  const [loaded, setLoaded] = useState(false);
  /** The question of the section the visitor came from; offered first, never sent for them. */
  const [lead, setLead] = useState(questions[0]);
  /** Which answer is being written right now: a question id, or JOB for the write-up. */
  const [writing, setWriting] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const reduce = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const jobField = useRef<HTMLTextAreaElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLElement>(null);
  const abort = useRef<AbortController | null>(null);
  const latest = useRef(session);
  latest.current = session;

  const patch = useCallback((p: Partial<Session>) => setSession((s) => ({ ...s, ...p })), []);
  const { view, draft, jd, note, log } = session;
  const current = log.find((e) => e.id === view);
  const deferredJd = useDeferredValue(jd);
  const busy = writing !== null;

  // ---- Saved state ----
  useEffect(() => {
    let saved = emptySession;
    try {
      saved = restore(localStorage.getItem(STORAGE));
    } catch {}
    // A shared link (?ask=...) opens with the question typed in. The visitor presses send.
    const shared = new URLSearchParams(window.location.search).get("ask");
    setSession(shared ? { ...saved, view: HOME, draft: shared.slice(0, 300) } : saved);
    setLoaded(true);
    if (shared) setOpen(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const save = () => {
      try {
        localStorage.setItem(STORAGE, JSON.stringify({ ...latest.current, at: Date.now() }));
      } catch {}
    };
    const timer = setTimeout(save, 250);
    window.addEventListener("pagehide", save);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", save);
    };
  }, [session, loaded]);

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);

  // Each tab starts at its top, and the active tab stays in sight.
  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
    const row = tabs.current;
    const tab = row?.querySelector<HTMLElement>("[aria-current]");
    if (row && tab) row.scrollTo({ left: tab.offsetLeft - row.clientWidth / 2 + tab.clientWidth / 2, behavior: reduce ? "auto" : "smooth" });
  }, [view, open, reduce, log.length]);

  // ---- Asking ----
  /** Streams one answer. `write` receives every change to it. */
  const stream = useCallback(async (key: string, message: string, history: { role: string; content: string }[], write: (a: Partial<Answer> | ((a: string) => string)) => void) => {
    if (abort.current) return;
    const control = new AbortController();
    abort.current = control;
    setWriting(key);
    write({ a: "", status: "writing", mode: "" });
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history, kind: key === JOB ? "job" : "question" }),
        signal: control.signal,
      });
      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "I'm sorry, I couldn't reach the AI just now.");
      }
      write({ mode: res.headers.get("X-Assistant-Mode") ?? "" });
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        write((a) => a + chunk);
      }
      write({ status: "done" });
    } catch (e) {
      const stopped = (e as Error).name === "AbortError";
      write({ status: stopped ? "stopped" : "failed", error: stopped ? "You stopped this answer." : e instanceof TypeError ? "The connection dropped." : (e as Error).message });
    } finally {
      abort.current = null;
      setWriting(null);
    }
  }, []);

  /** Asks a question in a new tab, or again in the same tab when `id` is given. */
  const ask = useCallback(
    (text: string, id?: string) => {
      const q = text.trim().slice(0, MAX);
      if (!q || abort.current) return;
      const s = latest.current;
      const same = !id && s.log.find((e) => e.q.toLowerCase() === q.toLowerCase() && e.status === "done");
      if (same) return patch({ view: same.id, draft: s.draft.trim() === q ? "" : s.draft }); // already answered: show it, don't spend another request
      const key = id ?? `q${Date.now().toString(36)}`;
      const before = id ? s.log.slice(0, s.log.findIndex((e) => e.id === id)) : s.log;
      const history = before.filter((e) => e.status === "done" && !/^guard/.test(e.mode)).slice(-4).flatMap((e) => [{ role: "user", content: e.q }, { role: "assistant", content: e.a }]);
      setSession((p) => ({
        ...p,
        view: key,
        draft: p.draft.trim() === q ? "" : p.draft,
        log: id ? p.log : [...p.log, { id: key, q, a: "", mode: "", status: "writing" as const }].slice(-20),
      }));
      void stream(key, q, history, (w) => setSession((p) => ({ ...p, log: p.log.map((e) => (e.id !== key ? e : typeof w === "function" ? { ...e, a: w(e.a) } : { ...e, ...w })) })));
    },
    [patch, stream],
  );

  const writeUp = () => {
    const text = jd.trim();
    if (!text) return;
    void stream(JOB, text, [], (w) =>
      setSession((p) => {
        const n = p.note ?? { forJd: text, a: "", mode: "", status: "writing" as const };
        return { ...p, note: typeof w === "function" ? { ...n, a: w(n.a) } : { ...n, ...w, forJd: text } };
      }),
    );
  };

  useEffect(() => {
    const onAsk = (e: Event) => {
      const { prompt, rect } = (e as CustomEvent<{ prompt?: string; rect?: Rect }>).detail ?? {};
      setFrom(rect ?? null);
      setOpen(true);
      if (prompt === JD) patch({ view: JOB });
      else if (prompt) {
        setLead(prompt);
        patch({ view: HOME });
      }
      // On a phone, focusing would throw the keyboard over the page.
      if (window.matchMedia("(pointer: fine)").matches) setTimeout(() => (prompt === JD ? jobField : field).current?.focus({ preventScroll: true }), 600);
    };
    window.addEventListener("assistant:ask", onAsk);
    return () => window.removeEventListener("assistant:ask", onAsk);
  }, [patch]);

  const clear = () => {
    if (!confirming) {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 3500);
      return;
    }
    abort.current?.abort();
    setConfirming(false);
    setSession(emptySession);
  };

  /** Declined questions stay out of what gets copied or sent on. */
  const done = log.filter((e) => e.status === "done" && !/^guard/.test(e.mode));
  const copy = async () => {
    const parts = done.map((e) => {
      const cards = evidenceFor(e.q, e.a).flatMap((c) => c.links.slice(0, 1).map((l) => `- ${c.title}: ${l.href}`));
      return [`Q: ${e.q}`, plain(e.a), ...(cards.length ? ["Evidence:", ...cards] : [])].join("\n");
    });
    const hits = matchJobDescription(jd, true);
    if (hits.length) {
      const gaps = missingFrom(jd);
      parts.push(["Job match", ...hits.map((h) => `- ${h.skill.label}: ${[...new Set(h.evidence.map((e) => e.label))].slice(0, 2).join("; ")}`), ...(gaps.length ? [`Not listed: ${gaps.join(", ")}`] : []), ...(note?.status === "done" ? ["", plain(note.a)] : [])].join("\n"));
    }
    try {
      await navigator.clipboard.writeText(`Interview with ${person.name}'s AI\n${site.url}\n\n${parts.join("\n\n")}\n\nAnswers come from his portfolio, some written by AI. Confirm anything important with him: ${person.email}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const closed = from && !reduce ? `inset(${from.top}px ${from.right}px ${from.bottom}px ${from.left}px round 12px)` : null;
  const cards = current && !/^guard/.test(current.mode) ? evidenceFor(current.q, current.a) : [];
  const asked = new Set(log.map((e) => e.q));
  const next = questions.filter((q) => !asked.has(q)).slice(0, 3);
  const others = questions.filter((q) => q !== lead);
  const icon = "inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm text-muted transition hover:bg-surface-2 hover:text-fg";
  const gold = "inline-flex min-h-12 items-center gap-2 rounded-lg bg-gold px-5 font-medium text-on-gold transition active:scale-[0.98] disabled:opacity-40";
  const tab = (id: string, label: string, title?: string) => (
    <button key={id} onClick={() => patch({ view: id })} aria-current={view === id ? "page" : undefined} title={title} className={`relative min-h-10 max-w-48 shrink-0 truncate px-3 text-sm transition ${view === id ? "font-medium text-fg" : "text-muted hover:text-fg"}`}>
      {label}
      {view === id && <motion.span layoutId="interview-tab" className="absolute inset-x-3 bottom-0 h-0.5 bg-gold" transition={{ duration: 0.35, ease: EASE }} />}
    </button>
  );
  const trouble = (x: Answer, again: () => void) =>
    (x.status === "failed" || x.status === "stopped") && (
      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4 text-sm">
        <span className="text-muted">{x.error || "This answer didn't finish."}</span>
        <button onClick={again} disabled={busy} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 font-medium text-fg transition hover:border-accent disabled:opacity-40">
          <RotateCcw className="size-4" /> Ask again
        </button>
      </div>
    );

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
            transition={{ duration: closed ? 0.6 : 0.2, ease: [0.65, 0, 0.2, 1] }}
            className="flex h-full flex-col bg-bg"
          >
            {closed && <motion.div aria-hidden initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.45, delay: 0.3 }} className="pointer-events-none absolute inset-0 z-10 bg-gold" />}

            <header className="shrink-0 border-b border-line px-3 pt-2 sm:px-8">
              <div className="flex items-center gap-1">
                <p className="mr-auto pl-2 font-display text-base font-bold sm:pl-0">Interview my AI</p>
                {(log.length > 0 || jd.trim()) && !busy && (
                  <>
                    <button onClick={copy} hidden={done.length === 0 && !jd.trim()} className={icon}>
                      {copied ? <Check className="size-4 text-ok" /> : <Copy className="size-4" />}
                      <span aria-live="polite" className="max-sm:sr-only">{copied ? "Copied" : "Copy for your team"}</span>
                    </button>
                    <button onClick={clear} className={icon}>
                      <Trash2 className="size-4" /> <span className={confirming ? "font-medium text-fg" : "max-sm:sr-only"}>{confirming ? "Clear it all?" : "Clear"}</span>
                    </button>
                  </>
                )}
                <button onClick={() => setOpen(false)} aria-label="Close the interview" className={icon}>
                  <X className="size-5" />
                </button>
              </div>
              <nav ref={tabs} aria-label="Interview tabs" className="relative -mb-px flex overflow-x-auto [scrollbar-width:none]">
                {tab(HOME, "Questions")}
                {tab(JOB, "Match a job")}
                {log.map((e, i) => tab(e.id, `${i + 1}. ${titleOf(e)}`, titleOf(e)))}
              </nav>
            </header>

            <div ref={body} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
              <motion.div key={view} initial={{ opacity: 0, x: 32 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: EASE }} className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
                {view === HOME && (
                  <div>
                    <p className="text-muted">Start with this one, or ask your own below.</p>
                    <h2 className="mt-3 max-w-4xl font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-6xl">{lead}</h2>
                    <button onClick={() => ask(lead)} disabled={busy} className={`${gold} mt-7`}>
                      Get the answer <ArrowRight className="size-5" />
                    </button>
                    <ul className="mt-12 grid gap-x-10 md:grid-cols-2">
                      {others.map((q, i) => (
                        <motion.li key={q} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.15 + i * 0.05, ease: EASE }} className="border-t border-line">
                          <button onClick={() => ask(q)} disabled={busy} className="group flex min-h-16 w-full items-center justify-between gap-4 py-3 text-left font-display text-lg leading-snug font-semibold tracking-tight transition hover:pl-2 hover:text-accent">
                            {q} <ArrowRight className="size-4 shrink-0 text-faint transition group-hover:translate-x-1 group-hover:text-accent" />
                          </button>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                )}

                {view === JOB && (
                  <div className="grid gap-10 lg:grid-cols-[1fr_minmax(20rem,28rem)] lg:gap-x-16">
                    <div className="min-w-0">
                      <h2 className="font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl">Paste the job. I&apos;ll show the proof, and the gaps.</h2>
                      <textarea
                        ref={jobField}
                        value={jd}
                        onChange={(e) => patch({ jd: e.target.value })}
                        maxLength={MAX}
                        rows={10}
                        placeholder="Paste the job description. Matches appear as you go."
                        aria-label="Job description"
                        className="mt-6 w-full resize-y rounded-lg border border-line bg-surface px-4 py-3 text-base outline-none placeholder:text-faint focus:border-accent"
                      />
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                        {writing === JOB ? (
                          <button onClick={() => abort.current?.abort()} className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-surface-2 px-5 font-medium">
                            <Square className="size-4" /> Stop
                          </button>
                        ) : (
                          <button onClick={writeUp} disabled={jd.trim().length < 40 || busy || (note?.status === "done" && note.forJd === jd.trim())} className={gold}>
                            Have my AI make the case
                          </button>
                        )}
                        {jd.length >= MAX && <p className="text-sm text-muted">Only the first {MAX.toLocaleString("en-US")} characters fit.</p>}
                        {jd && writing !== JOB && (
                          <button onClick={() => patch({ jd: "", note: null })} className="min-h-10 text-sm text-muted underline-offset-4 hover:text-fg hover:underline">Clear this job</button>
                        )}
                      </div>
                      {note && (
                        <div aria-busy={writing === JOB} className="mt-8 max-w-[62ch] border-t border-line pt-6 leading-relaxed text-muted">
                          {note.forJd !== jd.trim() && writing !== JOB && <p className="mb-4 text-sm text-fg">You changed the job since this was written.</p>}
                          <Origin mode={note.mode} />
                          {note.a ? <Markdown text={note.a} /> : note.status === "writing" && <p className="animate-pulse text-faint">Reading the job…</p>}
                          {trouble(note, writeUp)}
                        </div>
                      )}
                    </div>
                    <aside aria-label="Job match" className="min-w-0">
                      <JobMatch jd={deferredJd} />
                    </aside>
                  </div>
                )}

                {current && (
                  <div className="grid gap-10 lg:grid-cols-[1fr_minmax(20rem,26rem)] lg:grid-rows-[auto_1fr] lg:gap-x-16">
                    <div className="min-w-0">
                      <h2 className={`font-display leading-[1.08] font-extrabold tracking-tight text-balance break-words ${current.q.length > 110 ? "text-2xl sm:text-3xl" : "text-3xl sm:text-5xl"}`}>{titleOf(current)}</h2>
                      <div aria-live="polite" aria-busy={writing === current.id} className="mt-7 max-w-[62ch] text-base leading-relaxed text-muted">
                        {current.a && <Origin mode={current.mode} />}
                        {current.a ? <Markdown text={current.a} /> : current.status === "writing" && <p className="animate-pulse text-faint">Checking my work…</p>}
                        {trouble(current, () => ask(current.q, current.id))}
                      </div>
                    </div>
                    <aside aria-label="Evidence" className="min-w-0 lg:row-span-2">
                      {cards.length > 0 && <p className="mb-3 text-sm text-faint">The work behind it</p>}
                      <ul className="space-y-3">
                        <AnimatePresence mode="popLayout">
                          {cards.map((c) => (
                            <Evidence key={c.id} card={c} />
                          ))}
                        </AnimatePresence>
                      </ul>
                    </aside>
                    {!busy && next.length > 0 && (
                      <div className="max-w-[62ch] min-w-0 self-start">
                        <p className="text-sm text-faint">Ask next</p>
                        <ul className="mt-2">
                          {next.map((q) => (
                            <li key={q} className="border-t border-line">
                              <button onClick={() => ask(q)} className="min-h-12 w-full py-2.5 text-left font-medium transition hover:pl-2 hover:text-accent">{q}</button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </div>

            {view !== JOB && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  ask(draft);
                }}
                className="shrink-0 border-t border-line bg-surface px-3 pt-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-8"
              >
                <div className="mx-auto max-w-6xl">
                  <div className="flex items-end gap-2">
                    <textarea
                      ref={field}
                      value={draft}
                      onChange={(e) => patch({ draft: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                          e.preventDefault();
                          ask(draft);
                        }
                      }}
                      rows={draft.length > 120 ? 4 : 1}
                      maxLength={MAX}
                      placeholder={current ? "Ask a follow-up…" : "Type your own question…"}
                      aria-label="Your question"
                      className="min-h-12 flex-1 resize-none rounded-lg border border-line bg-bg px-4 py-3 text-base outline-none placeholder:text-faint focus:border-accent"
                    />
                    {busy ? (
                      <button type="button" onClick={() => abort.current?.abort()} aria-label="Stop" className="grid size-12 shrink-0 place-items-center rounded-lg bg-surface-2">
                        <Square className="size-4" />
                      </button>
                    ) : (
                      <button type="submit" disabled={!draft.trim()} aria-label="Send" className="grid size-12 shrink-0 place-items-center rounded-lg bg-gold text-on-gold transition disabled:opacity-40">
                        <ArrowUp className="size-5" />
                      </button>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-faint">Live answers are written by AI and can be wrong. Confirm anything important with me.</p>
                </div>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
  );
}
