"use client";

import { ArrowUpRight, BadgeCheck, ShieldCheck, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { confidenceLabel, saayam } from "@/content/saayam";
import { CountUp } from "./motion";
import { askAssistant, Reveal, Spotlight } from "./ui";

const ext = { target: "_blank", rel: "noreferrer" } as const;

/** Saayam For All: the GenAI leadership record, every number linked to its receipt. */
export function Leadership() {
  const [ring, setRing] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const rings = saayam.rings;
  const n = rings.length;

  return (
    <div className="space-y-6">
      {/* Role card */}
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-6 sm:p-8">
          <div className="pointer-events-none absolute -top-32 -right-28 size-80 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--accent)_22%,transparent),transparent)]" />
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_oklab,var(--ok)_40%,var(--line))] bg-[color-mix(in_oklab,var(--ok)_12%,transparent)] px-2.5 py-1 font-mono text-[11px] text-fg">
              <ShieldCheck className="size-3.5 text-ok" /> Counted from GitHub · {saayam.asOf}
            </span>
            <span className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted">Jul 2026 – Present</span>
          </div>
          <h3 className="mt-4 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            {saayam.title}, <span className="text-gradient">{saayam.org}</span>
          </h3>
          <p className="mt-3 max-w-2xl text-pretty text-fg/90">{saayam.intro}</p>
          <p className="mt-3 max-w-2xl text-sm text-pretty text-muted">{saayam.mission}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              onClick={() => askAssistant("Verify Sameer's Saayam For All leadership claims with evidence.")}
              className="flex min-h-10 items-center gap-2 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition hover:opacity-90"
            >
              <Sparkles className="size-4" /> Ask my AI to verify this
            </button>
            <a href={saayam.repo} {...ext} className="flex min-h-10 items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm font-medium transition hover:bg-surface-2">
              The GitHub record <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </div>
      </Reveal>

      {/* Numbers, each a link to its receipt */}
      <div className="overflow-hidden rounded-2xl border border-line">
        <ul className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3">
          {saayam.stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.04} className="bg-surface">
              <li>
                <a href={s.href} {...ext} className="group block h-full px-4 py-5 transition hover:bg-surface-2">
                  <p className="flex items-start justify-between gap-2 font-mono text-2xl font-semibold tracking-tight">
                    <CountUp value={s.value} />
                    <ArrowUpRight className="size-3.5 text-faint opacity-0 transition group-hover:opacity-100" />
                  </p>
                  <p className="mt-1 text-xs leading-snug text-muted sm:text-[13px]">{s.label}</p>
                </a>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>

      {/* Radius of impact */}
      <Reveal>
        <div className="@container rounded-3xl border border-line bg-surface p-5 sm:p-7">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Radius of impact</p>
          <p className="mt-2 text-sm text-muted">From me to the people the platform serves. Hover or tap a ring.</p>
          <div className="mt-5 grid items-center gap-6 @xl:grid-cols-[minmax(0,220px)_1fr]">
            <svg viewBox="0 0 240 240" className="mx-auto w-full max-w-[220px]" role="img" aria-label="Concentric rings from Sameer out to the people the platform serves">
              {[...rings].reverse().map((r, ri) => {
                const i = n - 1 - ri;
                const radius = 22 + i * 23;
                const active = ring === r.id;
                return (
                  <motion.circle
                    key={r.id}
                    cx="120"
                    cy="120"
                    r={radius}
                    initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.08 * i, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      transformOrigin: "120px 120px",
                      cursor: "pointer",
                      fill: i === 0 ? "var(--accent)" : `color-mix(in oklab, var(--accent) ${active ? 42 : 34 - i * 6}%, var(--surface))`,
                      stroke: active ? "var(--accent)" : "color-mix(in oklab, var(--accent) 35%, var(--line))",
                      strokeWidth: active ? 2 : 1,
                    }}
                    onPointerEnter={() => setRing(r.id)}
                    onPointerLeave={() => setRing(null)}
                    onClick={() => setRing(active ? null : r.id)}
                  />
                );
              })}
              <text x="120" y="124" textAnchor="middle" className="fill-white font-mono text-[10px] font-semibold" style={{ pointerEvents: "none" }}>
                SN
              </text>
            </svg>
            <ol className="space-y-1.5">
              {rings.map((r, i) => {
                const active = ring === r.id;
                return (
                  <li key={r.id}>
                    <button
                      onPointerEnter={() => setRing(r.id)}
                      onPointerLeave={() => setRing(null)}
                      onFocus={() => setRing(r.id)}
                      onBlur={() => setRing(null)}
                      className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                        active ? "border-accent bg-surface-2" : "border-transparent hover:bg-surface-2"
                      }`}
                    >
                      <span
                        className="mt-1 size-3 shrink-0 rounded-full border border-line"
                        style={{ background: i === 0 ? "var(--accent)" : `color-mix(in oklab, var(--accent) ${48 - i * 8}%, var(--surface))` }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-2">
                          <span className="text-sm font-medium">{r.id === "self" ? "Me" : r.label}</span>
                          {r.size && <span className="font-mono text-[11px] text-accent">{r.size}</span>}
                        </span>
                        <span className="mt-0.5 block text-xs text-pretty text-muted">{r.detail}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </Reveal>

      {/* Case studies: problem -> what he did -> outcome -> receipts */}
      <div className="grid gap-3 sm:grid-cols-2">
        {saayam.cases.map((c, i) => (
          <Reveal key={c.id} delay={i * 0.05}>
            <Spotlight className="flex h-full flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] px-2.5 py-0.5 font-mono text-[11px] text-accent">{c.tag}</span>
                <span title={confidenceLabel[c.confidence]} className="flex items-center gap-1 font-mono text-[11px] text-faint">
                  <BadgeCheck className="size-3.5 text-ok" /> verified
                </span>
              </div>
              <h4 className="mt-3 font-semibold tracking-tight text-balance">{c.title}</h4>
              <dl className="mt-3 space-y-2 text-sm">
                {(
                  [
                    ["Problem", c.problem],
                    ["What I did", c.did],
                    ["Outcome", c.outcome],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-faint">{k}</dt>
                    <dd className="text-pretty text-muted">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                {c.receipts.map((r) => (
                  <a key={r.href} href={r.href} {...ext} className="inline-flex min-h-10 items-center rounded-md border border-line bg-surface-2 px-2.5 py-0.5 font-mono sm:min-h-7 text-[11px] text-muted transition hover:border-accent hover:text-fg">
                    ↗ {r.label}
                  </a>
                ))}
              </div>
            </Spotlight>
          </Reveal>
        ))}
      </div>

      {/* Programs I scoped, and what volunteers shipped under them */}
      <Reveal>
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="border-b border-line px-5 py-4">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Programs I scoped</p>
            <p className="mt-1 text-sm text-muted">Each one started as a work item I wrote. Volunteers built it; I reviewed it.</p>
          </div>
          <ul className="divide-y divide-line">
            {saayam.programs.map((p) => (
              <li key={p.id} className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {p.name}{" "}
                    <a href={p.issue.href} {...ext} className="inline-flex min-h-10 items-center font-mono text-xs text-accent hover:underline sm:min-h-7">
                      {p.issue.label}
                    </a>
                  </p>
                  <p className="font-mono text-[11px] text-faint">{p.status}</p>
                </div>
                {p.shipped.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 sm:max-w-[55%] sm:justify-end">
                    {p.shipped.map((s) => (
                      <a key={s.href} href={s.href} {...ext} className="inline-flex min-h-10 items-center rounded-md bg-surface-2 px-2.5 py-0.5 font-mono sm:min-h-7 text-[11px] text-muted transition hover:text-fg">
                        {s.label}
                      </a>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </div>
  );
}
