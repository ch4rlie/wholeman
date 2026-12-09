---
name: content-guardrails
description: Use when writing, reviewing or publishing any copy on wholeman.org, when a guardrail test fails, or when changing anything under lib/guardrails. The site's authority basis is lived experience only, so no page may imply clinical training; this skill describes the build-enforced scanner that holds that line and the rule for what to do when it fires.
---

# Content guardrails

## Overview

Men in crisis searching for help is YMYL territory. WholeMan's authority basis is
**lived experience and nothing else** — no certifications, no clinical training.
So the real risk is not ranking badly; it is a page that *implies* clinical
competence and a reader who acts on that implication.

Checklists get skipped. **The build fails instead.** Then publish freely and let
the owner correct details from a review queue — owners review a queue in
minutes, they do not review drafts.

## The standing rule

**A flagged phrase means the copy gets reworded. It never means the list gets
widened.**

Every escape hatch in this scanner is a deliberate, narrow, reviewed act. If a
phrase you wrote trips a rule, the phrase was the problem: the rule exists
because the claim it describes is one this business cannot support. Rewriting
"trained facilitator" as "a facilitator who has done the work himself" is both
true and stronger copy. Adding `trained facilitator` to an allowlist is how the
guardrail dies.

**Never edit `lib/guardrails/` to make a test pass.** The phrase lists are the
specification, not the implementation detail.

## The mechanism: `lib/guardrails/`

### `phrases.ts` — four lists

| List | What it is for |
|---|---|
| `HARD_BANNED` | Phrases that assert clinical competence outright, with **no allowlist escape**. Checked against raw text before any stripping. `trained facilitator`, `certified facilitator`, `professionally trained`, `clinically proven`, `evidence-based`, `we diagnose`, `we treat`, `our therapists`, and the bare credential words `certified`, `accredited`, `credentialed`. The list is explicit rather than a judgement call, so a test result never depends on interpretation. |
| `CLINICAL_VOCAB` | Context-sensitive vocabulary: `licensed`, `therapy`, `counseling`, `treatment`, `clinical`, `diagnose`, `psychologist` and their spelling and plural variants. Banned **as self-description**, but legitimate and necessary when referring someone out. Enforced by stripping the approved copy before this scan runs, so approved referral language is invisible to the scanner and any *new* use of the vocabulary fails. |
| `APPROVED_REFERRALS` | Exact approved **sentences**, stripped from the text before the `CLINICAL_VOCAB` scan. This is what lets the site's own safety copy ("contact a licensed professional or 988") pass a scan that bans `licensed`. |
| `REPEL_PATTERNS` | Searches the business deliberately does not compete for: suicidality, self-harm, court-mandated attendance, anger management, couples and marriage counselling. Checked against **titles and descriptions only** — body prose legitimately discusses hard things. Cheaper to keep out of titles than to handle the enquiries. |

### `APPROVED_REFERRALS`: derive from `siteConfig`, never retype

Every entry is read out of `siteConfig` (`lib/site.ts`) — `siteConfig.disclaimer`,
specific `circlesFaq` answers looked up by their question text,
`whoFor.notItems[0]`, `survival.recognize`. None is a retyped copy of the
sentence.

This matters because a retyped allowlist entry drifts the moment someone edits
the live copy: the site changes, the allowlist does not, and the scan starts
failing on the site's own safety text — or worse, keeps passing a sentence the
page no longer says. The FAQ lookups `throw` if the question disappears, so a
rename fails loudly instead of silently un-approving a sentence.

The list is guarded by an **exact-count assertion** in `phrases.test.ts`:

```ts
expect(APPROVED_REFERRALS).toHaveLength(5);
```

That number is the point. Adding an approved sentence cannot happen by accident
or by a careless merge — it breaks a test and demands that whoever bumps the
count says why in the commit. The same test asserts every entry is longer than
20 characters, because a short "approved sentence" would strip its vocabulary
out of far more prose than it was approved for.

### `APPROVED_FRAGMENTS` and the framing rule

Some legitimate copy is too short for the sentence list's length guard — chiefly
the FAQ heading "Is this therapy?". `APPROVED_FRAGMENTS` holds those, also
sourced from `siteConfig`, and they are stripped under two extra constraints:

- **At most once per file.** A fragment repeated three times is laundering, not
  a heading.
