// Evidence cards for the Interview. Picks which pieces of public record belong
// beside an answer by reading what the question and answer mention. The model
// never writes a card: every card comes straight from the content files.

import { certifications, evidenceBySkill, orgOf, projects, publications, roles, thesis } from "../content/graph.ts";
import { saayam, SEARCH } from "../content/saayam.ts";
import { matchJobDescription } from "./match.ts";

export type Card = {
  id: string;
  kind: string;
  title: string;
  line: string;
  figures?: { value: string; label: string }[];
  links: { label: string; href: string }[];
  /** false = stated on the resume, with no public link to check */
  open: boolean;
};

type Source = { card: Card; find: (text: string) => number };

const first = (text: string, re: RegExp) => text.search(re);
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Position of a link, matched whole so /pull/17 never matches /pull/175. */
const link = (text: string, href?: string) => (href ? first(text, new RegExp(`${escapeRe(href.replace(/\/$/, ""))}(?![\\w-])`)) : -1);
const earliest = (...at: number[]) => {
  const hits = at.filter((n) => n >= 0);
  return hits.length ? Math.min(...hits) : -1;
};

const CASES: Record<string, RegExp> = {
  emergency: /emergency (numbers?|contacts?)/i,
  tests: /test suite|1,593|coverage gate/i,
  "more-info": /more information/i,
  predict: /predict category|gardening/i,
};

const sources: Source[] = [
  ...saayam.cases.map((c): Source => ({
    card: { id: `case-${c.id}`, kind: `Saayam · ${c.tag}`, title: c.title, line: c.outcome, links: c.receipts, open: true },
    find: (t) => earliest(first(t, CASES[c.id]), ...c.receipts.map((r) => link(t, r.href))),
  })),
  {
    card: {
      id: "saayam-record", kind: `GitHub record · ${saayam.asOf}`, title: `${saayam.title}, ${saayam.org}`, line: "Counted from the public repository, every pull request listed.",
      figures: [{ value: "54", label: "PRs reviewed" }, { value: "36", label: "PRs merged" }, { value: "18", label: "work items" }],
      links: [{ label: "Every PR", href: SEARCH.record }, { label: "Work items", href: SEARCH.issues }], open: true,
    },
    find: (t) => first(t, /saayam/i),
  },
  ...projects.map((p): Source => ({
    card: {
      id: `project-${p.id}`, kind: p.team ? "Project · co-built" : "Project", title: p.name, line: p.mine,
      links: [...(p.live ? [{ label: "Open it live", href: p.live }] : []), ...(p.repo ? [{ label: "Code", href: p.repo }] : []), ...(p.evidence ?? []).slice(0, 2)], open: true,
    },
    find: (t) => earliest(first(t, new RegExp(`\\b${escapeRe(p.name)}(?![\\w])`)), link(t, p.repo), link(t, p.live)),
  })),
  ...roles.filter((r) => r.id !== "saayam").map((r): Source => ({
    card: { id: `role-${r.id}`, kind: `${r.start} – ${r.end}`, title: `${r.title}, ${orgOf(r).name}`, line: r.impact.join(" · "), links: [], open: false },
    find: (t) => first(t, new RegExp(r.id === "csuf-ta" ? "teaching|taught|operating systems" : escapeRe(orgOf(r).name.split(" ")[0] === "Big" ? "Big Book" : orgOf(r).name.split(" ")[0]), "i")),
  })),
  {
    card: {
      id: "thesis", kind: "M.S. thesis", title: "False alarms, before and after", line: "On a synthetic shifted benchmark, at 0.847 accuracy. The limits are written down.",
      figures: [{ value: "0.886", label: "baseline" }, { value: "0.023", label: "my model" }],
      links: [{ label: "Code and evaluation", href: "https://github.com/sameernagar-hub/anomaly-detection-workbench" }], open: true,
    },
    find: (t) => first(t, /thesis|0\.886|0\.023|false.positive/i),
  },
  {
    card: { id: "certs", kind: "Certifications", title: "Salesforce certified ×5", line: certifications.map((c) => c.name).join(" · "), links: [], open: false },
    find: (t) => first(t, /salesforce|agentforce/i),
  },
  ...publications.map((p): Source => ({
    card: { id: p.id, kind: `${p.venue} · ${p.date}`, title: p.title, line: "Published paper.", links: [{ label: "Read it", href: p.href }], open: true },
    find: (t) => earliest(link(t, p.href), first(t, p.id.startsWith("ieee") ? /\bIEEE\b/ : /\bSpringer\b/)),
  })),
];

const byId = new Map(sources.map((s) => [s.card.id, s.card]));

/** Cards for one answer, in the order the answer brings them up. Falls back to the question while it is still thinking. */
export function evidenceFor(question: string, answer: string, limit = 5): Card[] {
  const pick = (text: string) =>
    sources
      .map((s) => ({ card: s.card, at: s.find(text) }))
      .filter((x) => x.at >= 0)
      .sort((a, b) => a.at - b.at)
      .map((x) => x.card);
  // "Does he know Kafka?" -> the jobs and projects that used it.
  const skills = question.length <= 350 ? matchJobDescription(question, true).slice(0, 2) : [];
  const forSkill = skills.flatMap(({ skill }) =>
    evidenceBySkill.get(skill.id)!.map((e) => byId.get(e.kind === "project" ? `project-${e.id}` : e.kind === "role" ? (e.id === "saayam" ? "saayam-record" : `role-${e.id}`) : e.kind === "thesis" ? "thesis" : e.id)),
  ).filter((c): c is Card => !!c);
  const cards = [...pick(answer), ...(answer ? [] : pick(question)), ...forSkill];
  return [...new Map(cards.map((c) => [c.id, c])).values()].slice(0, limit);
}
