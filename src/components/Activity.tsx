import { saayam } from "@/content/saayam";
import { Reveal } from "./ui";

/** Three rows on one scale: my own fixes fade out as reviews and merges take over. */
export function Activity() {
  const { months, series } = saayam.activity;
  const max = Math.max(...series.flatMap((s) => s.values));
  return (
    <Reveal>
      <figure className="relative rounded-xl border border-line bg-surface p-5 sm:p-7">
        <figcaption>
          <p className="font-display text-xl font-bold tracking-tight">From fixing it myself to leading the fix</p>
          <p className="mt-1 text-sm text-muted">Saayam GenAI repo, 2026, per month. All three rows share one scale.</p>
        </figcaption>
        <div className="mt-6 space-y-6" aria-hidden>
          {series.map((s) => (
            <div key={s.id} className="grid items-end gap-x-4 gap-y-2 sm:grid-cols-[8.5rem_1fr]">
              <p className="text-sm text-pretty text-muted sm:pb-1">{s.label}</p>
              <div className="grid h-20 grid-cols-5 items-end gap-2 border-b border-line">
                {s.values.map((v, i) => (
                  <div key={months[i]} title={`${months[i]}: ${v}`} className="flex h-full flex-col items-center justify-end">
                    <span className={`mb-1 font-mono text-xs tabular-nums ${v ? "text-fg" : "text-faint"}`}>{v}</span>
                    {v > 0 && <span className="w-full max-w-8 rounded-t bg-accent" style={{ height: `${(v / max) * 74}%` }} />}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="grid gap-x-4 sm:grid-cols-[8.5rem_1fr]">
            <span className="hidden sm:block" />
            <div className="-mt-4 grid grid-cols-5 gap-2 text-center font-mono text-xs text-faint">
              {months.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </div>
        </div>
        {/* The wrapper is what gets clipped: a table ignores the 1px width and would widen the page. */}
        <div className="sr-only">
        <table>
          <caption>Saayam activity per month, 2026</caption>
          <thead>
            <tr>
              <th scope="col">Activity</th>
              {months.map((m) => (
                <th key={m} scope="col">{m}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {series.map((s) => (
              <tr key={s.id}>
                <th scope="row">{s.label}</th>
                {s.values.map((v, i) => (
                  <td key={months[i]}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </figure>
    </Reveal>
  );
}
