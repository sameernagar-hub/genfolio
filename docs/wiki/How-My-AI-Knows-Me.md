# How my AI knows me

[← Wiki home](Home.md)

## Grounded, not fine-tuned

I didn't fine-tune a model on my life. A fine-tuned model blends facts into its weights, and then you can't tell which answer came from where.

My AI is **grounded** instead. On every question, the server sends the model:

1. a short set of rules (see [Guardrails](Guardrails.md)), and
2. a plain-text profile generated from the content graph: my roles, projects, skills, research, and the Saayam For All record with every receipt.

The model learns about me at answer time, from text I wrote and can audit. When I update a file, the AI knows on the next deploy. No retraining.

## What I taught it

| Source | What the AI gets |
|---|---|
| `roles.ts`, `projects.ts` | What I did, where, with which skills, and the links |
| `saayam.ts` | My GenAI leadership: numbers, case studies, programs, and **claims with confidence levels and receipts** |
| `principles.ts` | How I build, so answers sound like my engineering, not a generic pitch |
| `person.ts` | Availability, location, work authorization, exactly as I state them |

The page copy is first person ("I lead the GenAI team"). The AI speaks about me in the third person, so a small helper rewrites "I" and "my" to "he" and "his" before the text reaches the model.

## Verification and confidence

Ask it to **verify**, **prove** or **fact-check**, and it answers claim by claim:

- ✅ **Verified · public link** (high confidence): backed by a public GitHub record, a live demo or a paper.
- 🟡 **From resume** (medium confidence): on my resume, with no public link yet. I'm happy to walk through it.
- **Not in the portfolio** (no confidence): the AI says so and doesn't guess.

It ends with an overall line, for example: *"Overall confidence: High. 9 of 11 Saayam claims have public receipts."* Each receipt is a link the reader can open.

## Voice

I wanted the AI to sound like I'd want to be introduced: warm, grateful for the reader's time, confident about what the evidence shows, and never past it. It thanks visitors once, leads with impact, keeps answers short, and offers proof instead of adjectives.

## When there's no model

If no API key is set, or both providers are down, an offline answerer takes over. It's plain TypeScript over the same graph: it routes the question (leadership, verification, backend, AI, Salesforce, job description...) and answers with the same facts and links. Visitors always get an answer, labelled when it's the offline one.

Next: [Guardrails →](Guardrails.md)
