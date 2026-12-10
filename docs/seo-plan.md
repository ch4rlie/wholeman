# WholeMan — SEO Master Plan

> The single source of continuity. Sessions have no memory; this doc is how each one knows what's been tried, what worked and what not to repeat. Full history with evidence: `docs/seo-log.md`.

Source of the decisions below: `docs/superpowers/specs/2026-12-08-content-pillar-foundation-design.md`. Nothing in this plan is a guess. Where a fact is not yet known it says so in those words.

## How to use this doc

**At session start:** read §1–§4 before proposing anything. If an idea is in §3, it was tried or ruled out — don't re-propose it without new evidence.
**At session end:** update §1, §4, §5 and §8. Move anything disproven into §3 **with its evidence**. Append a dated entry to `docs/seo-log.md`.

## 1. Current state (updated 2026-12-08)

**Business metric:** qualified `/apply` enquiries from men in the target profile — never raw traffic, because a thousand sessions from men looking for a therapist is a cost, not a result.

**Traffic (trailing 28-day clicks):** none recorded. The Search Console property was created on 2026-12-08 and Search Console collects no retroactive data, so no clicks, impressions or query data exist yet. The first meaningful read is due Q1 2027.

**Status:**

- 🟢 Foundation shipped: build-enforced claims guardrails (`lib/guardrails/`), `app/robots.ts`, `app/sitemap.ts`, a `typecheck` script, the MDX content pipeline (`content/` → `lib/content/registry.ts` → `app/[pillar]/`), 116 tests passing and a green `next build`.
- 🟢 First pillar live: `/nice-guy` and `/nice-guy/the-nice-guy`.
- 🟡 Search Console: Domain property created 2026-12-08, **verification not yet confirmed** (see §10).
- 🟡 Bing Webmaster Tools: not yet created.
- 🔴 Measurement: nothing readable. Early work is judged on indexing and crawl coverage, not on clicks or CTR.

**Next actions, in order:**

1. Confirm the Search Console TXT verification resolves (owner task, §8).
2. Ship the three remaining pillar hubs through `ship-page` (§5).
3. Ship the eleven remaining archetype spokes, three to five per pillar, so no pillar hub is thin (§5).

## 2. What's proven to work (evidence-backed)

Almost nothing, and saying so is the point. The pipeline is proven to *work*; no claim about rankings, traffic or conversion has any evidence behind it yet.

| Pattern | Evidence | Source |
|---|---|---|
| Content as data, not file-per-route | One registry computes routes, interlinks and the sitemap; adding an MDX file is the whole authoring step, verified by `lib/content/registry.test.ts` and `app/sitemap.test.ts` | Tasks 1–11, this branch |
| Machine-enforced claims policy catches real violations | The guardrails test found a live unsupportable claim on its first run — `lib/site.ts` said "trained facilitator" — which no review pass had caught | `docs/seo-log.md`, 2026-12-08 |
| Generated interlinking | Each spoke declares its pillar; up-link, two siblings and the `/circles` link are derived (`lib/content/interlinks.ts`), so no cross-link rots | `lib/content/interlinks.test.ts` |

**Not proven, and not to be written as if it were:** that pain-pillar pages rank, that the archetype language matches how men search, that `/circles` converts search traffic, or that any keyword has volume. No keyword volume figure exists for this site; the keyword-data budget is free sources only, and every volume figure is labelled an estimate.

## 3. What's disproven or ruled out

### 3a. Disproven by measurement

Empty. No change has been measured yet, because the property has no data. This table is the most important one in the document: anything that fails gets a row here, with its evidence, so a session six weeks from now does not re-propose it.

| ❌ Don't | Why (with evidence) | Source |
|---|---|---|

### 3b. Ruled out by design (reasoning, not measurement)

These were decided in the design spec. They are not open questions.