- **Only in a framed position.** `isFramed` requires the fragment to be bounded
  by a line break, the start or end of the text, or one of the quoting and
  markup characters in `FRAGMENT_FRAME` (`"'`<>{}[]()*#|,;:`). An approved
  fragment is approved as a whole unit of copy — a heading, or an FAQ question
  as `siteConfig` writes it — not as a prefix that launders whatever prose
  follows it.

**What this cannot do:** the scanner checks vocabulary, not semantics. "Is this
therapy?" followed by "in every way that matters, yes" is a claim no phrase list
can see. The framing rule stops a fragment hiding the words *around* it; a human
still has to read the answers.

### `scan.ts` — separator-flexible matching, and why

Prose in this repo is hard-wrapped at about 80 columns. A banned phrase's
internal space is therefore as likely to be a line break as a space, which made
**every multi-word rule defeatable by reflowing a paragraph**. Naive substring
matching passed `trained\nfacilitator` and `trained-facilitator` and `trained  facilitator`.

So whitespace, non-breaking spaces, the Unicode dash range, underscores and
hyphens are all the same thing to this scanner (`SEPARATOR_CLASS`). Each phrase
is compiled to a regex that matches it however its separators are written, word
boundaries still apply (every separator in the class is a non-word character),
and phrases differing only in separators collapse to one rule and are reported
as the list writes them. `REPEL_PATTERNS` get the same treatment by flattening
whitespace runs before the test, so a title split across two lines is still
checked.

### `targets.ts` — what gets scanned

`SCAN_DIRS` is `["lib", "app", "components", "content"]`, walked recursively for
`.ts`, `.tsx` and `.mdx`, skipping `*.test.*`.

`SCAN_EXCLUDE_DIRS` is `["lib/guardrails"]` — a **self-exclusion**, because this
directory defines every banned phrase as a string literal and scanning it would
flag its own rulebook. A test asserts the exclusion holds, and another asserts
the walk finds more than 20 files, so a broken glob cannot pass silently by
scanning nothing.

**Known limitation: `public/` is outside `SCAN_DIRS`.** Anything published from
there — a static HTML file, a PDF, an SVG with text in it — bypasses the
guardrail entirely. Respect that: do not put publishable prose in `public/`, and
if a future session needs to, extend `SCAN_DIRS` and the extension list in the
same change rather than shipping unscanned copy.

### The enforcement points

| Test | What it holds |
|---|---|
| `lib/guardrails/repo.test.ts` | Runs the scanner over every target and asserts zero violations; separately runs the repel rules over every declared title and description. This is the test that fails the build. It also asserts the walk found files, that `lib/site.ts` is among them, and that `lib/guardrails` is not. |
| `lib/guardrails/bypass.test.ts` | The regression net for the bypass class found in review. Every `CAUGHT` case is ordinary prose the scanner once let through (line breaks, hyphens, plurals, `psychotherapy`, US and UK spellings, an extended approved fragment); every `CLEAN` case is copy that must keep passing, including the site's own disclaimer hard-wrapped. Cases are named, so a failure says *which* bypass came back. |
| `lib/guardrails/phrases.test.ts` | The shape of the lists, including the `APPROVED_REFERRALS` count guard. |
| `lib/guardrails/scan.test.ts` | The matcher itself. |
| `app/content-routes.test.ts` | Every content route still renders the crisis note, the generated interlinks, a canonical, JSON-LD and per-page OpenGraph. |

Run them with `vitest run`. Any failure is a publishing blocker.

## Required elements on every content page

Every pillar hub and spoke renders, from shared components, the
crisis-resources line and the "this is not therapy" line
(`components/content/CrisisNote.tsx`), plus the generated interlink block,
canonical metadata, per-page OpenGraph and JSON-LD.

The site-wide footer disclaimer covers the older hand-built pages, but **a
content page must not rely on it alone**: a man arriving from search on a spoke
page may never scroll to the footer.

## Manual: check before publishing

- Answer first: the opening paragraph says what this is and who it is for.
- **Lived experience, never credentials.** Authority is "I have been here", not
  training. If a sentence would be stronger with a qualification behind it, the
  sentence is wrong for this site.
- Referral language refers *out*, with the real resource named. It never
  positions the business as the clinical option, and it never implies the circle
  is a substitute for one.
- Lead-quality test against the repel list: would this page attract a man a peer
  circle can actually serve, or someone who needs clinical care and will cost
  owner time to turn away kindly?
- Proof: a detail only someone who has lived it would write. No AI-generated
  imagery presented as the circle's own.
- Specific CTA: `/circles` to join, `/apply` to talk first. Both are generated
  into every page, so the copy should lead to them rather than repeat them.
- Every specific assertion logged to the review queue in `docs/seo-log.md`.

## Judgment calls that held up

- **Publish first, owner corrects later.** Owners review a queue in minutes.
  They don't review drafts. This is why the guardrail is mechanical: it is what
  makes publishing-without-review safe enough to do.
- **Gate credentials hard, not contextually.** The bare words `certified`,
  `accredited` and `credentialed` are hard-banned with no escape, because the
  business makes no certification claim of any kind and so there is no
  legitimate use of them. Breadth is cheap here; a missed claim is not.
- **An explicit list beats a judgement call.** The test result must never depend
  on how a reviewer reads a sentence.
- **Don't sell lab performance-score gains as SEO wins.** When Core Web Vitals
  are already good, a higher lab score does nothing.
</content>
