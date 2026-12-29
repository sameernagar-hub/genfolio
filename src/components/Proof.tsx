import { stats } from "@/content/person";
import { CountUp } from "./motion";
import { Reveal } from "./ui";

/** Six headline numbers over a moving strip of the most-used skills. */
export function Proof({ skills }: { skills: string[] }) {
  return (
    <div className="mt-10 overflow-hidden rounded-2xl border border-line bg-surface/50">
      <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.04} className="bg-surface px-4 py-5">
            <p className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              <CountUp value={s.value} />
            </p>
            <p className="mt-1 text-xs leading-snug text-muted sm:text-[13px]">{s.label}</p>
          </Reveal>
        ))}
      </div>
      <a href="#skills" className="strip block overflow-hidden border-t border-line py-3.5" aria-label={`Skills: ${skills.join(", ")}. See where each was used.`}>
        <span aria-hidden className="flex w-max animate-marquee">
          {[0, 1].map((copy) => (
            <span key={copy} className={`flex shrink-0 ${copy ? "strip-copy" : ""}`}>
              {skills.map((s) => (
                <span key={s} className="flex items-center gap-4 pr-4 font-display text-lg font-bold tracking-tight whitespace-nowrap">
                  {s} <span className="size-1.5 rounded-full bg-gold" />
                </span>
              ))}
            </span>
          ))}
        </span>
      </a>
    </div>
  );
}
