# Genfolio wiki

I build AI that shows its receipts. Genfolio is my portfolio built the same way: every claim links to its proof, and an AI answers questions about my work using only that proof.

**Live:** [genfolio-i7bx.onrender.com](https://genfolio-i7bx.onrender.com) · **Code:** [sameernagar-hub/genfolio](https://github.com/sameernagar-hub/genfolio)

## Pages

1. [The idea](The-Idea.md): why I built a Genfolio instead of a portfolio
2. [How I built it](How-I-Built-Genfolio.md): stack, content graph, design, deploy
3. [How my AI knows me](How-My-AI-Knows-Me.md): grounding, the evidence record, verification and confidence
4. [Guardrails](Guardrails.md): what keeps the AI honest, kind and on topic
5. [AI meets the portfolio](AI-Meets-The-Portfolio.md): what AI adds to a classic portfolio, and what it doesn't replace
6. [Keeping it true](Keeping-It-True.md): how facts get added, dated and tested

## The short version

My career lives in a few TypeScript files: roles, projects, skills, research, and my leadership record at Saayam For All. Those files are a graph: a highlight points at skills, a project points at a role, a claim points at a PR. Two things read the graph:

- **the page**, for people who skim, and
- **the AI**, for people who ask.

Both read the same files, so they can't disagree. And because every node points at something public, anyone can check what they read.
