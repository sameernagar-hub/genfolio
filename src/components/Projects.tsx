"use client";

import { ArrowUpRight, Plus, Trophy, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Project } from "@/content/types";
import { GitHubIcon } from "./icons";
import { Panel } from "./ui";

export type ProjectView = Project & { stackLabels: string[]; awardLabel?: string; eventLabel?: string };

const filters = ["All", "Live", "AI systems", "Platforms", "Hackathon", "Co-built", "Research"] as const;

function Card({ p, wide }: { p: ProjectView; wide: boolean }) {
  const [open, setOpen] = useState(false);
  return (
      <Panel className={`flex h-full flex-col p-6 ${wide ? "sm:p-7" : ""}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {p.live && (
              <a href={p.live} target="_blank" rel="noreferrer" aria-label={`Open ${p.name}, live`} className="tap inline-flex items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--ok)_40%,var(--line))] bg-[color-mix(in_oklab,var(--ok)_12%,transparent)] px-2.5 py-1 text-xs font-medium transition hover:border-ok">
                <span className="relative flex size-1.5">
                  <span className="absolute inset-0 animate-pulse-ring rounded-full" />
                  <span className="size-1.5 rounded-full bg-ok" />
                </span>
                Live
              </a>
            )}
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
              {p.category} · {p.year}
            </p>
          </div>
          <div className="-mt-1.5 -mr-1.5 flex shrink-0 gap-0.5">
            {p.repo && (
              <a href={p.repo} target="_blank" rel="noreferrer" aria-label={`${p.name} source code`} className="grid size-10 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-fg">
                <GitHubIcon />
              </a>
            )}
            {p.live && (
              <a href={p.live} target="_blank" rel="noreferrer" aria-label={`${p.name} live demo`} className="grid size-10 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-fg">
                <ArrowUpRight className="size-4" />
              </a>
            )}
          </div>
        </div>

        <h3 className={`mt-2 font-display font-extrabold tracking-tight ${wide ? "text-4xl sm:text-5xl" : "text-2xl"}`}>{p.name}</h3>
        <p className="mt-1 text-pretty text-muted">{p.tagline}</p>

        <p className="mt-4 text-[15px] leading-snug font-medium text-pretty">{p.mine}</p>

        {p.team && (
          <p className="mt-3 flex gap-2 text-[13px] leading-snug text-muted">
            <Users className="mt-0.5 size-3.5 shrink-0 text-faint" />
            <span>
              <span className="font-medium text-fg">Co-built:</span> {p.team}.
            </span>
          </p>
        )}

        {p.awardLabel && (
          <motion.p
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: 0.1 }}
            className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-accent px-2.5 py-1 text-xs font-medium text-accent"
          >
            <Trophy className="size-3.5" /> {p.awardLabel}
          </motion.p>
        )}

        <p className="mt-5 font-mono text-sm text-accent">↳ {p.proof}</p>

        {p.evidence && p.evidence.length > 0 && (
          <p className="mt-2 flex flex-wrap items-center gap-x-3 text-xs">
            <span className="text-faint">Evidence:</span>
            {p.evidence.map((e) => (
              <a key={e.href} href={e.href} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center text-muted underline decoration-line sm:min-h-7 underline-offset-2 transition hover:text-fg">
                {e.label}
              </a>
            ))}
          </p>
        )}

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <p className="mt-4 text-sm text-pretty">
                <span className="text-faint">The hard part: </span>
                {p.hard}
              </p>
              <p className="mt-2 text-sm text-pretty text-muted">
                <span className="text-faint">Why it exists: </span>
                {p.problem}
              </p>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                {p.built.map((b, i) => (
                  <motion.li key={b} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 * i }} className="flex gap-2">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-accent" />
                    <span className="text-pretty">{b}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap gap-1.5">
            {p.stackLabels.slice(0, wide ? 7 : 5).map((s) => (
              <span key={s} className="rounded-md border border-line bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-muted">
                {s}
              </span>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-4 text-sm whitespace-nowrap">
            <button onClick={() => setOpen(!open)} aria-expanded={open} className="inline-flex min-h-10 items-center gap-1 text-muted transition hover:text-fg">
              <Plus className={`size-3.5 transition-transform ${open ? "rotate-45" : ""}`} />
              {open ? "Less" : "How it's built"}
            </button>
            {!p.live && p.repo && (
              <a href={`${p.repo}#readme`} target="_blank" rel="noreferrer" className="group inline-flex min-h-10 items-center gap-1 font-medium">
                README
                <ArrowUpRight className="size-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}
            {p.live && (
              <a href={p.live} target="_blank" rel="noreferrer" className="group inline-flex min-h-10 items-center gap-1 font-medium">
                Try it live
                <ArrowUpRight className="size-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}
          </div>
        </div>
      </Panel>
  );
}

/** The work to see first. The rest is one click away. */
const FIRST = 5;

export function Projects({ items }: { items: ProjectView[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [all, setAll] = useState(false);
  const matching = items.filter((p) => filter === "All" || (filter === "Live" ? !!p.live : filter === "Co-built" ? !!p.team : p.category === filter));

  const shown = filter === "All" && !all ? matching.slice(0, FIRST) : matching;

  // The "Live now" link in the sidebar lands here with the Live filter on.
  useEffect(() => {
    const live = () => setFilter("Live");
    window.addEventListener("work:live", live);
    return () => window.removeEventListener("work:live", live);
  }, []);

  return (
    <div>
      <div role="tablist" aria-label="Filter projects" className="mb-6 flex flex-wrap gap-1">
        {filters.map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={`relative min-h-10 rounded-full px-3.5 py-1.5 text-sm transition ${filter === f ? "text-bg" : "text-muted hover:text-fg"}`}
          >
            {filter === f && <motion.span layoutId="project-filter" className="absolute inset-0 rounded-full bg-fg" transition={{ type: "spring", bounce: 0.2, duration: 0.45 }} />}
            <span className="relative">{f}</span>
          </button>
        ))}
      </div>

      <motion.div layout className="grid gap-4 overflow-x-clip sm:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => {
            const wide = filter === "All" && i === 0;
            return (
              <motion.article
                key={p.id}
                layout
                initial={{ opacity: 0, y: 56, x: wide ? 0 : i % 2 ? -20 : 20 }}
                whileInView={{ opacity: 1, y: 0, x: 0 }}
                viewport={{ once: true, margin: "0px 0px -60px 0px" }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className={wide ? "sm:col-span-2" : ""}
              >
                <Card p={p} wide={wide} />
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {filter === "All" && items.length > FIRST && (
        <button onClick={() => setAll(!all)} aria-expanded={all} className="group mt-4 flex min-h-14 w-full items-center justify-between rounded-xl border border-line px-6 font-display text-lg font-bold tracking-tight transition hover:border-accent hover:text-accent">
          {all ? "Show fewer" : `Show the other ${items.length - FIRST}`}
          <Plus className={`size-5 transition-transform duration-300 ${all ? "rotate-45" : "group-hover:rotate-90"}`} />
        </button>
      )}
    </div>
  );
}