| ❌ Don't | Why | Source |
|---|---|---|
| Create `/mens-circles` or any second men's-circles page | Two pages on the same intent split the signal and compete with each other. `/circles` is the only commercial hub | Spec § Architecture |
| Make "Awakening" a pillar | It is the destination, not the pain. Nobody searches for it while hurting. It lives as spokes inside the four pillars | Spec § Architecture |
| Add a fifth pillar, or spokes beyond the twelve archetypes, on enthusiasm | Both require evidence from the log | Spec § Out of scope |
| Let `.mdx` files be routes directly (`@next/mdx` page mode) | File-per-route leaves no single place to compute interlinks or the sitemap, so both end up hand-maintained — what the interlinking decision forbids | Spec § Content as data |
| Hand-write a cross-link between content pages | Hand-maintained link sets rot the moment the fifth page ships | Spec § Interlinking |
| Change a published URL | URLs are permanent once indexed. This is the one decision the spec says cannot be revisited | Spec § URLs |
| Recommend a change from analytics alone | Read the page first. Zero clicks often means the page already gives the honest answer, and that answer is "no" | Skill-pack principle |
| Churn a young page | New pages need months. Check indexing early, judge CTR late | Spec § Consequence: the first months are blind |

## 4. Ledger: every change and when to read it

Every row needs a hypothesis, a metric and a read date; without a read date nothing is ever judged. Slugs go in backticks so `gsc_read.py` can find them. No click forecasts — state the bet and when it gets read.

| Slug | Change | Hypothesis | Metric | Read date |
|---|---|---|---|---|
| `/marriage-crisis` | New pillar hub, shipped with one spoke so it is not thin on day one | The SERP for this pain is written almost entirely to wives about their husbands. A page addressed to the man himself has no editorial competitor, and that framing is the differentiator rather than the keyword | Impressions on queries containing "emotionally unavailable", "lost myself" or "alone in my marriage"; `/apply` enquiries attributed to the pillar | 2027-04-01 |
| `/marriage-crisis/emotionally-unavailable` | First spoke. Targets "my wife says I'm emotionally unavailable" | The man who was just told this searches the exact sentence and lands only on pages coaching the person who said it. Answering him directly wins the click even from a weak position | Position and CTR on that query and its variants | 2027-04-01 |

| `/marriage-crisis/need-to-control` | Second spoke. Targets "my wife says I'm controlling" | The SERP is mostly addressed to the partner, but unlike the other queries in this pillar some pages do speak to the man, so the gap is narrower. The bet is the framing: anxiety rather than dominance, paired with refusing to let that excuse the effect | Position and CTR on "controlling husband" variants; whether the page attracts the wrong audience, read as `/apply` enquiries that have to be turned away | 2027-04-01 |
| `/marriage-crisis/cant-open-up` | Third spoke. Targets "can't open up to my wife" and humour-as-deflection | Weakest competitive position in the pillar: Mensline, Good Men Project and Simply Psychology already address men directly here. Ranking is not the bet — pillar depth and the internal link to the hub are | Impressions, and whether the hub's own position improves once the pillar has three spokes | 2027-04-01 |

| `/nice-guy/people-pleasing` | Fourth spoke | Head term is unwinnable (NPR, Psychology Today, Calm, Mel Robbins). The bet is the male-framed long tail, and that the pushback men get for setting boundaries is a thing nobody writes about | Impressions on male-qualified people-pleasing queries | 2027-04-01 |
| `/nice-guy/different-with-everyone` | Fifth spoke | SERP sits next to clinical identity content, so the bet is the non-clinical framing: adapting is normal, losing the unadapted version is the problem | Position on "different person with different people" variants | 2027-04-01 |
| `/nice-guy/fixing-everyone` | Sixth spoke | "Savior complex" is owned by Healthline and Cleveland Clinic and is not winnable. Targets the behaviour, not the label | Impressions on fixing/rescuing phrasings rather than the label | 2027-04-01 |
| `/nice-guy/feeling-powerless` | Seventh spoke | The whole SERP shames the reader ("warning signs", "disheartening things men say"). A page that does not shame is the entire differentiator | Position, and time on page as a weak proxy for whether the tone lands | 2027-04-01 |
| `/nice-guy` + `/nice-guy/the-nice-guy` | Rewrote both from 228 and 184 words to 586 and 621, and de-duplicated them | They were foundation scaffolding that never went through the ship-page gates, were the thinnest pages in a seven-page cluster, and shared most of their body — hub and spoke competing for one query | Whether the hub rather than the spoke ranks for the pillar term | 2027-04-01 |

