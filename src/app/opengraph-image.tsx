// The card LinkedIn, Slack and X show for a shared link. It is seen at about
// 400px wide, so: one hook, one call to action, nothing small. Same type, gold
// and highlighter as the hero; keep it in step when the hero changes.
// ImageResponse can't read variable fonts, so src/assets/og holds static cuts.

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { person, recruiter } from "@/content/person";

export const alt = `${person.name} · Backend and AI engineer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (file: string) => readFile(join(process.cwd(), "src/assets/og", file));

// The About line's first sentence, `*word*` = highlighted, as on the page.
const hook = person.about.split(". ")[0] + ".";
const words = hook.split(" ").map((w) => ({ text: w.replace(/\*/g, ""), marked: w.startsWith("*") }));

export default async function OpengraphImage() {
  const [display, sans] = await Promise.all([font("BricolageGrotesque-ExtraBold.ttf"), font("Geist-Medium.ttf")]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: "46px 60px 52px", background: "#0d0c0a", color: "#f6f1e6", fontFamily: "Geist",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontFamily: "Bricolage", fontSize: 46, letterSpacing: -1.6 }}>{person.name}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, color: "#b3ab9a" }}>
            <div style={{ width: 18, height: 18, borderRadius: 99, background: "#4ade80" }} />
            {recruiter.availability.split(",")[0]}
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", fontFamily: "Bricolage", fontSize: 86, lineHeight: 1.08, letterSpacing: -3.2 }}>
          {words.map(({ text, marked }, i) => (
            <div key={i} style={{ display: "flex", position: "relative", marginRight: 22 }}>
              {marked && (
                <div style={{ position: "absolute", left: -8, right: words[i + 1]?.marked ? -22 : -8, bottom: 9, height: 37, background: "#7a5a10" }} />
              )}
              <div style={{ display: "flex", position: "relative" }}>{text}</div>
            </div>
          ))}
        </div>

        <div
          style={{
            display: "flex", justifyContent: "space-between", alignItems: "center", height: 112, padding: "0 40px",
            borderRadius: 24, background: "#f2c14e", color: "#1a1400", fontFamily: "Bricolage", fontSize: 52, letterSpacing: -1.8,
          }}
        >
          Ask my AI why you should hire me
          <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#1a1400" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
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
