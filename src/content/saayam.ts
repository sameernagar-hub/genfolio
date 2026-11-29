// Saayam For All: Sameer's leadership record, claim by claim.
// Every number here was counted from the public GitHub record of the
// saayam-for-all organization on `asOf`. Each claim carries its receipts and a
// confidence level, so the page and the AI can show the evidence on request.

export type Confidence = "verified" | "resume";

export type Receipt = { label: string; href: string };

export type ImpactStat = { value: string; label: string; href: string };

export type Ring = { id: string; label: string; size: string; detail: string };

export type CaseStudy = {
  id: string;
  title: string;
  tag: string;
  problem: string;
  did: string;
  outcome: string;
  receipts: Receipt[];
  confidence: Confidence;
};

export type Program = { id: string; name: string; issue: Receipt; shipped: Receipt[]; status: string };

export type Claim = { id: string; text: string; receipts: Receipt[]; confidence: Confidence };

const AI = "https://github.com/saayam-for-all/ai";
const pr = (n: number, label = `PR #${n}`): Receipt => ({ label, href: `${AI}/pull/${n}` });
const issue = (n: number, label = `Issue #${n}`): Receipt => ({ label, href: `${AI}/issues/${n}` });

export const SEARCH = {
  authored: `${AI}/pulls?q=is%3Apr+author%3Asameernagar-hub`,
  issues: `${AI}/issues?q=is%3Aissue+author%3Asameernagar-hub`,
  reviewed: `${AI}/pulls?q=is%3Apr+reviewed-by%3Asameernagar-hub+-author%3Asameernagar-hub`,
  merged: `${AI}/pulls?q=is%3Apr+is%3Amerged+base%3Adev`,
  org: "https://github.com/saayam-for-all",
};