| `/no-close-friends` | Final two pillar hubs, completing all four | The "male loneliness epidemic" framing is repeated everywhere and the best recent data does not support it. Leading with what the numbers actually say — and reframing to the claim every source does support, that men under-use the friends they have — is a differentiator no competitor is using | Impressions on "men with no close friends" and whether the data framing earns links | 2027-04-01 |
| `/no-close-friends/cant-ask-for-help` | Lone Wolf spoke | Self-reliance is the one pattern men get praised for, so nobody writes about its cost to the man running it | Position on help-seeking phrasings | 2027-04-01 |
| `/no-close-friends/numbing-out` | Avoider spoke | Treats busyness and overwork as the same mechanism as drinking and scrolling, which the respectable-anaesthetic framing lets us say and a clinical publisher cannot | Impressions across the numbing behaviours rather than one of them | 2027-04-01 |
| `/empty-after-success` | Fourth hub | SERP is coaching content and listicles with little editorial authority — the weakest page one in any of the four pillars. Best structural opportunity of the set | Position on "successful but empty" variants | 2027-04-01 |
| `/empty-after-success/never-enough` | Performer spoke | Contingent self-worth explains why the win wore off, which is the question these searchers actually have | Impressions on rest-guilt and never-enough phrasings | 2027-04-01 |
| `/empty-after-success/perfectionism` | Perfectionist spoke | The only topic in the set with real peer-reviewed research behind it, including a counterintuitive finding, so this page cites research where the others cannot | Whether citing research earns links the other spokes do not | 2027-04-01 |

The foundation work and the two pages published on 2026-12-08 are recorded in `docs/seo-log.md`. Read dates fall in 2027 because the property has no data before then; nothing above is judged in January.

## 5. Opportunity pipeline (ranked)

Everything here is produced through `ship-page`, which includes a live SERP and AI Overview check before writing. **No SERP or AI Overview status has been checked for any item below** — recording that status is the first gate of `ship-page`, and this plan does not pre-judge it.

### Explore — the three remaining pillar hubs (highest priority)

A pillar hub with no spokes is thin, so each hub ships with its spokes close behind.

| # | Route | The searcher | Content file |
|---|---|---|---|
| 1 | `/marriage-crisis` | His marriage is failing and he has lost himself inside it | published 2026-12-09 |
| 2 | `/no-close-friends` | No one to call. Isolated by design and ashamed of it | published 2026-12-10 |
| 3 | `/empty-after-success` | Got the things, feels nothing | published 2026-12-10 |

### Explore — the eleven remaining archetype spokes

All twelve `siteConfig.survival` archetypes are mapped to exactly one pillar, with none unmapped and none assigned twice. Each archetype's `belief` line is already the emotional core of a page, so these need no new strategy work. One archetype spoke is live (`/nice-guy/the-nice-guy`); the remaining eleven are below, grouped by pillar.

| Pillar | Archetype | Status |
|---|---|---|
| `/nice-guy` | The Nice Guy | published 2026-12-08 as `/nice-guy/the-nice-guy` |
| `/nice-guy` | The People Pleaser | published 2026-12-10 as `/nice-guy/people-pleasing` |
| `/nice-guy` | The Chameleon | published 2026-12-10 as `/nice-guy/different-with-everyone` |
| `/nice-guy` | The Rescuer | published 2026-12-10 as `/nice-guy/fixing-everyone` |
| `/nice-guy` | The Victim | published 2026-12-10 as `/nice-guy/feeling-powerless` |
| `/marriage-crisis` | The Controller | published 2026-12-10 as `/marriage-crisis/need-to-control` |
| `/marriage-crisis` | The Stoic | published 2026-12-09 as `/marriage-crisis/emotionally-unavailable` |
| `/marriage-crisis` | The Protector | published 2026-12-10 as `/marriage-crisis/cant-open-up` |
| `/no-close-friends` | The Lone Wolf | published 2026-12-10 as `/no-close-friends/cant-ask-for-help` |
| `/no-close-friends` | The Avoider | published 2026-12-10 as `/no-close-friends/numbing-out` |
| `/empty-after-success` | The Performer | published 2026-12-10 as `/empty-after-success/never-enough` |
| `/empty-after-success` | The Perfectionist | published 2026-12-10 as `/empty-after-success/perfectionism` |

Spoke slugs follow the published convention (`the-nice-guy` for "The Nice Guy"); the exact slug is fixed when the page ships, and is permanent afterwards.

