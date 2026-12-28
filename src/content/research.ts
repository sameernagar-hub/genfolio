import type { Education, Publication, Thesis } from "./types.ts";

export const education: Education[] = [
  { id: "ms", degree: "M.S. Computer Science", org: "csuf-org", detail: "GPA 3.70 / 4.00", years: "2024 – 2026" },
  { id: "btech", degree: "B.Tech. Computer Science", org: "rgpv-org", detail: "CGPA 9.14 (3.66 / 4.00)", years: "2018 – 2022" },
];

export const thesis: Thesis = {
  id: "thesis",
  title: "Drift-Robust, Argument-Aware Anomaly Detection with Cross-Host Generalization",
  education: "ms",
  project: "anomaly",
  result:
    "On a benchmark log with a deliberate shift, cut the false-positive rate from 0.886 to 0.023 at 0.847 accuracy (baseline accuracy: 0.271).",
  question: "Can a log anomaly detector stay quiet on normal activity after the logs shift away from what it was trained on?",
  method: [
    "Baseline: a DeepLog-style sequence model that flags an event when it isn't among the likely next ones.",
    "New model: reads the arguments of each event as well as its type, over the same sliding windows.",
    "Drift-aware threshold: calibrated on scores from normal activity, then adapted as the stream moves.",
  ],
  limits: [
    "The shifted benchmark is synthetic, not live production traffic.",
    "The dataset has no real host ids, so cross-host tests use proxy groups.",
    "The baseline trained on normal logs only. The new model also saw labelled attacks, which may explain part of the gain.",
  ],
  next: [
    "How much of the gain survives when both models get the same labels?",
    "Does it hold on logs from machines with real host ids?",
    "Can a threshold follow drift without also adapting to a slow attack?",
  ],
  skills: ["anomaly", "pytorch", "linux"],
};

export const publications: Publication[] = [
  {
    id: "ieee-2024",
    title: "Logistic Regression Based Approach for Human Sentiment Analysis Across Domains",
    venue: "IEEE Xplore",
    date: "Nov 2024",
    href: "https://ieeexplore.ieee.org/document/10743868",
    skills: ["ml", "python"],
  },
  {
    id: "springer-2024",
    title: "Cross Domain and Decision Tree Based Approach for Human Sentiment Analysis",
    venue: "Springer · Learning and Analytics in Intelligent Systems",
    date: "Jul 2024",
    href: "https://link.springer.com/book/10.1007/978-981-97-9855-1",
    skills: ["ml", "python"],
  },
];
