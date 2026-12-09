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

## 2026-12-08 — review findings fixed

- `verify_live.sh`: the JSON-LD extraction used two greedy `.*` against a
  document Next.js serves on ~19 lines with 22 `</script` closers, so it
  captured ~3 KB of React flight data and reported invalid JSON-LD on pages
  whose JSON-LD was fine. A check that always fails trains the operator to
  ignore it. Replaced with a `type="application/ld+json">[^<]*` capture, proven
  against the prerendered HTML for both page types. Also added `-L` (a 308
  would have failed the status check) and `grep -qF` for the sitemap lookup.
- Spec contradiction resolved: § Interlinking gave a spoke no `/apply` link
  while § `verify_live.sh` required one, and the script had simply dropped the
  check. Resolved for the reader — `/apply` is now generated onto every spoke,
  last, and the script checks it.
- Pillar hubs render `CollectionPage` JSON-LD listing their spokes; the
  script's JSON-LD check is now required rather than skipped on hubs.
- Both content routes now set per-page OpenGraph. They had been inheriting the
  homepage's `og:title`/`og:description`/`og:url` from `app/layout.tsx`, so
  every shared content URL rendered the homepage card with `og:url` pointing at
  `/` and fighting the page's own canonical. `app/layout.tsx` untouched.
- `content-guardrails/SKILL.md` rewritten for this project. As installed it
  described socalprerunner — a `GUARDED_CREDENTIALS` list in `src/config/site`,
  cheerio over `dist/**/*.html`, "no job too small" — and never mentioned
  `lib/guardrails/`. The skill is the mechanism meant to keep the guardrail
  alive across sessions, and it was pointing at the wrong one. The unrunnable
  `examples/policy.test.ts` is deleted (superseding the earlier decision to
  exclude it) and replaced by a pointer to the real tests. Noted in it that
  `public/` is outside `SCAN_DIRS` and so bypasses the guardrail.
- `ship-page/SKILL.md`: removed the WordPress draft workflow, the `SITE=` env
  var, the wrong script path, the hand-written interlinking step and the
  `llms.txt` requirement, and replaced the invented check list with the nine
  checks the script performs. No `llms.txt` exists or is generated; recorded as
  not implemented rather than quietly dropped.