Example spokes the spec names, for pillars where search demand may not match the archetype label: nice guy syndrome in men, why being nice isn't working, people-pleasing recovery; wife says I'm emotionally unavailable, who am I outside my marriage; men with no friends, making real friends in your forties; successful but miserable, achieved everything and feel empty. These are topics, not confirmed queries — a spoke that maps to no archetype is legitimate once search demand justifies it, and arrives through this pipeline.

### Optimise — existing pages

`/circles` is the commercial hub and is the page optimised for `men's circle online`, `men's group online`, `men's support group`. It is already live and already indexed. No optimisation has been done to it as part of this foundation beyond the `lib/site.ts` claim reword, and none should be proposed from analytics alone (§3b).

### Gated — waiting for a read

Everything that depends on query data. Nothing can be read until the Search Console property accumulates data, roughly Q1 2027.

### Monetisation

The only conversion path is `/apply`, reached from `/circles` and from every pillar hub. No second path is planned, and none is needed before there is traffic to route.

## 6. Rules for reading data

**No noise floor can be computed yet.** A noise floor needs an observed CTR and an impression distribution, and this property has neither. Do not invent one, and do not treat a handful of impressions as a signal.

Until there is data:

- Judge early work on **indexing and crawl coverage** — is the page indexed, is it in the sitemap, is it being crawled — not on clicks, CTR or position.
- Ledger read dates written now land in 2027.
- Don't churn young pages. Check indexing early, judge CTR late.
- Trust site trends, high-impression pages and position. Query-level data is directional.
- Keep a share of effort on new territory: Search Console only ever shows queries the site already ranks for.

## 7. Strategy

**North star:** be the page a man finds when he searches the words he would actually use for his own pain, and give him one honest next step into a men's circle.

**Architecture:**

- **`/circles` is the commercial hub.** Already live, already indexed. No second men's-circles page is ever created.
- **Four pain pillars**, hubs at the root: `/nice-guy`, `/marriage-crisis`, `/no-close-friends`, `/empty-after-success`. Root-level hubs signal four site-level topics rather than burying everything under a generic `/guides/` prefix; the tradeoff is a busier root namespace alongside `/about`, `/coaching`, `/podcast`, `/apply`, `/thanks`, `/circles`.
- **Pillar → archetype mapping**, covering all twelve archetypes:

| Pillar hub | Archetypes it owns |
|---|---|
| `/nice-guy` | Nice Guy, People Pleaser, Chameleon, Rescuer, Victim |
| `/marriage-crisis` | Controller, Stoic, Protector |
| `/no-close-friends` | Lone Wolf, Avoider |
| `/empty-after-success` | Performer, Perfectionist |

- **URL scheme:** pillar hub at `/<pillar>`, spoke nested one level at `/<pillar>/<spoke>`. Permanent once indexed.
- **Interlinking is generated** from each spoke's declared pillar (`lib/content/interlinks.ts`): a link up to the pillar hub, links across to two sibling spokes, and a link into `/circles`. Pillar hubs link to `/circles` and `/apply`. No cross-link is written by hand.
- **The archetypes are the spoke inventory.** Twelve first spokes, three to five per pillar, so every pillar hub is non-thin on day one. The site's own language is the pillar language; nothing new is invented.

**Locked decisions.** Settled; later sessions do not relitigate them.

| Decision | Value | Consequence |
|---|---|---|
| Metric | Qualified `/apply` enquiries | Traffic reports alone never justify a change |
| Authority basis | Lived experience only — no certifications, no clinical training | Content may never imply clinical competence; enforced in the build (§9) |
| Commercial hub | The existing `/circles` page | No second men's-circles page is ever created |
| Pillar count | Four | A fifth requires evidence from the log, not enthusiasm |
| URL scheme | Pillar hubs at root, spokes nested one level | Permanent once indexed |
| Interlinking | Generated from front matter | Hand-written cross-links are forbidden |
| Stack | Next.js on Vercel, published by git push | `verify_live.sh` is rewritten against this stack |
| Keyword-data budget | Free sources only (autocomplete, SERP teardown, Search Console) | Every volume figure is labelled an estimate |
| Review model | Publish, then correct from a review queue | Owner time is the scarcest input |

**Who the content is for (attract).**

