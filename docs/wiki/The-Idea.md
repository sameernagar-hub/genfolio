# The idea

[← Wiki home](Home.md)

## The problem

Hiring runs on claims. "Led a team." "Built scalable systems." "Strong in Kafka." Every resume says some version of it, and a reader can't tell the true ones from the inflated ones without hours of digging.

A typical portfolio helps a little: a few projects, screenshots, a GitHub link. It still leaves three gaps:

- **You can't check it.** A number on a page is just a number.
- **You can't ask it.** "Is he a fit for *this* role?" has to wait for a call.
- **It drifts.** The resume, the site and LinkedIn each say something slightly different.

## My answer

My whole approach to AI is that it should show its receipts. Agents that can't lie about their work. A model that cites evidence or says it doesn't know. So I held my portfolio to the same rule.

A Genfolio is a portfolio where:

1. **Every claim carries a receipt.** At Saayam For All, for example, I don't write "led a team". The page shows 32 PRs reviewed, 14 merged and 28 engineers, each number linked to the GitHub search it came from.
2. **The reader can ask.** An AI answers questions about my work, matches me against a pasted job description, and fact-checks any claim on request.
3. **The AI can't drift.** It only sees a profile generated from the same files the page renders. If a fact isn't there, it says so.

## What changes

The portfolio stops being a brochure and becomes a small knowledge base about one engineer:

| Layer | What it does |
|---|---|
| Content graph | Roles → highlights → skills → projects → receipts, all linked by id |
| Page | Renders the graph for a 10-second skim |
| AI | Answers from the graph for anyone who wants to ask |
| Verification | Turns "trust me" into "check it", with a confidence level per claim |
| Tests | Fail the build if a claim points at nothing |

A recruiter can skim it in ten seconds, an engineer can audit it in five minutes, and anyone can keep asking questions.

Next: [How I built it →](How-I-Built-Genfolio.md)