/** Rewrites first-person page copy for the AI, which talks about Sameer in the third person. */
export const third = (text: string) =>
  text.replace(/\bI'm\b/g, "he's").replace(/\bI\b/g, "he").replace(/\bmy\b/g, "his").replace(/\bMy\b/g, "His").replace(/\bme\b/g, "him").replace(/\bmyself\b/g, "himself");

export const confidenceLabel: Record<Confidence, string> = {
  verified: "Verified · public GitHub record",
  resume: "From resume · ask Sameer for details",
};

export const saayam = {
  asOf: "Nov 28, 2026",
  org: "Saayam For All",
  orgHref: SEARCH.org,
  repo: AI,
  title: "GenAI Lead",
  mission:
    "Saayam For All is a volunteer-run nonprofit platform that connects people who need help with volunteers who can give it. Its GenAI services sit behind the web app: Emergency Contacts, Predict Category, More Information chat, Organizations, Volunteer Skills, and Disaster Check.",
  /** First person, shown on the page. */
  intro:
    "I lead the GenAI team. I pick what matters, turn production bugs and MVP features into work a volunteer can finish, and review and merge what ships. The hardest bugs I still take myself.",
  /** Third person, used by the AI. */
  oneLiner:
    "Sameer leads the GenAI team: he sets the priorities, turns production problems and MVP features into work volunteers can own, and is the review-and-merge gate that work ships through. He also fixes the hardest problems himself.",

  stats: [
    { value: "28", label: "engineers built on my work items or shipped through my reviews", href: SEARCH.reviewed },
    { value: "32", label: "teammate PRs reviewed, across 22 contributors", href: SEARCH.reviewed },
    { value: "14", label: "volunteer PRs I merged into dev, each checked on CI, deploy and the live app", href: SEARCH.merged },
    { value: "16", label: "work items scoped, 8 of them P0/P1 or MVP", href: SEARCH.issues },
    { value: "33", label: "PRs opened by 22 volunteers against my work items", href: SEARCH.issues },
    { value: "7.1k", label: "lines in my own 9 merged PRs", href: SEARCH.authored },
  ] satisfies ImpactStat[],

  /** Radius of impact, innermost first. */
  rings: [
    { id: "self", label: "Sameer", size: "", detail: "Scope the work, take the hardest production bugs, review and merge." },
    { id: "team", label: "GenAI team", size: "Co-lead", detail: "Co-lead of the team and its roadmap. Now training the next group of leads." },
    { id: "volunteers", label: "Volunteer engineers", size: "28", detail: "Engineers who built on my work items or shipped through my reviews." },
    { id: "partners", label: "Partner teams", size: "3", detail: "Contracts and fixes coordinated with the Webapp, Data and Database teams." },
    { id: "people", label: "People asking for help", size: "Users", detail: "Help seekers and volunteers use my team's work: emergency numbers, request routing, AI chat." },
  ] satisfies Ring[],

  cases: [
    {
      id: "emergency",
      tag: "P0 · Safety",
      title: "Emergency Contacts showed India users US numbers",
      problem: "People in India were offered 911 and 988, and the service sometimes failed with a 502.",
      did: "Rebuilt resolution so numbers stay inside the requested country, never return empty, and fail safely.",
      outcome: "Fixed and merged; a contributor later moved the numbers to S3 with a backup copy, which I reviewed and approved.",
      receipts: [issue(146), pr(175), pr(202), pr(229)],
      confidence: "verified",
    },
    {
      id: "tests",
      tag: "Foundation",
      title: "Gave the GenAI services a test suite that runs",
      problem: "The repo had no runnable regression suite, so every fix was a guess.",
      did: "Made the suite runnable, classified and documented; it caught and fixed two router defects on day one.",
      outcome: "The suite has grown to 741 passing tests behind a 90% coverage gate on dev.",
      receipts: [issue(171), pr(178), pr(179), { label: "Deploy run · 741 tests", href: `${AI}/actions/runs/46218238212` }],
      confidence: "verified",
    },
    {
      id: "more-info",
      tag: "P1 · Reliability",
      title: "Made More Information chat answer the real question",
      problem: "The chat depended on the database, failed with an unusable error, and answered the original request instead of the follow-up.",
      did: "Removed the database dependency, rebuilt the lookup from the real schema after a DB rename, and fixed follow-up routing.",
      outcome: "Four merged PRs; the chat answers what the person actually asked, and fails honestly when it can't.",
      receipts: [issue(169), issue(183), pr(176), pr(182), pr(184), pr(185)],
      confidence: "verified",
    },
    {
      id: "predict",
      tag: "MVP · Ship to close",
      title: "Took a volunteer's fix from PR to production-verified",
      problem: "Predict Category returned “General” three times for clear requests like “Need help gardening”.",
      did: "Scoped the issue, reviewed the volunteer fix, updated it with dev, re-ran CI on the pinned Python, merged, deployed and tested it live.",
      outcome: "Issue closed with seven acceptance criteria, each linked to its evidence.",
      receipts: [issue(217), pr(222), { label: "Lambda deploy run", href: `${AI}/actions/runs/46218238212` }],
      confidence: "verified",
    },
  ] satisfies CaseStudy[],

  programs: [
    { id: "disaster", name: "Natural disaster detection API", issue: issue(191, "#191"), shipped: [pr(210, "#210 earthquakes"), pr(218, "#218 floods"), pr(221, "#221 caching"), pr(233, "#233 wildfires")], status: "4 parts merged, more in review" },
    { id: "skills", name: "Become a Volunteer: skill suggestions", issue: issue(216, "#216"), shipped: [pr(225, "#225 eval harness"), pr(228, "#228 session memory"), pr(239, "#239 medical evals"), pr(266, "#266 feature")], status: "Shipped to test" },
    { id: "primer", name: "Five stacks, five worked examples", issue: issue(197, "#197"), shipped: [pr(231, "#231 agentic memory"), pr(248, "#248 evals & guardrails")], status: "In progress" },
    { id: "chat", name: "AI Chat follow-up reliability", issue: issue(219, "#219"), shipped: [pr(235, "#235 contract tests"), pr(236, "#236 fallback fix")], status: "In review" },
    { id: "search", name: "Search field for the 1.0 MVP", issue: issue(190, "#190"), shipped: [], status: "Owners named on both teams · closed" },
    { id: "cost", name: "GenAI cost model and monthly review", issue: issue(194, "#194"), shipped: [pr(227, "#227 cost spec")], status: "In review" },
  ] satisfies Program[],

  /** Claims the AI can verify on request, strongest first. */
  claims: [
    { id: "lead", text: "Sameer is a lead of the GenAI team at Saayam For All, with merge rights on the dev branch.", receipts: [{ label: "PRs merged into dev", href: SEARCH.merged }, issue(207, "Owns the branching model (#207)")], confidence: "verified" },
    { id: "reach", text: "28 engineers built on his work items or shipped through his reviews.", receipts: [{ label: "Reviews", href: SEARCH.reviewed }, { label: "Work items", href: SEARCH.issues }], confidence: "verified" },
    { id: "reviews", text: "He reviewed 32 teammate PRs from 22 contributors: 17 approved, 7 sent back with requested changes.", receipts: [{ label: "Reviewed PRs", href: SEARCH.reviewed }], confidence: "verified" },
    { id: "merges", text: "He merged 14 volunteer PRs into dev, checking CI, the deploy and the live app first.", receipts: [pr(222), pr(233), pr(248), pr(239)], confidence: "verified" },
    { id: "issues", text: "He wrote 16 work items, 8 at P0/P1 or MVP priority; 22 volunteers opened 33 PRs against them.", receipts: [{ label: "His issues", href: SEARCH.issues }], confidence: "verified" },
    { id: "own-prs", text: "He authored 11 PRs; 9 merged, about 7,100 lines added.", receipts: [{ label: "His PRs", href: SEARCH.authored }], confidence: "verified" },
    { id: "p0", text: "He fixed a P0 safety bug that offered India users US emergency numbers.", receipts: [issue(146), pr(175)], confidence: "verified" },
    { id: "suite", text: "He made the GenAI test suite runnable; it now runs 741 tests behind a 90% coverage gate.", receipts: [pr(178), { label: "Deploy run", href: `${AI}/actions/runs/46218238212` }], confidence: "verified" },
    { id: "cross-team", text: "He traced an Organizations-tab outage to another team's service and filed the fix with them.", receipts: [{ label: "data#302", href: "https://github.com/saayam-for-all/data/issues/302" }, pr(177)], confidence: "verified" },
    { id: "mentoring", text: "He is training the next group of GenAI leads.", receipts: [{ label: "Onboarding guardrails (#181)", href: `${AI}/pull/181` }], confidence: "resume" },
    { id: "microservices", text: "He built 5 Spring Boot 3 microservices with Kafka on AWS EKS for the platform.", receipts: [], confidence: "resume" },
  ] satisfies Claim[],
};