- The man alone inside a failing marriage or relationship
- The lonely man with no close friendships
- The "nice guy" — resentful, boundaryless, performing agreeableness
- The man in personal crisis
- The man waking up to the fact that his life is not his own

**Searches we do not compete for (repel).** This is negative *targeting*, not a door policy: a man who arrives from any of these is still welcome and still gets the crisis line and the honest referral. What the list rules out is chasing the search, because peer support is the wrong answer for these intents and the enquiries cost owner time without serving anyone.

- Acute crisis and suicidality
- Therapy, counselling and clinical treatment seekers
- Court-mandated attendance and anger-management requirements
- Under-18s
- Couples counselling as a service

Enforced mechanically, not by good intentions: `REPEL_PATTERNS` in `lib/guardrails/phrases.ts` is checked against page titles and descriptions, where the ranking signal lives, while body prose is left free to discuss hard things honestly.

**Constraints.**

- YMYL territory: men in crisis searching for help. The real risk is not ranking badly, it is a page that *implies* clinical training.
- No paid keyword tools.
- Owner time is the scarcest input, so publish and correct from `docs/seo-review-queue.md`.
- No historical search data, so the first quarter is blind by construction.

## 8. Owner's queue (things only the owner can do)

- [ ] Confirm the Search Console `google-site-verification` TXT record actually resolves. On 2026-12-08 a DNS query returned only the older Google Workspace token, so the Domain property is **not confirmed verified**.
- [ ] When adding or re-adding that record, add it as an **additional value on the existing `wholeman.org` TXT record set — never as a replacement**. Overwriting the set removes the Workspace token and breaks Google Workspace mail verification.
- [ ] If the Domain property cannot be verified, fall back to the route the spec chose: a URL-prefix property for `https://wholeman.org/` verified by HTML meta tag, which Next.js supports through `metadata.verification.google` in `app/layout.tsx` and needs no DNS access.
- [ ] Create Bing Webmaster Tools and import the verified property from Search Console. It matters disproportionately here because several AI assistants ground their answers in Bing's index.
- [ ] Create a Google service account and grant it access to the Search Console property, so `gsc_read.py` can run. Not needed until there is data, which is roughly Q1 2027.
- [ ] Skim `docs/seo-review-queue.md` and mark each published assertion ✅ correct, ✏️ change to…, or ❌ remove.

## 9. House rules (content)

**Authority basis: lived experience only.** No certifications, no clinical training, no licences — because none exist. Content may never imply clinical competence, however gently.

**Gated claims policy.** A claim that asserts professional standing is gated: it does not appear anywhere until it is both true and confirmed, and nothing in the current authority basis can make these true. This is machine-enforced by `lib/guardrails/`, not by reviewer attention:

- **Hard-banned everywhere, no allowlist escape** (`HARD_BANNED`): `trained facilitator`, `certified facilitator`, `professionally trained`, `clinically proven`, `evidence-based`, `we diagnose`, `we treat`, `our therapists`. An explicit list, so the result never depends on interpretation.
- **Context-sensitive clinical vocabulary** (`CLINICAL_VOCAB`): `licensed`, `therapy`, `therapist`, `counseling`, `counselling`, `treatment`, `clinical`, `diagnosis` are banned *as self-description* but are legitimate and necessary when referring someone out. The mechanism: an allowlist of exact approved sentences (`APPROVED_REFERRALS`, plus short `APPROVED_FRAGMENTS`) is stripped from the text before the banned-phrase scan, so approved referral language is invisible to the scanner and any *new* use of the vocabulary fails.
- **The allowlist is guarded by an exact count.** `lib/guardrails/phrases.test.ts` asserts `expect(APPROVED_REFERRALS).toHaveLength(5)`. Adding a sentence to the allowlist therefore fails the test until someone deliberately changes that number — which is the point. Widening the allowlist cannot happen by accident, and the approved sentences are sourced from `siteConfig` so they cannot drift from what the site actually shows.
- **Required elements on every pillar and spoke page:** the crisis-resources line and the "this is not therapy" line, rendered by `components/content/CrisisNote.tsx`. The site-wide footer disclaimer is not enough on its own, because a reader arriving from search on a spoke page may never scroll to the footer.
- **Specific technical or factual assertions published before the owner reviewed them** go into `docs/seo-review-queue.md`. That queue never blocks publishing.

