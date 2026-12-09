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

## 2026-12-09 — `/marriage-crisis` hub and first spoke

First pages shipped through the `ship-page` gates rather than as part of the
foundation work.

**Gate 1 — SERP test.** Four searches: "my wife says I'm emotionally
unavailable", "I lost myself in my marriage man who am I anymore", "men's group
for men struggling in their marriage", "feeling alone in my marriage husband
nobody to talk to".

- **AI Overview status: unknown.** Not checked live on Google. These are
  informational queries, which the skill notes are the likeliest to carry an
  AIO, so treat the hub as an AIO bet rather than a clean win. Recorded as
  unknown instead of assumed, because nobody looked.
- The finding that shaped both pages: **the SERP for this pain is written to
  women about men.** Page one for the emotionally-unavailable query is Calm,
  Healthline, Psychology Today, BetterHelp, GoodTherapy, ChoosingTherapy,
  Bustle, AOL and Yahoo, nearly all addressed to the partner — how to cope with
  him, signs he will not change, how to protect yourself. The identity-loss
  query returns YourTango and Marriage.com pieces aimed at wives and mothers.
  GoodTherapy has one short passage addressed to the man himself; that is why
  the page says "almost nothing" and not "nothing".
- Commercial query check: "men's group for men struggling in their marriage" is
  owned by **Psychology Today's group directory** — clinically-led, local,
  priced per session ($20–50 where listed). An online, non-clinical, peer-led
  circle is barely represented, which is the opening, and is also the thing the
  guardrail exists to stop us overstating.
- Demand evidence, not just publisher guesses: men posting this themselves on
  Beyond Blue forums and Good Men Project.

**Gate 3 — first-party.** The Stoic archetype in `lib/site.ts` is a near-exact
transcript of the top query: "Showing emotion is weakness", "You shut down
during conflict", "You don't know how to express what you feel", "You say 'I'm
fine' even when you're not". The spoke is built on that language rather than on
anything invented for it. No cannibalisation risk — one incidental mention of
marriage existed anywhere on the site.

**Gate 6 — self-caught errors.** Three overstatements of strength, all mine, all
caught by re-reading claims against what the searches actually showed:

- "the top results are written for wives and mothers" → "most of the top
  results". Good Men Project's piece is written by a man about himself.
- "Most men in this position are running one of three patterns" → "often". The
  prevalence claim was unsupportable; nothing measures it.
- "Most men in this position have no one" → "Many". Same problem.

Also cut "None of them are disorders", which was reaching for clinical authority
to deny a clinical claim — the guardrail's vocabulary list did not catch it
because it is phrased as a negation, which is worth remembering as a gap.

**Gate 7 — no diagram.** The definitive fact here is a fact about who the search
results address, which is a claim about a SERP, not a dataset a reader needs
plotted. A diagram would have been decoration. Skipped deliberately, not
overlooked.

**Slug deviation, recorded because URLs are permanent.** The published
convention is archetype-named spoke slugs (`the-nice-guy`). This spoke is
`emotionally-unavailable`, not `the-stoic`, because nobody searches "stoic" and
the slug cannot be changed later. The archetype is still declared in `meta`, so
the mapping is intact; only the URL follows the query. Expect future spokes to
split the same way whenever the archetype label is not also the search term.

**Verification.** 145 tests, `tsc --noEmit` clean, `next build` green. Both
routes generated from nothing but adding two files — no route, interlink or
sitemap edit — which is the registry design working as intended. Built HTML
confirms `CollectionPage` on the hub, `Article` on the spoke, one `/apply` and
two `/circles` links on each, hub-to-spoke and spoke-to-hub links derived, and
988 present on both. `verify_live.sh` still to run once Vercel has deployed.
