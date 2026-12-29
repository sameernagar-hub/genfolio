import { stats } from "@/content/person";
import { CountUp } from "./motion";
import { Reveal } from "./ui";

/** Six headline numbers. */
export function Proof() {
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
    </div>
  );
}
