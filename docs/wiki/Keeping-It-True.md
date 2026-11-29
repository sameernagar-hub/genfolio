# Keeping it true

[← Wiki home](Home.md)

A portfolio built on receipts has one way to fail: the receipts go stale. This is how I keep them current.

## Adding a fact

1. Add it to the right file in `src/content/`, with ids pointing at skills, roles or projects.
2. If it's a claim someone might check, give it a receipt: a PR, issue, repo, live demo or paper.
3. Mark its confidence: `verified` if there's a public link, `resume` if not.
4. Run `npm test`. A dangling id or a verified claim without a receipt fails.

## Dating the numbers

Numbers that move, like the Saayam For All stats, carry an `asOf` date. The page shows it ("Counted from GitHub · Nov 28, 2026") and the AI repeats it, so no one reads an old count as a current one.

The Saayam numbers are counted from GitHub with the `gh` CLI:

| Number | How it's counted |
|---|---|
| PRs reviewed | `gh search prs --reviewed-by sameernagar-hub --owner saayam-for-all`, excluding my own |
| PRs merged | Merged PRs in `saayam-for-all/ai` where I'm the merger and not the author |
| Work items | Issues I opened in the org |
| Engineers reached | Distinct authors of PRs I reviewed, plus distinct authors of PRs that reference my issues |

## What CI checks on every push

- the content graph has no dangling references;
- every role and project backs at least one skill;
- every verified claim links to a public receipt;
- the AI's profile includes the key facts and no phone number;
- the guardrails refuse what they should, and only that;
- typecheck and production build pass.

## Last full review

**Nov 28, 2026:** all live links return 200, the releases are current, the Saayam record was recounted from GitHub, outdated test counts were replaced, and Next.js was updated to 16.4.6 to clear three security advisories.

[← Wiki home](Home.md)
