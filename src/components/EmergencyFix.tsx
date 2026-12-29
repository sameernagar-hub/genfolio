"use client";

// The bug that started it, played by the visitor's own scroll: the Fire row in
// Emergency Contacts showed India the US number. Values are from issue #146 and
// the test added in PR #175 ("IN", "fire", "101").

import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

export function EmergencyFix() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.8", "start 0.2"] });
  const strike = useTransform(p, [0.1, 0.4], [0, 1]);
  const wrong = useTransform(p, [0.3, 0.55], [1, 0.35]);
  const arrow = useTransform(p, [0.4, 0.6], [-24, 0]);
  const shown = useTransform(p, [0.4, 0.6], [0, 1]);
  const rise = useTransform(p, [0.5, 0.8], ["105%", "0%"]);
  const fill = useTransform(p, [0.75, 1], ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"]);

  return (
    <figure ref={ref} className="@container overflow-hidden rounded-xl border border-line bg-surface">
      <figcaption className="flex items-center gap-2 border-b border-line px-5 py-4 text-sm text-muted sm:px-7">
        <Phone className="size-4" aria-hidden /> Emergency Contacts, India: fire and rescue
      </figcaption>
      <div className="px-5 py-8 sm:px-7 sm:py-10">
        <p className="sr-only">Before the fix the app showed 911. After the fix it shows 101.</p>
        <div aria-hidden className="grid grid-cols-[1fr_auto_1fr] items-end gap-x-3 font-display font-extrabold tracking-[-0.05em] tabular-nums sm:gap-x-6">
          <div>
            <p className="font-sans text-sm font-medium tracking-normal text-muted">It said</p>
            <p className="relative w-fit text-[min(18.5cqw,8.5rem)] leading-[0.95]">
              <motion.span data-scrub style={{ opacity: wrong }}>911</motion.span>
              <motion.span data-scrub style={{ scaleX: strike }} className="absolute inset-x-[-4%] top-1/2 h-[0.07em] origin-left bg-accent" />
            </p>
          </div>
          <motion.span data-scrub style={{ x: arrow, opacity: shown }} className="self-center text-faint">
            <ArrowRight className="size-7 sm:size-10" />
          </motion.span>
          <div>
            <p className="font-sans text-sm font-medium tracking-normal text-muted">Now it says</p>
            <div className="overflow-hidden">
              <motion.p data-scrub style={{ y: rise }} className="text-[min(18.5cqw,8.5rem)] leading-[0.95] text-accent">
                101
              </motion.p>
            </div>
          </div>
        </div>
      </div>
      <a href="https://github.com/saayam-for-all/ai/pull/175" target="_blank" rel="noreferrer" className="group relative block border-t border-line text-sm font-medium">
        <Row />
        <motion.span aria-hidden data-scrub style={{ clipPath: fill }} className="absolute inset-0 bg-gold text-on-gold">
          <Row />
        </motion.span>
      </a>
    </figure>
  );
}

const Row = () => (
  <span className="flex h-full items-center justify-between gap-4 px-5 py-4 sm:px-7">
    Reported as a P0 safety bug. I fixed it in pull request #175.
    <ArrowUpRight className="size-4 shrink-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
  </span>
);
