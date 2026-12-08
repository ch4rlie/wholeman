# Content pillar foundation — design

**Date:** 2026-12-08
**Status:** approved design, pending implementation plan

## Problem

WholeMan has seven hand-built static pages and no content infrastructure: no MDX
pipeline, no `sitemap.ts`, no `robots.ts`, no keyword research, no record of what
has been tried. The goal is to publish a lot of content, organised into pillars,
and to win search demand around men's circles.

Publishing before the foundation exists produces the three classic failures:
optimising for traffic nobody can convert, making claims that turn out to be
false, and re-proposing ideas that already failed because nobody wrote them down.

This spec covers the foundation. It deliberately stops short of the publishing
pipeline.

## Business metric

**Qualified `/apply` enquiries from men in the target profile.**

Raw traffic is never the metric. A thousand sessions from men looking for a
therapist is a cost, not a result: it burns owner time on replies that go
nowhere and teaches us nothing about the content that works.

## Locked decisions

These are settled. Later sessions do not relitigate them.

| Decision | Value | Consequence |
|---|---|---|
| Metric | Qualified `/apply` enquiries | Traffic reports alone never justify a change |
| Authority basis | Lived experience only — no certifications, no clinical training | Content may never imply clinical competence; enforced in the build (§ Guardrails) |
| Commercial hub | The existing `/circles` page | No second men's-circles page is ever created |
| Pillar count | Four | A fifth requires evidence from the log, not enthusiasm |
| URL scheme | Pillar hubs at root, spokes nested one level | Permanent once indexed |
| Interlinking | Generated from front matter | Hand-written cross-links are forbidden |
| Stack | Next.js on Vercel, published by git push | `verify_live.sh` is rewritten against this stack |
| Keyword-data budget | Free sources only (autocomplete, SERP teardown, Search Console) | Every volume figure is labelled an estimate |
| Review model | Publish, then correct from a review queue | Owner time is the scarcest input |

## Audience targeting

### Attract

- The man alone inside a failing marriage or relationship
- The lonely man with no close friendships
- The "nice guy" — resentful, boundaryless, performing agreeableness
- The man in personal crisis
- The man waking up to the fact that his life is not his own

### Repel (negative targeting)

These are not people to be turned away if they arrive; they are **searches we do
not compete for**, because peer support is the wrong answer for them and the
enquiries cost owner time without serving anyone.

- Acute crisis and suicidality
- Therapy, counselling and clinical treatment seekers
- Court-mandated attendance and anger-management requirements
- Under-18s
- Couples counselling as a service

The repel list is enforced mechanically, not by good intentions. See § Guardrails.

## Architecture

### The hub

`/circles` — already live, already indexed. It becomes the commercial hub and is
optimised for `men's circle online`, `men's group online`, `men's support group`.

A new `/mens-circles` page is **not** created. Two pages targeting the same
intent split the signal and compete with each other.

### The four pain pillars

| Pillar hub | The searcher | Archetypes it owns | Example spokes |
|---|---|---|---|
| `/nice-guy` | Resentful, no boundaries, says yes and hates himself for it | Nice Guy, People Pleaser, Chameleon, Rescuer, Victim | nice guy syndrome in men; why being nice isn't working; people-pleasing recovery |
| `/marriage-crisis` | His marriage is failing and he has lost himself inside it | Controller, Stoic, Protector | wife says I'm emotionally unavailable; who am I outside my marriage |
| `/no-close-friends` | No one to call. Isolated by design and ashamed of it | Lone Wolf, Avoider | men with no friends; making real friends in your forties |
| `/empty-after-success` | Got the things, feels nothing | Performer, Perfectionist | successful but miserable; achieved everything and feel empty |

### The archetypes are the spoke inventory

`lib/site.ts` (`survival`) already defines **twelve** archetypes, each with a
`belief` line: Nice Guy, People Pleaser, Lone Wolf, Performer, Chameleon,
Controller, Stoic, Rescuer, Protector, Perfectionist, Victim, Avoider. The table
above assigns all twelve to a pillar, with no archetype left unmapped and none
assigned twice.

This matters more than it looks. Each archetype is a man describing himself in
his own words, and each `belief` line is already the emotional core of a page.
That gives **twelve first spokes that need no new strategy work** — three to five
per pillar, enough to make every pillar hub non-thin on day one. The site's own
language is the pillar language; nothing new is invented.

A spoke per archetype is the starting inventory, not a limit. Search demand will
justify spokes that map to no archetype, and those are added through the normal
pipeline.

**"Awakening" is not a pillar.** It is the destination rather than the pain, so
nobody searches for it while hurting. It earns its place as spokes inside the
other four.

### URLs

- Pillar hub: `/nice-guy`
- Spoke: `/nice-guy/people-pleasing-recovery`

Root-level hubs signal four site-level topics rather than burying everything
under a generic `/guides/` prefix. The tradeoff is a busier root namespace
alongside `/about`, `/coaching`, `/podcast`, `/apply`, `/thanks`, `/circles`.

