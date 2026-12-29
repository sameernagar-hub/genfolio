// How Sameer builds. Each principle is an opinion backed by work in the graph:
// `proof` points at project / role ids and graph.ts fails the build if one is missing.

export type Principle = { id: string; title: string; line: string; proof: { project?: string; role?: string; note: string }[] };

export const principles: Principle[] = [
  {
    id: "receipts",
    title: "Show where it came from.",
    line: "If a system makes a claim, it should point to the evidence. I plan for that when I design the data.",
    proof: [
      { project: "clarity", note: "every score cites its evidence" },
      { project: "regen", note: "resumes only claim what the Fact Bank proves" },
    ],
  },
  {
    id: "evals",
    title: "Measure how often it fails.",
    line: "A demo shows one good run. I also want the number of bad ones, so I build the evaluation with the feature.",
    proof: [
      { project: "anomaly", note: "false positives 0.886 → 0.023" },
      { role: "saayam", note: "eval frameworks + guardrails on GenAI services" },
    ],
  },
  {
    id: "loud",
    title: "Make failures easy to see.",
    line: "One Saayam failure stayed silent across three teams' repos. I added tests that pin the response shape and errors that name the cause.",
    proof: [{ role: "saayam", note: "contract tests after a silent cross-team outage" }],
  },
  {
    id: "unlearn",
    title: "Let agents forget.",
    line: "An agent will eventually store something false. Keep track of what each decision used, so you can pull the bad fact and everything built on it.",
    proof: [{ project: "immune", note: "revocation cascade over agent memory" }],
  },
  {
    id: "leverage",
    title: "Write work others can finish.",
    line: "Volunteers have limited hours. I write work items with a clear finish line, then review with specific notes on what to change and why.",
    proof: [{ role: "saayam", note: "54 PRs reviewed, 28 contributors" }],
  },
  {
    id: "speed",
    title: "Finish something small.",
    line: "Several of these projects started at hackathons, two of them first-place wins. The rule there is one path working end to end.",
    proof: [
      { project: "skill-builder", note: "1st place, Agentic Dev Tools" },
      { project: "immune", note: "built in one day at MongoDB Build Fest" },
    ],
  },
];
