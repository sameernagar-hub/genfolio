import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { graphAsContext } from "../src/content/graph.ts";
import { JD, openings, questions } from "../src/content/interview.ts";
import { saayam } from "../src/content/saayam.ts";
import { localAnswer, refusal } from "../src/lib/assistant.ts";
import { evidenceFor } from "../src/lib/evidence.ts";
import { matchJobDescription, missingFrom } from "../src/lib/match.ts";
import { sections } from "../src/lib/site.ts";

const ids = (q: string, a = "") => evidenceFor(q, a).map((c) => c.id);

test("every section has an opening question, and none is blocked by the guard", () => {
  for (const s of sections) assert.ok(openings[s.id], s.id);
  for (const q of [...questions, ...Object.values(openings).map((o) => o.prompt)]) if (q !== JD) assert.equal(refusal(q), undefined, q);
});

test("every suggested question gets a specific offline answer with evidence beside it", () => {
  for (const q of questions.filter((q) => !/authorization/.test(q))) {
    const a = localAnswer(q);
    assert.doesNotMatch(a, /^Full-stack software engineer/, `${q} fell through to the default answer`);
    assert.ok(evidenceFor(q, a).length > 0, `${q} has no evidence card`);
  }
  assert.match(localAnswer(openings.impact.prompt), /Emergency Contacts[\s\S]*pull\/175/);
  assert.match(localAnswer(openings.approach.prompt), /Fact Bank/);
});

test("evidence cards follow what the answer mentions, and match whole links only", () => {
  assert.equal(ids("", "He built REGEN and then CLARITY.")[0], "project-regen");
  assert.ok(ids("How were people in India shown US emergency numbers?").includes("case-emergency"));
  assert.ok(ids("Does he know Kafka?", "Yes.").includes("saayam-record"));
  assert.ok(!ids("", "See https://github.com/saayam-for-all/ai/pull/1751").includes("case-emergency"));
  assert.deepEqual(ids("What is his favourite food?", "The portfolio doesn't list that."), []);
  assert.ok(!ids("", "The whole crew was immune to it.").some((id) => /crew|immune/.test(id)), "ordinary words are not project names");
});

test("a card without a public link says so", () => {
  const cards = evidenceFor("", "Unthinkable, Big Book, Saayam, REGEN, thesis, Salesforce", 20);
  for (const c of cards) assert.equal(c.open, c.links.length > 0, c.id);
  assert.equal(cards.find((c) => c.id === "role-unthinkable")!.open, false);
});

test("job match ignores ordinary words and reports gaps", () => {
  const filler = "You will react quickly, rest well, work with the rest of the team, go above and beyond, and start in Spring 2027. Data flows between teams.";
  assert.deepEqual(matchJobDescription(filler, true).map((m) => m.skill.id), []);
  assert.deepEqual(missingFrom(filler), []);
  const jd = "Java, Spring Boot, React, REST APIs, Kafka. Bonus: Kotlin, Terraform, Go, C# or Snowflake.";
  const hit = matchJobDescription(jd, true).map((m) => m.skill.id);
  for (const id of ["java", "spring", "react", "rest", "kafka"]) assert.ok(hit.includes(id), id);
  assert.deepEqual(missingFrom(jd).sort(), ["C#", "Go", "Kotlin", "Snowflake", "Terraform"]);
});

test("a gap is never something the portfolio does show", () => {
  const ctx = graphAsContext();
  for (const t of missingFrom("Kotlin Scala Ruby PHP C# .NET Golang Angular Vue GraphQL gRPC Terraform Ansible Azure GCP Snowflake Databricks Spark Hadoop Airflow Redis Elasticsearch Cassandra DynamoDB RabbitMQ Django TensorFlow Jenkins Datadog Splunk Tableau dbt LangChain Pinecone MuleSoft SAP ServiceNow Cypress Selenium")) {
    if (t === "Go") continue;
    assert.doesNotMatch(ctx, new RegExp(`(^|[^\\w])${t.replace(/[.#]/g, "\\$&")}([^\\w]|$)`), t);
  }
});

test("Saayam numbers agree across the page, the AI and the published record", () => {
  const doc = readFileSync("docs/SAAYAM_RECORD.md", "utf8");
  const part = (h: string) => doc.split(`\n## ${h}\n`)[1].split("\n## ")[0].match(/^\| \[#\d+/gm)!.length;
  const stat = (re: RegExp) => Number(saayam.stats.find((s) => re.test(s.label))!.value);
  assert.equal(part("Reviewed"), stat(/reviewed/));
  assert.equal(part("Merged"), stat(/merged by me/));
  assert.equal(part("My own merged pull requests"), 9);
  const sum = (id: string) => saayam.activity.series.find((s) => s.id === id)!.values.reduce((a, b) => a + b, 0);
  assert.equal(sum("merges"), stat(/merged by me/));
  assert.equal(sum("own"), 9);
  for (const s of saayam.activity.series) assert.equal(s.values.length, saayam.activity.months.length);
});

test("title is consistent and old counts are gone", () => {
  const files = readdirSync("src", { recursive: true }).map(String).filter((f) => /\.tsx?$/.test(f));
  for (const f of [...files.map((f) => `src/${f}`), "README.md"]) {
    const s = readFileSync(f, "utf8");
    assert.doesNotMatch(s, /co-?lead\b/i, f);
    assert.doesNotMatch(s, /\b741\b|32 (teammate )?PRs|28 (volunteer )?engineers|22 contributors|merged 14\b/, f);
  }
});

test("browser code never imports the system prompt", () => {
  for (const f of ["src/lib/match.ts", "src/lib/evidence.ts", "src/content/interview.ts", ...readdirSync("src/components").map((f) => `src/components/${f}`)]) {
    assert.doesNotMatch(readFileSync(f, "utf8"), /from ["'].*\/assistant(\.ts)?["']/, f);
  }
});