**This is the one decision that cannot be revisited.** URLs are permanent once
Google has indexed them.

### Interlinking

Every spoke declares its pillar in front matter. From that single relationship
the build generates:

- a link up to the pillar hub
- links across to two sibling spokes
- a link into `/circles`

Pillar hubs link to `/circles` and `/apply`. No cross-link is ever written by
hand — hand-maintained link sets rot the moment the fifth page ships.

## Skill pack installation

The `seo-aeo-skill-pack` developed on socalprerunner is copied from
`/home/charlie/socalprerunner/docs/seo-aeo-skill-pack/` into `.claude/skills/`
(the directory does not yet exist). Three of the five need real adaptation.

| Skill | Adaptation |
|---|---|
| `seo-foundation` | Run once to produce `docs/seo-plan.md` and `docs/seo-log.md` |
| `content-guardrails` | Rewritten. Its `examples/policy.test.ts` becomes a real Vitest test in this repo |
| `ship-page` | `verify_live.sh` rewritten: it assumes WordPress + Yoast |
| `ai-visibility` | Installed unchanged |
| `search-console-read` | Installed unchanged; dormant until Search Console has data |

Dropped: `shopify_catalog.py`, `pdf_text.py`. No catalog, no spec sheets.

### `verify_live.sh` rewrite

The shipped script checks WordPress and Yoast output. Against Next.js on Vercel
it checks, for a given slug:

1. HTTP 200
2. `<title>`, meta description and canonical present and non-empty
3. any JSON-LD block parses as valid JSON
4. a link to `/circles` is present
5. a link to `/apply` is present
6. the slug appears in `/sitemap.xml`

### Living documents

- `docs/seo-plan.md` — current state, what is proven, **what is disproven with
  its evidence**, the ledger (every change with a hypothesis, a metric and a read
  date), a ranked pipeline, the owner's queue, house rules, ops.
- `docs/seo-log.md` — append-only dated session entries, including self-caught
  errors.

The disproven section is the point of the whole document. Without it, a session
six weeks from now re-proposes an idea that has already failed.

### Search Console setup (in scope)

**There is no Search Console property yet.** This is pulled into scope rather
than deferred to the measurement cycle, for one reason: Search Console collects
no retroactive data. Every week without a property is a week of query data that
cannot be recovered later.

Verification route, given current access:

- The domain already carries a `google-site-verification` TXT record from
  Workspace setup, and DNS runs on Google Cloud DNS
  (`ns-cloud-c{1..4}.googledomains.com`). That token verifies ownership for
  whichever Google account generated it — the Workspace owner's, not Charlie's.
  Charlie has no admin or DNS access, so **the DNS / Domain-property route is
  blocked.**
- **Chosen route: a URL-prefix property for `https://wholeman.org/`, verified by
  HTML meta tag.** Next.js supports this natively through
  `metadata.verification.google` in `app/layout.tsx`, so it is a one-line change
  deployed by git push. No admin access and no DNS edit required.
- Limitation accepted: a URL-prefix property does not cover `www.` or `http://`
  variants. The site's canonical is non-www, so this costs nothing. If DNS
  access arrives later, a Domain property can be added alongside.

`gsc_read.py` additionally needs a service account granted access to the
property. That is recorded in the plan's ops section and is not needed until
there is data to read.

### Consequence: the first months are blind

With no historical data, the `search-console-read` cycle has nothing to read for
roughly the first quarter. The plan must therefore judge early work on
**indexing and crawl coverage**, not on clicks or CTR, and must not churn young
pages on the basis of sparse data. Ledger rows written now get read dates in
2027, not in January.

### Bing Webmaster Tools

Added at the same time. Bing can import verified properties straight from Search
Console, so it costs one extra step. It matters disproportionately here because
several AI assistants ground their answers in Bing's index, which is the
`ai-visibility` play.

## Guardrails

Men in crisis searching for help is YMYL territory. The authority basis is lived
experience and nothing else, so the real risk is not ranking badly — it is a page
that *implies* clinical training.

A Vitest test (the repo already runs Vitest; `npm test` is `vitest run`) fails on
the four rules below.

**Scan targets at this stage:** `lib/site.ts` and the `app/**/page.tsx` files.
MDX content files do not exist yet — they arrive with the publishing pipeline
(§ Out of scope). The test reads its target list from a single exported constant
so that the pipeline spec extends the glob rather than rewriting the test.

The rules:

**1. Clinical self-description.** Hard-banned everywhere, with no allowlist
escape: `trained facilitator`, `clinically proven`, `evidence-based`,
`we diagnose`, `we treat`, `our therapists`, `professionally trained`,
`certified facilitator`. The list is explicit rather than a judgement call, so
the test result never depends on interpretation.

