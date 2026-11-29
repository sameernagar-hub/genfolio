# AI meets the portfolio

[← Wiki home](Home.md)

Genfolio isn't an AI that replaces a portfolio. It's a classic portfolio with an AI layer that reads from the same source. Each half does what it's good at.

## What stays classic

These have worked for decades, so I kept them:

| Classic practice | In Genfolio |
|---|---|
| Resume | A one-page PDF, linked everywhere |
| Case studies | Problem → what I did → outcome, with links |
| Project gallery | Cards with live demos and code |
| Skills list | Still there, but each skill opens the work that proves it |
| References | Replaced by something checkable: public PRs, reviews and merges |

## What AI adds

| AI capability | What it does here |
|---|---|
| **Grounded chat** | Answers questions about my work from a generated profile, streamed token by token |
| **Job-description matching** | Paste a JD; get the matching skills with the evidence behind each, and the ones not listed |
| **Verification mode** | Claim-by-claim confidence with receipts, the way I want AI to work everywhere |
| **Multi-provider failover** | Gemini 2.5 Flash, then Groq `gpt-oss-120b`, then an offline answerer |
| **Guardrails in code** | Injection, off-topic and fault-finding questions handled before any model call |

## What AI doesn't do here

- **It doesn't write facts.** Every fact is in a file I wrote and can check.
- **It doesn't decide what's true.** The content graph does; the model only phrases answers from it.
- **It doesn't judge me.** It shows evidence and leaves judgment to the reader.

That's the line I draw in all my AI work: the model handles language, the system handles truth.

## The pattern, reusable

The same pattern works for anything a reader needs to trust:

1. Put the facts in structured files, each pointing at a public receipt.
2. Render them for people who skim.
3. Generate a grounding profile from the same files for the model.
4. Test that every reference resolves, and that the guardrails hold.

I used it for a portfolio. It works for a product spec, a research summary or a team's status page too.

Next: [Keeping it true →](Keeping-It-True.md)
