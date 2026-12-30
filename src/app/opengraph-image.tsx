// The card LinkedIn, Slack and X show for a shared link. It mirrors the hero:
// same type, warm black and gold. Keep it in step when the hero changes.
// ImageResponse can't read variable fonts, so src/assets/og holds static cuts.

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { person, recruiter, stats } from "@/content/person";

export const alt = `${person.name} · Backend and AI engineer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (file: string) => readFile(join(process.cwd(), "src/assets/og", file));

// Short labels: the full ones in person.ts don't fit a thumbnail.
const cells = [
  { ref: "saayam", label: "team PRs reviewed" },
  { ref: "unthinkable", value: "99.9%", label: "uptime, 50+ clients" },
  { ref: "awards", label: "first-place hackathons" },
  { ref: "certifications", label: "Salesforce certified" },
].map(({ ref, value, label }) => {
  const stat = stats.find((s) => s.ref === ref && (!value || s.value === value));
  if (!stat) throw new Error(`opengraph-image: no stat for ${ref}`);
  return { value: stat.value, label };
});

const line = "1px solid rgba(245, 235, 210, 0.16)";

export default async function OpengraphImage() {
  const [display, sans] = await Promise.all([font("BricolageGrotesque-ExtraBold.ttf"), font("Geist-Medium.ttf")]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", justifyContent: "space-between", alignItems: "stretch",
          padding: 64, background: "#0d0c0a", color: "#f6f1e6", fontFamily: "Geist",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 25, color: "#b3ab9a" }}>
            <div style={{ width: 16, height: 16, borderRadius: 99, background: "#4ade80" }} />
            {`${recruiter.availability.split(",")[0]} · San Jose, CA`}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {person.name.split(" ").map((w) => (
              <div key={w} style={{ display: "flex", fontFamily: "Bricolage", fontSize: 138, lineHeight: 0.95, letterSpacing: -6 }}>{w}</div>
            ))}
            <div style={{ display: "flex", marginTop: 26, fontSize: 32, lineHeight: 1.3 }}>
              Backend and AI engineer. I ship it, test it, and stay for the bugs.
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 468 }}>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: 196, padding: "26px 30px", borderRadius: 20, background: "#f2c14e", color: "#1a1400" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 25 }}>
              Ask my AI
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#1a1400" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </div>
            <div style={{ display: "flex", fontFamily: "Bricolage", fontSize: 35, letterSpacing: -1.2, whiteSpace: "nowrap" }}>why you should hire me</div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", height: 282, borderRadius: 20, border: line, background: "#151310", overflow: "hidden" }}>
            {cells.map((c, i) => (
              <div
                key={c.label}
                style={{
                  display: "flex", flexDirection: "column", justifyContent: "center", width: 233, height: 140, paddingLeft: 24,
                  borderRight: i % 2 ? "none" : line, borderBottom: i < 2 ? line : "none",
                }}
              >
                <div style={{ display: "flex", fontFamily: "Bricolage", fontSize: 56, lineHeight: 1, letterSpacing: -2 }}>{c.value}</div>
                <div style={{ display: "flex", marginTop: 10, fontSize: 18, color: "#b3ab9a" }}>{c.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Bricolage", data: display, weight: 800, style: "normal" },
        { name: "Geist", data: sans, weight: 500, style: "normal" },
      ],
    },
  );
}