**Scan scope.** `SCAN_DIRS` in `lib/guardrails/targets.ts` covers `lib`, `app`, `components` and `content` only, with `lib/guardrails` itself excluded because it defines the banned phrases as string literals. Documentation and `.claude/skills/` are deliberately not scanned: skill text discusses the banned vocabulary in order to ban it. Do not widen `SCAN_DIRS` to docs or skills.

**Writing rules.**

- Each MDX file exports a typed `meta` object (title, description, archetype, published) — not YAML front matter, because exports are type-checked by `tsc` and YAML is not.
- Decisive and short beats long. One honest, recognisable fact leads the page.
- Use the site's own language: the archetype names and `belief` lines from `siteConfig.survival`.
- Every claim survives a re-check against its source, **including its strength**: "can lead to" never becomes "the #1 cause". Scope every "only/every/none" to what was actually checked.
- Label every keyword volume figure an estimate. Free sources only.
- No hand-written cross-links. The interlink block is generated.
- Nothing goes in a title or description that would rank for a repel intent.

## 10. Ops reference

**Publishing.** Content is authored as MDX under `content/<pillar>/`: `index.mdx` is the pillar hub, every other `<slug>.mdx` is a spoke. Publishing is `git commit` and `git push` to `main`, which Vercel deploys. There is no CMS. Adding a file is the whole authoring step — routes (`app/[pillar]/`), interlinks and `app/sitemap.ts` entries are all derived from the content tree by `lib/content/registry.ts`.

**Verification after deploy.** `.claude/skills/ship-page/scripts/verify_live.sh /<pillar>/<spoke>` must print PASS. It checks HTTP 200, a non-empty `<title>`, meta description, canonical, that any JSON-LD parses, a link to `/circles`, the presence of the 988 crisis line, and that the path appears in `/sitemap.xml`. `BASE_URL` overrides the host for a preview deployment. It is rewritten for this stack; the version shipped in the skill pack assumed WordPress + Yoast.

**Checks before pushing.** `npm test` (`vitest run`, includes the guardrails scan) and `npm run typecheck` (`tsc --noEmit`). `vitest.config.mts` excludes `.claude/**` from collection, because skill packs ship example test files as documentation; keep that exclusion when adding a skill.

**Search Console.** A Domain property for `wholeman.org` was created on 2026-12-08 and a `google-site-verification` TXT record was added, but **verification is not confirmed**: a DNS query on 2026-12-08 returned only the older Google Workspace token, not the new one. This needs re-checking (§8). The new token must be an **additional value on the existing `wholeman.org` TXT record set, never a replacement** — overwriting it would break Google Workspace mail verification. If the Domain route stays blocked, the spec's chosen fallback is a URL-prefix property for `https://wholeman.org/` verified by HTML meta tag via `metadata.verification.google` in `app/layout.tsx`, which needs no DNS access; a URL-prefix property does not cover `www.` or `http://` variants, which costs nothing because the canonical is non-www.

**Bing Webmaster Tools.** Not yet created. It imports verified properties straight from Search Console, so it is one extra step once verification is confirmed.

**`gsc_read.py`.** `.claude/skills/search-console-read/scripts/gsc_read.py` needs a Google service account granted access to the property. Not set up, and not needed until there is data to read.

**First data read.** Q1 2027. Search Console collects nothing retroactively, so the quarter between now and then is blind by construction, not by neglect.

**Caches.** Vercel serves the statically generated pages; a push rebuilds them. There is no CDN purge step and no SEO plugin cache to clear.

## 11. Site inventory

**Static routes** (hand-maintained in `app/sitemap.ts`): `/`, `/circles`, `/coaching`, `/podcast`, `/about`, `/apply`. `/thanks` exists as a route but is deliberately not in the sitemap.

**Content routes** (derived from `content/` by `lib/content/registry.ts`, so this list cannot drift — `allContentRoutes()` is the authority):

| Route | Type | Archetype | Published |
|---|---|---|---|
| `/nice-guy` | pillar hub | The Nice Guy | 2026-12-08 |
| `/nice-guy/the-nice-guy` | spoke | The Nice Guy | 2026-12-08 |

**Skills installed** (`.claude/skills/`): `seo-foundation`, `ship-page`, `content-guardrails`, `ai-visibility`, `search-console-read`.
