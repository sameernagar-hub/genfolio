// Straight answers to the hard questions a careful interviewer asks. The live
// model reads them as grounding and the offline answerer returns them as is, so
// both say the same thing. Facts only: when something isn't on file, say so.

import { recruiter } from "./person.ts";
import { projects } from "./projects.ts";
import { roles } from "./roles.ts";

export type StraightAnswer = { id: string; topic: string; match: RegExp; answer: string };

const role = (id: string) => roles.find((r) => r.id === id)!;
const dates = (id: string) => `${role(id).start} – ${role(id).end}`;
const coBuilt = projects.filter((p) => p.team);

export const straightAnswers: StraightAnswer[] = [
  {
    id: "sponsorship",
    topic: "Work authorization, sponsorship, citizenship",
    match: /\b(sponsor\w*|visa|h-?1b|opt|green card|citizen(ship)?|permanent resident|work (authori[sz]ation|permit)|authori[sz]ed to work)\b/,
    answer: `${recruiter.workAuth} So: he can start now without sponsorship, and an employer should plan for it later. He does not claim citizenship or permanent residency.`,
  },
  {
    id: "ai-built",
    topic: "Did AI write his code?",
    match: /\b(did|does|was|is|were|has|how much)\b.{0,50}\b(ai|chatgpt|claude|copilot|llm|cursor)\b.{0,30}\b(built?|builds?|wr[oi]te|written|wrote|made?|code[ds]?|generated?|do|did)\b|\b(built|written|made|generated|coded) (by|with|using) (an? )?(ai|chatgpt|claude|copilot|cursor)\b|vibe.?cod|ai[- ]generated/,
    answer:
      "Yes, he builds with AI coding tools, and he doesn't hide it: many commits in [this site's public repo](https://github.com/sameernagar-hub/genfolio/commits) credit Claude as co-author. The portfolio doesn't list what share of any project was AI-assisted.\n\nWhat you can check is the engineering around it: tests, merged pull requests, and [54 reviewed pull requests at Saayam](https://github.com/saayam-for-all/ai). The fairest test is to pick any file and ask him to explain it in an interview.",
  },
  {
    id: "co-built",
    topic: "Solo or team work, and who gets credit",
    match: /\b(alone|solo|by himself|single.?handed\w*|co-?built|take credit|taking credit|his own work|(group|team) (project|effort)|with (a team|teammates|others))\b/,
    answer: `Some of each, and the projects say which. These are built with other people. Sameer's part in each:\n\n${coBuilt.map((p) => `- **${p.name}**: ${p.mine}`).join("\n")}\n\nEach one links to its repo, so you can read the commit history yourself.`,
  },
  {
    id: "honest-ai",
    topic: "How he keeps AI from making things up",
    match: /\bmak(e|es|ing) (things|stuff|facts|it) up\b|\bhallucinat\w*|\b(keep|stop)s? (his |the )?(ai|agents?|models?|llms?) (honest|from)\b/,
    answer:
      "Three habits, each in a project you can open:\n\n- **Limit the sources.** [REGEN](https://github.com/sameernagar-hub/regen-engine) writes resumes only from a verified Fact Bank.\n- **Separate the steps.** [CLARITY](https://github.com/sameernagar-hub/clarity) runs retrieval, extraction and scoring as separate stages, and every score cites its evidence.\n- **Check the claim, not the confidence.** [Pinocchio](https://github.com/akhiping/yc-greptile) compares a coding agent's \"tests pass\" with the real diff.\n\nNone of this makes a language model perfect. It makes mistakes easier to catch.",
  },
  {
    id: "volunteer",
    topic: "Is Saayam only volunteer work?",
    match: /\b(just|only|merely|unpaid|really|real|actual|count|counts)\b.{0,40}\bvolunteer\w*|\bvolunteer\w*\b.{0,40}\b(count|counts|real|unpaid|only|just|matter|experience|job|work)\b/,
    answer: `Saayam For All is a volunteer-run nonprofit, and the portfolio says so. Weigh it as volunteer experience with a public record: [the pull requests and reviews are open to read](https://github.com/saayam-for-all/ai).\n\nHis commercial experience is separate: ${role("unthinkable").title} at Unthinkable Solutions, ${dates("unthinkable")}, with 15+ production REST APIs and 99.9% uptime under SLA for 50+ enterprise clients. Those numbers come from his resume and have no public link.`,
  },
  {
    id: "gaps",
    topic: "Employment gaps",
    match: /\bgaps?\b|\bunemployed\b|\btime off\b|\bbetween jobs\b/,
    answer: `The dates on file:\n\n- Unthinkable Solutions, ${dates("unthinkable")}\n- M.S. in Computer Science at CSUF, teaching Operating Systems ${dates("csuf-ta")}\n- Big Book Analytics internship, ${dates("bigbook")}\n- Saayam For All, ${dates("saayam")}\n\nThat leaves two short breaks: summer 2024, before the M.S. began, and June 2026, right after it ended. The portfolio doesn't list more detail on either.`,
  },
  {
    id: "tenure",
    topic: "Short tenures, job changes, years of experience",
    match: /\b(short (stints?|tenures?)|job.?hop\w*|tenures?|only (one|two|1|2) months?|leave so (soon|quickly)|stay(ed)? long|years of experience|how many years|how long (has|did|was))\b/,
    answer: `His longest role is ${role("unthinkable").title} at Unthinkable Solutions, ${dates("unthinkable")}: about two and a half years. He taught Operating Systems for four semesters. Big Book Analytics (${dates("bigbook")}) was an internship, so two months was the length of the job.\n\nThe "3+ years" on this page adds Unthinkable and his work since July 2026. Teaching isn't counted in it.`,
  },
  {
    id: "thesis-limits",
    topic: "How solid is the thesis result?",
    match: /\b(38\s?(x|×|times)|0\.023|0\.886|0\.847|false.?(positives?|alarms?))|\b(thesis|research)\b.{0,60}\b(real|limits?|limitations?|caveats?|synthetic|solid|valid|generali[sz]e\w*|reproduc\w*|next)\b|\b(limits?|limitations?|caveats?)\b.{0,40}\b(thesis|research)\b/,
    answer:
      "On the thesis benchmark the false-positive rate fell from 0.886 to 0.023, at 0.847 accuracy. That is about 38 times fewer false alarms, and it comes with limits:\n\n- The benchmark is a synthetic log with a deliberate shift, not live production traffic.\n- The dataset has no real host ids, so \"cross-host\" uses proxy groups.\n- The baseline learned from normal logs only, while the new model also saw labelled attacks. Part of the gain may come from that.\n\nThe [code and evaluation scripts are public](https://github.com/sameernagar-hub/anomaly-detection-workbench).",
  },
];

