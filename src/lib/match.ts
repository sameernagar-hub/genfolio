// Job-description matching. Runs in the browser and on the server, so it must
// never import the system prompt (assistant.ts).

import { evidenceBySkill, skills, type Evidence } from "../content/graph.ts";

/** Lowercase aliases per skill id, derived from labels: "Kafka / MSK" -> ["kafka / msk", "kafka", "msk"]. */
const aliases: [string, string[]][] = skills.map((s) => {
  const base = s.label.toLowerCase().replace(/\(.*?\)/g, "").trim();
  const parts = base.split(/\s*(?:\/|&|,)\s*/).map((p) => p.trim()).filter((p) => p.length > 1);
  const extra: Record<string, string[]> = {
    eks: ["kubernetes", "k8s", "eks"], spring: ["spring boot", "spring"], postgres: ["postgres", "postgresql", "aurora"],
    llm: ["llm", "llms", "genai", "generative ai"], agents: ["agents", "agentic", "tool calling"], cicd: ["ci/cd", "ci", "cd"],
    node: ["node", "node.js", "nodejs"], nextjs: ["next.js", "nextjs"], rest: ["rest", "restful", "api", "apis"],
    reliability: ["on-call", "incident", "monitoring", "sre"], ml: ["machine learning", "nlp", "ml"],
  };
  return [s.id, [...new Set([base, ...parts, ...(extra[s.id] ?? [])])]];
});

/** Skills whose names are ordinary words. In a pasted posting ("the rest of the team", "react quickly") they need the exact form. */
const STRICT: Record<string, RegExp> = {
  rest: /\bREST(ful)?\b|\bAPIs?\b/,
  react: /\bReact(\.?js)?\b(?! Native)/,
  swift: /\bSwift(UI)?\b/,
  rust: /\bRust\b/,
  flows: /\bSalesforce Flows?\b|\bFlow Builder\b/i,
  spring: /\bSpring ?(Boot|Framework|Cloud|MVC)\b/i,
  testing: /\b(unit|integration|contract|automated|regression) test(s|ing)?\b/i,
  agents: /\bagentic\b|\btool calling\b|\b(AI|LLM|autonomous) agents?\b/i,
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function matchJobDescription(jd: string, strict = false) {
  const text = jd.toLowerCase();
  return aliases
    .filter(([id, words]) =>
      strict && STRICT[id] ? STRICT[id].test(jd) : words.some((w) => new RegExp(`(^|[^a-z0-9])${escapeRe(w)}([^a-z0-9]|$)`).test(text)),
    )
    .map(([id]) => skills.find((s) => s.id === id)!)
    .filter((s) => (evidenceBySkill.get(s.id)?.length ?? 0) > 0)
    .map((s) => ({ skill: s, evidence: evidenceBySkill.get(s.id)! }));
}

/** Common technologies that job postings ask for. Any of them missing from the portfolio is reported as a gap. */
const COMMON: [string, RegExp][] = [
  ["Kotlin", /\bKotlin\b/i], ["Scala", /\bScala\b/], ["Ruby", /\bRuby\b/], ["PHP", /\bPHP\b/], ["C#", /\bC#/], [".NET", /\.NET\b/i],
  ["Go", /\bGolang\b|\bGo\b(?=\s*[,/;)]|\s+(or|and)\s+[A-Z])/], ["Angular", /\bAngular\b/], ["Vue", /\bVue(\.js)?\b/], ["GraphQL", /\bGraphQL\b/i],
  ["gRPC", /\bgRPC\b/i], ["Terraform", /\bTerraform\b/i], ["Ansible", /\bAnsible\b/i], ["Azure", /\bAzure\b/], ["Google Cloud", /\bGCP\b|\bGoogle Cloud\b/],
  ["Snowflake", /\bSnowflake\b/], ["Databricks", /\bDatabricks\b/], ["Spark", /\b(Apache |Py)?Spark\b/], ["Hadoop", /\bHadoop\b/], ["Airflow", /\bAirflow\b/],
  ["Redis", /\bRedis\b/i], ["Elasticsearch", /\bElastic ?search\b/i], ["Cassandra", /\bCassandra\b/], ["DynamoDB", /\bDynamoDB\b/i], ["RabbitMQ", /\bRabbitMQ\b/i],
  ["Django", /\bDjango\b/], ["TensorFlow", /\bTensorFlow\b/i], ["Jenkins", /\bJenkins\b/], ["Datadog", /\bDatadog\b/i], ["Splunk", /\bSplunk\b/i],
  ["Tableau", /\bTableau\b/], ["dbt", /\bdbt\b/], ["LangChain", /\bLangChain\b/i], ["Pinecone", /\bPinecone\b/], ["MuleSoft", /\bMuleSoft\b/i], ["SAP", /\bSAP\b/],
  ["ServiceNow", /\bServiceNow\b/i], ["Cypress", /\bCypress\b/], ["Selenium", /\bSelenium\b/],
];

/** Named technologies in the posting that the portfolio doesn't list. */
export const missingFrom = (jd: string): string[] => COMMON.filter(([, re]) => re.test(jd)).map(([label]) => label);

export type { Evidence };
