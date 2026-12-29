"use client";

// Motion primitives that turn copy into something you watch instead of read.
// Every one of them degrades to plain, static text under prefers-reduced-motion.

import {
  animate, motion, MotionConfig, useInView, useReducedMotion, useScroll, useSpring, useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Entrance state that never hides server-rendered content. Elements start
 * "shown" (so HTML is readable before and without JavaScript); after mount,
 * only those below the fold are hidden, then revealed when scrolled into view.
 */
export function useEntrance<T extends Element>(ref: React.RefObject<T | null>, margin = "-60px") {
  const reduce = useReducedMotion();
  const [state, setState] = useState<"shown" | "hidden" | "reveal">("shown");
  useEffect(() => {
    const el = ref.current;
    if (reduce || !el || el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    setState("hidden");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState("reveal");
          io.disconnect();
        }
      },
      { rootMargin: `0px 0px ${margin} 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce, ref, margin]);
  return state;
}

/** Makes every motion component below it follow the visitor's reduced-motion setting. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Thin bar across the top showing read progress. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX: x }}
      className="fixed inset-x-0 top-0 z-[55] h-0.5 origin-left bg-accent"
    />
  );
}

/** Words light up one by one as the paragraph scrolls through the viewport. `*word*` marks an accent. */
export function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={`flex flex-wrap gap-x-[0.28em] ${className}`}>
      {words.map((raw, i) => {
        const accent = /^\*.*\*[.,:]?$/.test(raw);
        const word = raw.replace(/\*/g, "");
        const start = i / words.length;
        return (
          <Word key={i} progress={scrollYProgress} range={[start, start + 1 / words.length]} accent={accent}>
            {word}
          </Word>
        );
      })}
    </p>
  );
}

function Word({ children, progress, range, accent }: { children: string; progress: MotionValue<number>; range: [number, number]; accent: boolean }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span data-scrub style={{ opacity }} className={accent ? "marker" : undefined}>
      {children}
    </motion.span>
  );
}

/** Animated number: counts from 0 to the numeric part of `value` ("99.9%", "15+", "5×"). */
export function CountUp({ value, className = "" }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const match = value.match(/^([^\d]*)([\d.]+)(.*)$/);
  // Server HTML always carries the real number (crawlers, link previews, no-JS).
  // After hydration each counter resets to zero and counts up when it scrolls into view.
  const [shown, setShown] = useState(value);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!match || reduce) return;
    setShown(`${match[1]}0${match[3]}`);
    setArmed(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!inView || !match || reduce || !armed) return;
    const target = parseFloat(match[2]);
    const decimals = match[2].includes(".") ? match[2].split(".")[1].length : 0;
    const controls = animate(0, target, {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(`${match[1]}${v.toFixed(decimals)}${match[3]}`),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, armed]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {shown}
    </span>
  );
}

/** Heading whose words rise in when scrolled into view. `*words*` get a highlighter stroke drawn across them. */
export function SplitText({ text, as: Tag = "h2", className = "" }: { text: string; as?: "h1" | "h2" | "h3" | "p"; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const state = useEntrance(ref, "-40px");
  const MotionTag = motion[Tag];
  let marked = false;
  const words = text.split(" ").map((raw) => {
    if (raw.startsWith("*")) marked = true;
    const word = { text: raw.replace(/\*/g, ""), marked };
    if (/\*[.,?!]?$/.test(raw)) marked = false;
    return word;
  });
  return (
    <MotionTag
      ref={ref}
      className={className}
      initial={false}
      animate={state === "hidden" ? "hidden" : "show"}
      transition={{ staggerChildren: state === "reveal" ? 0.06 : 0 }}
      aria-label={text.replace(/\*/g, "")}
    >
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden>
          <motion.span
            className={`inline-block whitespace-pre ${w.marked ? "marker marker-draw" : ""}`}
            data-off={state === "hidden" || undefined}
            style={w.marked ? { transitionDelay: `${0.35 + i * 0.06}s` } : undefined}
            variants={{ hidden: { y: "110%", transition: { duration: 0 } }, show: { y: "0%", transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }}
          >
            {i < words.length - 1 ? `${w.text} ` : w.text}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  );
}

/** Bar that grows to `pct` when it scrolls into view. */
export function GrowBar({ pct, className = "" }: { pct: number; className?: string }) {
  return (
    <motion.div
      className={`h-full rounded-full ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
      style={{ width: `${pct}%`, originX: 0 }}
    />
  );
}
