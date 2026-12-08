# SEO log

Append-only. Newest last. Include self-caught errors.

## 2026-12-08 — foundation

- Four pain pillars locked: `nice-guy`, `marriage-crisis`, `no-close-friends`,
  `empty-after-success`. `/circles` is the commercial hub; no second
  men's-circles page will be created.
- All twelve `siteConfig.survival` archetypes mapped to exactly one pillar,
  giving the starting spoke inventory.
- Guardrails test added. It caught one live violation: `lib/site.ts` claimed a
  "trained facilitator", which is unsupportable on a lived-experience-only
  authority basis. Reworded.
- Search Console domain property created 2026-12-08; DNS TXT verification not
  yet confirmed — a DNS query that day returned only the older Google Workspace
  token, not the new `google-site-verification` value, so this needs
  re-checking. When the record is re-added it must be an additional value on the
  existing `wholeman.org` TXT record set, never a replacement, or Workspace mail
  verification breaks. No historical data exists either way, so early work is
  judged on indexing and crawl coverage, not clicks. First meaningful read:
  Q1 2027.
- SEO/AEO skill pack installed into `.claude/skills/` (five skills) and adapted:
  `verify_live.sh` rewritten for Next.js on Vercel, `shopify_catalog.py` and
  `pdf_text.py` dropped (no catalog, no spec sheets). Self-caught: the pack's
  `content-guardrails/examples/policy.test.ts` is example documentation, but
  Vitest collected it and the run failed on an unresolvable import. Fixed by
  excluding `.claude/**` in `vitest.config.mts` rather than by deleting the
  example.
- Published: `/nice-guy`, `/nice-guy/the-nice-guy`.
