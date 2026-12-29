"use client";

import { Check, Copy, Moon, Sun } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SplitText, useEntrance } from "./motion";

/** Opens the Interview (and optionally asks a question). `from` is the element it grows out of. */
export function askAssistant(prompt?: string, from?: Element | null) {
  const r = from?.getBoundingClientRect();
  const rect = r && { top: r.top, right: window.innerWidth - r.right, bottom: window.innerHeight - r.bottom, left: r.left };
  window.dispatchEvent(new CustomEvent("assistant:ask", { detail: { prompt, rect } }));
}

/** Brings content in as it scrolls into view, from below or from one side. */
export function Reveal({ children, delay = 0, from = "below", className }: { children: ReactNode; delay?: number; from?: "below" | "left" | "right"; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useEntrance(ref);
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={false}
      animate={state === "hidden" ? { opacity: 0, y: from === "below" ? 40 : 0, x: from === "left" ? -48 : from === "right" ? 48 : 0 } : { opacity: 1, y: 0, x: 0 }}
      transition={state === "reveal" ? { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] } : { duration: 0 }}
    >
      {children}
    </motion.div>
  );
}

/** Marks the page hydrated; until then CSS keeps server-rendered content visible. */
export function Hydrated() {
  useEffect(() => document.documentElement.classList.add("hydrated"), []);
  return null;
}

/** Bordered card that lifts its border on hover. */
export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-line bg-surface transition-colors hover:border-faint ${className}`}>{children}</div>;
}

export function ThemeToggle() {
  const [dark, setDark] = useState(true);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const flip = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  };
  return (
    <button
      onClick={flip}
      aria-label={`Switch to ${dark ? "light" : "dark"} theme`}
      className="grid size-10 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-fg"
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}

export function CopyButton({ value, label, className = "" }: { value: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        } catch {}
      }}
      className={className}
      aria-label={`Copy ${label ?? value}`}
    >
      {done ? <Check className="size-4" /> : <Copy className="size-4" />}
      <span aria-live="polite">{done ? "Copied" : (label ?? value)}</span>
    </button>
  );
}

export function SectionHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: ReactNode }) {
  return (
    <Reveal className="mb-10 max-w-2xl">
      <p className="text-sm font-medium text-accent">{eyebrow}</p>
      <SplitText text={title} className="mt-3 font-display text-3xl font-bold tracking-tight text-balance sm:text-5xl sm:leading-[1.05]" />
      {intro && <p className="mt-4 text-lg text-pretty text-muted">{intro}</p>}
    </Reveal>
  );
}
