<div align="center">

# Genfolio

**I build AI that shows its receipts. This is my portfolio, built the same way.**

[**Live site**](https://genfolio-i7bx.onrender.com) · [Wiki](docs/wiki/Home.md) · [Resume](public/Sameer_Nagar_Resume.pdf) · [LinkedIn](https://www.linkedin.com/in/aavonsameer/) · [Email](mailto:nagarsam8989@gmail.com)

[![ci](https://github.com/sameernagar-hub/genfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/sameernagar-hub/genfolio/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black)
![React 19](https://img.shields.io/badge/React-19-149eca)
![MIT](https://img.shields.io/badge/license-MIT-blue)

<a href="https://genfolio-i7bx.onrender.com"><img src="docs/preview.png" alt="Genfolio: Sameer Nagar" width="760"/></a>

</div>

## Me, in numbers

Every number links to its source on the live site.

- **28 engineers** built on my work items or shipped through my reviews as **GenAI Lead at [Saayam For All](https://github.com/saayam-for-all/ai)**
- **32 PRs reviewed, 14 merged**, and a P0 safety fix I shipped myself
- **2× first place** at hackathons
- **3+ years** in production: 15+ APIs, 99.9% uptime for 50+ enterprise clients
- **38× fewer false alarms** in my M.S. thesis (false-positive rate 0.886 → 0.023)
- **5× Salesforce certified**, 2 published papers

Open to full-time backend, full-stack and AI roles. San Jose, CA. F-1 OPT, STEM eligible.

## The problem

A portfolio is a list of claims nobody can check. "Led a team." "Strong in Kafka." The reader has a minute, no way to verify, and no one to ask.

## What I built

A portfolio you can question.

- **Every claim links to its proof:** the PR, the repo, the live demo, the paper.
- **An AI you can interview.** Ask about my work, paste a job description, or say *"verify this"* and get claim-by-claim confidence with links.
- **One source of truth.** The page and the AI read the same content files, so they can't disagree. A broken reference fails the build.

## Why now

Language models can now answer questions about a person in real time. Left alone, they guess. Genfolio doesn't let them: the model only sees a profile generated from the same files the page renders, and it answers with evidence or says it doesn't know.

## Portfolio vs. Genfolio

| A typical portfolio | Genfolio |
|---|---|
| A list of skills | Each skill links to the role, project or paper that proves it |
| "Led a team" | 32 PRs reviewed, 14 merged, 28 engineers, each linked |
| Read-only | Ask it anything, or paste a job description |
| "Trust me" | "Verify this": confidence and receipts, claim by claim |
| Goes stale | Dated facts, tests on every reference |

## Wiki

| | |
|---|---|
| [The idea](docs/wiki/The-Idea.md) | Why I built a Genfolio instead of a portfolio |
| [How I built it](docs/wiki/How-I-Built-Genfolio.md) | Stack, content graph, design, deploy |
| [How my AI knows me](docs/wiki/How-My-AI-Knows-Me.md) | Grounding, the evidence record, verification and confidence |
| [Guardrails](docs/wiki/Guardrails.md) | What keeps the AI honest, kind and on topic |
| [AI meets the portfolio](docs/wiki/AI-Meets-The-Portfolio.md) | What AI adds to a classic portfolio, and what it doesn't replace |
| [Keeping it true](docs/wiki/Keeping-It-True.md) | How facts get added, dated and tested |

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # content graph, AI routing, guardrails
npm run build && npm start
```

All environment variables are optional (`GEMINI_API_KEY`, `GROQ_API_KEY`, `GITHUB_TOKEN`). With no AI key, the assistant answers from the content graph offline. [`render.yaml`](render.yaml) deploys it to Render; every push to `main` redeploys.

## Make it yours

MIT-licensed. Fork it, replace `src/content/` with your own facts, and keep the one rule: **every claim points at something real.**
