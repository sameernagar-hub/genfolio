"use client";

// The way into the Interview: one question that follows what the visitor is reading.

import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { openings } from "@/content/interview";
import { useActiveSection } from "@/lib/use-active-section";
import { askAssistant } from "./ui";

const opening = (section: string) => openings[section as keyof typeof openings] ?? openings.about;

export function AskLine({ section }: { section: string }) {
  const { line, prompt } = opening(section);
  return (
    <button
      id="ask-line"
      onClick={(e) => askAssistant(prompt, e.currentTarget)}
      className="group block w-full max-w-md rounded-xl bg-gold px-5 py-4 text-left text-on-gold transition-transform active:scale-[0.99]"
    >
      <span className="flex items-center justify-between text-sm font-medium">
        Ask my AI
        <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
      </span>
      <span className="mt-1 grid min-h-[3.6rem] items-end overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={line}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, y: -28, transition: { duration: 0.25 } }}
            transition={{ staggerChildren: 0.05 }}
            className="col-start-1 row-start-1 font-display text-2xl leading-[1.15] font-bold tracking-tight text-balance sm:text-[1.7rem]"
          >
            {line.split(" ").map((w, i) => (
              <motion.span key={i} variants={{ hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="inline-block whitespace-pre">
                {w}{" "}
              </motion.span>
            ))}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}

/** Phones and tablets: the same line, docked once the one in the intro has scrolled away. */
export function AskBar() {
  const { line, prompt } = opening(useActiveSection());
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = document.getElementById("ask-line");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => askAssistant(prompt, e.currentTarget)}
          className="fixed inset-x-0 bottom-0 z-40 flex min-h-14 items-center gap-3 bg-gold px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-left text-sm text-on-gold lg:hidden"
        >
          <span className="min-w-0 flex-1">
            Ask my AI <span className="font-semibold">{line}</span>
          </span>
          <ArrowRight className="size-5 shrink-0" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