**2. Context-sensitive clinical vocabulary.** `licensed`, `therapy`,
`counseling`, `treatment` are banned *as self-description* but are legitimate and
necessary when referring someone out.

This distinction has to be mechanical, because the existing copy already depends
on it: `lib/site.ts:343`, `:349` and `:356` correctly say "contact a licensed
professional or 988". A naive banned-substring test would fail on the site's own
safety copy.

The mechanism: an **allowlist of exact approved sentences** is stripped from the
text before the banned-phrase scan runs. Approved referral language is therefore
invisible to the scanner, and any *new* use of the vocabulary fails. The
allowlist is explicit and small, so adding to it is a deliberate act.

**3. Repel magnets.** Phrasing that would rank for suicidal ideation,
court-mandated anger management, or couples counselling. Cheaper to keep out of
titles and headings than to handle the enquiries.

**4. Required elements.** Every pillar and spoke page carries the crisis-resources
line and the "this is not therapy" line, or the test fails. The site-wide footer
disclaimer (`lib/site.ts:356`, rendered in `components/Footer.tsx:14`) already
covers existing pages; new content pages must not rely on it alone, because a
reader arriving from search on a spoke page may never scroll to the footer.

### Existing violation to fix

[`lib/site.ts:108`](../../../lib/site.ts) publishes:

> "A circle is a small group of men (6 to 8) who meet regularly with a **trained
> facilitator**."

This is unsupportable on a lived-experience-only basis. Replacement:

> "A circle is a small group of men (6 to 8) who meet regularly with a
> facilitator who has done the work himself."

True, and stronger copy than the original.

## Technical SEO primitives

Both are missing and both block everything downstream:

- `app/robots.ts` — allow all, point at the sitemap.
- `app/sitemap.ts` — the seven existing routes now, extended by the content
  pipeline later.

`app/layout.tsx` already sets `metadataBase`, titles, canonical and OpenGraph
correctly, so no change is needed there. The `metadata.keywords` array carries no
ranking weight; it is harmless and left alone.

## Testing

| What | How |
|---|---|
| Guardrails | Vitest, fails the build on any violation |
| Allowlist correctness | A test asserting the existing crisis copy passes, so the allowlist mechanism cannot silently break |
| `sitemap.ts` / `robots.ts` | Unit tests asserting every current route appears exactly once |
| Published pages | `verify_live.sh <slug>` after each deploy |

A `typecheck` script (`tsc --noEmit`) is added to `package.json`. No npm script
currently runs the type checker, which is how a type error reached `main`
earlier in this session.

## The publishing pipeline

This was originally scoped out, on the grounds that building a content engine
before the content model is decided means building it twice. That condition is
now satisfied: URLs, pillar/spoke relationships, interlinking rules and
guardrails are all locked above. The pipeline is therefore in scope.

### Content as data, not as routes

`@next/mdx` can make `.mdx` files act as pages directly. **That is not the
approach here.** File-per-route gives no single place to compute interlinks or
the sitemap, so both would end up hand-maintained — exactly what the
interlinking decision forbids.

Instead, content is data that routes consume:

```
content/
  nice-guy/
    index.mdx                      → /nice-guy
    people-pleasing-recovery.mdx   → /nice-guy/people-pleasing-recovery
  marriage-crisis/
  no-close-friends/
  empty-after-success/
```

- `app/[pillar]/page.tsx` and `app/[pillar]/[spoke]/page.tsx` render them, with
  `generateStaticParams` driven by the content tree.
- Each MDX file exports typed metadata (title, description, pillar, archetype,
  summary, published date) rather than YAML front matter. Exports are
  type-checked by `tsc`; YAML is not.
- **One content registry module** is the single source for routes, interlinks,
  the sitemap, and the guardrails scan target list. Adding a file is the only
  authoring step; every link and sitemap entry follows from it.

Dependencies added: `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react`, `@types/mdx`.
`next.config.ts` is currently empty of options and gets the MDX plugin.

### Per-page requirements

Every pillar and spoke page renders: the generated interlink block, the
crisis-resources line, the "this is not therapy" line, canonical metadata, and
JSON-LD. These come from shared components, so the guardrails test checks the
content, not twelve copies of the boilerplate.

## Out of scope

1. **Measurement** — Search Console ingestion and the ledger read cycle. There
   is nothing to read until the property accumulates data, which given the
   property was created today means roughly Q1 2027.
2. **A fifth pillar, or spokes beyond the twelve archetypes.** Both need
   evidence from the log rather than enthusiasm.

## Order of work

The implementation plan sequences roughly as:

1. Guardrails test + the `lib/site.ts:108` reword, so nothing afterwards can
   ship an unsupportable claim.
2. `robots.ts`, `sitemap.ts`, `typecheck` script.
3. Skill pack installed and adapted; `docs/seo-plan.md` and `docs/seo-log.md`
   created.
4. MDX pipeline, content registry, pillar and spoke routes.
5. The four pillar hubs, then the twelve archetype spokes.
