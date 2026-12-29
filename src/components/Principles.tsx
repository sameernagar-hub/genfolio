"use client";

import { ArrowUpRight } from "lucide-react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

export type PrincipleView = { id: string; title: string; line: string; proof: { label: string; note: string; href?: string }[] };

/** Cards that pin and stack as you scroll, each with the work that backs it. */
export function Principles({ items }: { items: PrincipleView[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.2", "end 0.7"] });
  return (
    <ol ref={ref} className="space-y-5">
      {items.map((p, i) => (
        <Card key={p.id} p={p} i={i} n={items.length} progress={scrollYProgress} />
      ))}
    </ol>
  );
}

function Card({ p, i, n, progress }: { p: PrincipleView; i: number; n: number; progress: MotionValue<number> }) {
  const scale = useTransform(progress, [i / n, 1], [1, 1 - (n - 1 - i) * 0.018]);
  return (
    <li className="sticky" style={{ top: `calc(5rem + ${i * 0.75}rem)` }}>
      <motion.div data-scrub style={{ scale }} className="min-h-72 origin-top rounded-xl border border-line bg-surface p-6 sm:min-h-60 shadow-[0_-12px_24px_-16px_rgb(0_0_0/0.45)] sm:p-8">
        <h3 className="font-display text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">{p.title}</h3>
        <p className="mt-3 max-w-prose text-pretty text-muted">{p.line}</p>
        <ul className="mt-5 space-y-1">
          {p.proof.map((pr) => (
            <li key={pr.label + pr.note} className="text-sm">
              {pr.href ? (
                <a href={pr.href} target="_blank" rel="noreferrer" className="group inline-flex min-h-10 items-center gap-1.5 text-muted transition hover:text-fg">
                  <span className="font-medium text-fg underline decoration-accent decoration-2 underline-offset-4">{pr.label}</span>
                  {pr.note} <ArrowUpRight className="size-3.5 shrink-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ) : (
                <span className="inline-flex min-h-10 items-center gap-1.5 text-muted">
                  <span className="font-medium text-fg">{pr.label}</span>
                  {pr.note}
                </span>
              )}
            </li>
          ))}
        </ul>
      </motion.div>
    </li>
  );
}
