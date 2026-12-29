// Draws the Saayam activity chart as SVG for the GitHub profile README, from
// the same numbers the page uses. Usage:
//   node --experimental-strip-types scripts/activity-svg.ts <output folder>

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { saayam } from "../src/content/saayam.ts";

const { months, series } = saayam.activity;
const max = Math.max(...series.flatMap((s) => s.values));
const themes = {
  dark: { fg: "#f0f6fc", muted: "#9198a1", line: "#3d444d", bar: "#f2c14e" },
  light: { fg: "#1f2328", muted: "#59636e", line: "#d1d9e0", bar: "#9a6700" },
};

const W = 760;
const LEFT = 210;
const ROW = 96;
const TOP = 64;
const BAR = 64;
const STEP = (W - LEFT) / months.length;
const H = TOP + ROW * series.length + 28;

for (const [name, c] of Object.entries(themes)) {
  const text = (x: number, y: number, s: string | number, size: number, fill: string, extra = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${s}</text>`;
  const rows = series.map((s, r) => {
    const base = TOP + ROW * r + ROW - 12;
    const bars = s.values.map((v, i) => {
      const x = LEFT + STEP * i + STEP / 2;
      const h = Math.round((v / max) * BAR);
      const r4 = Math.min(4, h);
      const bar = v ? `<path d="M${x - 16} ${base}v${-(h - r4)}q0 ${-r4} ${r4} ${-r4}h${32 - 2 * r4}q${r4} 0 ${r4} ${r4}v${h - r4}z" fill="${c.bar}"/>` : "";
      return bar + text(x, base - h - 6, v, 13, v ? c.fg : c.muted, 'text-anchor="middle"');
    });
    return `${text(0, base - 4, s.label, 14, c.fg)}<path d="M${LEFT} ${base}H${W}" stroke="${c.line}"/>${bars.join("")}`;
  });
  const axis = months.map((m, i) => text(LEFT + STEP * i + STEP / 2, H - 10, m, 12, c.muted, 'text-anchor="middle"')).join("");
  const alt = series.map((s) => `${s.label}: ${s.values.map((v, i) => `${months[i]} ${v}`).join(", ")}`).join(". ");
  writeFileSync(
    join(process.argv[2] ?? ".", `saayam-activity-${name}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${alt}" font-family="-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif">${text(0, 20, "From fixing it myself to leading the fix", 18, c.fg, 'font-weight="700"')}${text(0, 42, `Saayam GenAI repo, 2026, per month. Counted ${saayam.asOf}.`, 13, c.muted)}${rows.join("")}${axis}</svg>\n`,
  );
}
