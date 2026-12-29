<div align="center">

# Genfolio

**My portfolio, with an AI you can interview and evidence you can open.**

[**Live**](https://genfolio-i7bx.onrender.com) · [**Wiki**](https://github.com/sameernagar-hub/genfolio/wiki) · [The problem](https://github.com/sameernagar-hub/genfolio/wiki/The-Problem) · [How it works](https://github.com/sameernagar-hub/genfolio/wiki/How-It-Works)

[![ci](https://github.com/sameernagar-hub/genfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/sameernagar-hub/genfolio/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black)
![MIT](https://img.shields.io/badge/license-MIT-blue)

<a href="https://genfolio-i7bx.onrender.com"><img src="docs/preview.png" alt="Genfolio" width="760"/></a>

</div>

## The problem

Some engineers' best work is real but invisible: reviews and merges in an organization's repo, commits on a branch the contribution graph ignores, hackathon wins in a teammate's account. A reader gets a minute and a resume that says "led a team". More and more, they ask an AI to check it, and the AI has nothing to check.

## The fix

| | |
|---|---|
| **Evidence** | Public work links to its PR, repo, demo or paper. Anything from the resume alone says so. |
| **Interview** | Ask the AI a question. The matching pull requests and projects appear beside its answer, and every answer keeps its own tab. |
| **Match** | Paste a job description and see each named skill beside the work behind it, gaps included. |
| **Verify** | "Verify this" returns each claim's confidence and its proof. |
| **One source** | The page and the AI read the same files, and tests check that the numbers agree. |

## Try it

Open the [live site](https://genfolio-i7bx.onrender.com) → **Ask my AI** → *"Verify his Saayam For All leadership claims."*

The Saayam totals are listed pull request by pull request in [docs/SAAYAM_RECORD.md](docs/SAAYAM_RECORD.md).

## Run it

```bash
npm install && npm run dev
```

Everything else, from the content graph and the AI to guardrails, deploy and building your own, is in the **[wiki](https://github.com/sameernagar-hub/genfolio/wiki)**.

<sub>Built by [Sameer Nagar](https://github.com/sameernagar-hub). MIT.</sub>
