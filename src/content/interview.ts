// What the page invites a visitor to ask. `line` finishes the sentence
// "Ask my AI ..."; `prompt` is the question the Interview opens on. Nothing is
// sent until the visitor asks for it, and every question in this file is answered
// from the portfolio itself, so none of them costs a model request.

import type { sections } from "../lib/site.ts";

export type Opening = { line: string; prompt: string };

export const JD = "__jd__";

export const openings: Record<(typeof sections)[number]["id"], Opening> = {
  about: { line: "why you should hire me", prompt: "Why should we hire Sameer?" },
  impact: { line: "how people in India were shown US emergency numbers", prompt: "How were people in India shown US emergency numbers, and how did Sameer fix it?" },
  approach: { line: "how I keep AI from making things up", prompt: "How does Sameer keep AI from making things up?" },
  work: { line: "which of these I built alone", prompt: "Did he build these alone, or with a team?" },
  experience: { line: "what I've kept running in production", prompt: "What is his strongest backend evidence?" },
  skills: { line: "to prove I know Kafka", prompt: "Does he know Kafka?" },
  research: { line: "how solid my thesis result is", prompt: "What are the limits of his thesis result?" },
  shipping: { line: "which projects you can try right now", prompt: "Which projects are live?" },
  contact: { line: "whether I fit your role", prompt: JD },
};

/** Offered on the opening screen and as follow-ups. */
export const questions = [
  openings.about.prompt,
  openings.impact.prompt,
  "Verify his Saayam contributions with evidence.",
  openings.approach.prompt,
  "Did AI write his code?",
  openings.work.prompt,
  "What is his strongest backend evidence?",
  openings.research.prompt,
  "What is his work authorization?",
];

const norm = (q: string) => q.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const ready = new Set([...questions, ...Object.values(openings).map((o) => o.prompt)].filter((q) => q !== JD).map(norm));

/** True for the questions the page itself suggests. The server answers these without calling a model. */
export const isPrepared = (q: string) => ready.has(norm(q));