/**
 * One line per topic on why the facts matter to someone hiring. Added to every
 * offline answer; the live model is told to do the same. Each line has to follow
 * from facts already in the portfolio.
 */
const vouches: [RegExp, string][] = [
  [/emergency|\b911\b|\b988\b/, "a wrong number here could cost someone help. He treated it as a safety bug, fixed the cause, and tied it to tests so it stays fixed."],
  [/verif|prove|fact.?check|legit|receipts/, "you don't have to trust the summary. Open any link and read the work itself."],
  [/sponsor|visa|\bopt\b|authori[sz]|citizen|relocat|remote|onsite/, "he can start now, and he's open to relocating and working onsite."],
  [/\b(ai|chatgpt|claude|copilot|cursor)\b.*\b(write|wrote|written|built?|code)/, "he tells you up front, and the tests and commit history are there to check."],
  [/alone|solo|team|co-?built|credit/, "he names his own part and credits everyone else, so you know exactly what you're hiring."],
  [/thesis|research|paper|publication|0\.023|0\.886|38/, "he publishes the limits beside the result, so you know how far to trust the number."],
  [/making things up|making stuff up|hallucinat|honest|guardrail|\beval/, "he builds the check along with the feature, which is what an AI product needs before real users touch it."],
  [/kafka|backend|java|spring|\bapis?\b|distributed|systems|uptime|unthinkable/, "he has kept enterprise systems running after launch, not only built them."],
  [/live|demo|project|built|build/, "you can open the work and try it before you ever talk to him."],
  [/salesforce|apex|agentforce/, "five certifications and client work behind them, in the same person who ships the backend."],
  [/lead|led|mentor|saayam|manage|review/, "he does the work himself and makes other engineers' work better, and both are on the public record."],
];
const DEFAULT_VOUCH = "he brings production backend experience and shipped AI work together, and leads a team while doing it.";

export const vouchFor = (question: string) => vouches.find(([re]) => re.test(question.toLowerCase()))?.[1] ?? DEFAULT_VOUCH;
