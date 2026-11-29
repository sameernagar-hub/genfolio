# How I built it

[← Wiki home](Home.md)

## Stack

| Part | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19 | Server-rendered page plus an API route for the AI, in one service |
| Styling | Tailwind CSS v4 | Design tokens on `:root`, light and dark themes from the same variables |
| Motion | Motion | Reveals, counters and rings, all off under `prefers-reduced-motion` |
| AI | Gemini 2.5 Flash and Groq (`gpt-oss-120b`) | Two providers, so one failing doesn't take the chat down |
| Hosting | Render, one Node web service | `output: "standalone"`, page revalidated hourly |
| Tests | Node's built-in test runner | No test framework to maintain |

## The content graph

The site has no CMS and no database. My career is in `src/content/`:

```
person.ts      who I am, headline, stats, starter questions
roles.ts       jobs, each highlight tagged with skill ids
projects.ts    projects, each pointing at skills, a role, an award
saayam.ts      my GenAI leadership record: stats, case studies, claims with receipts
skills.ts      the skill list
principles.ts  how I build, each principle pointing at proof
research.ts    degrees, thesis, papers
```

`graph.ts` joins them. It:

1. **validates** every id reference when it's imported, so a typo fails the build;
2. **computes backlinks**, so a highlight tagged `kafka` automatically becomes Kafka evidence in the skill graph;
3. **serializes the whole graph** into the plain-text profile the AI reads.

Nothing is typed twice. Changing a fact in one file changes the page, the skill graph and the AI together.

## The page

One long page, built for a recruiter's first ten seconds:

- a sticky identity column: status, location, work authorization, resume;
- **About**, then **Leadership** (the Saayam For All record), then principles, projects, experience, skills, research, a live GitHub feed and contact;
- numbers that count up when they scroll into view, but render as real numbers in the server HTML for crawlers and link previews;
- a command menu (⌘K), dark and light themes, an Open Graph card, a sitemap and security headers.

The Leadership section is the one I'm proudest of: six numbers that each link to a GitHub search, a radius-of-impact map, four problem → action → outcome case studies, and the programs I scoped.

## Deploy

`git push` to `main` → GitHub Actions runs tests, typecheck and build → Render builds and serves it. One problem worth knowing: Render sets `HOSTNAME` to the container name, and the Next.js standalone server listens on it, so the proxy returned 502s. [`scripts/start.mjs`](../../scripts/start.mjs) now always binds `0.0.0.0`.

Next: [How my AI knows me →](How-My-AI-Knows-Me.md)
