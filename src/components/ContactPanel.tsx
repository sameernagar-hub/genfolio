"use client";

// The last thing on the page: gold rises through the panel as it scrolls in.

import { ArrowUpRight, Mail } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { person } from "@/content/person";
import { AskButton } from "./AskButton";
import { ContactButton } from "./ContactDialog";
import { SplitText } from "./motion";
import { CopyButton } from "./ui";

export function ContactPanel() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.55"] });
  const inset = useTransform(scrollYProgress, [0, 1], ["inset(14% 10% 0% 10% round 12px)", "inset(0% 0% 0% 0% round 12px)"]);
  const outline = "flex min-h-11 items-center gap-2 rounded-full border border-on-gold/40 px-5 py-2.5 text-sm font-medium transition hover:bg-on-gold hover:text-gold";
  return (
    <motion.div ref={ref} data-scrub style={{ clipPath: inset }} className="rounded-xl bg-gold p-7 text-on-gold sm:p-10">
      <SplitText text="Got a hard backend or AI problem? Bring it." className="max-w-lg font-display text-4xl leading-[1.02] font-extrabold tracking-tight text-balance sm:text-6xl" />
      <p className="mt-5 max-w-md text-lg text-pretty">I&apos;m open to full-time roles and available now. Email me, or question my AI first and bring me whatever it couldn&apos;t answer.</p>
      <div className="mt-8 flex flex-wrap gap-2">
        <a
          href={`mailto:${person.email}?subject=${encodeURIComponent("Opportunity for Sameer Nagar")}`}
          className="flex min-h-11 items-center gap-2 rounded-full bg-on-gold px-5 py-2.5 text-sm font-medium text-gold transition active:scale-[0.98]"
        >
          <Mail className="size-4" /> {person.email}
        </a>
        <AskButton className={outline}>Interview my AI</AskButton>
        <ContactButton className={outline}>
          More ways to reach me <ArrowUpRight className="size-3.5" />
        </ContactButton>
      </div>
      <CopyButton value={person.email} label="copy email" className="mt-3 flex min-h-10 items-center gap-1.5 text-sm underline-offset-4 hover:underline" />
    </motion.div>
  );
}
