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

## 2026-12-09 — internal linking: content pages were orphans

Found while reviewing internal linking, not by a test. The four content pages
had **no inbound internal links at all**. Nav is Circles / Coaching / About /
Podcast; the footer had social links and the disclaimer and no navigation; the
homepage linked `/circles`, `/podcast`, `/coaching`, `/apply`, `/about` and
nothing else. The pages were reachable only through `sitemap.xml`, so link
equity flowed out of them to `/circles` and `/apply` and none flowed in.

`verify_live.sh` did not catch this and cannot: all nine of its checks look at
links going **out** of the page under test. Inbound linking is a property of the
rest of the site, which is exactly the blind spot the skill warns about when it
lists what the script does not check.

**Two fixes, both derived from the content tree.**

- `publishedPillars()` — pillars with a hub on disk, in declared order. The
  footer renders one link per entry, sitewide, under a labelled `nav` landmark.
  Filtering by hub presence matters: `dynamicParams = false` means a pillar
  without an `index.mdx` would 404.
- `archetypeRoutes()` — maps each published spoke's `meta.archetype` to its
  route. The homepage archetype accordion renders "Read more on <archetype> →"
  for the archetypes that have a page. This is the most contextually relevant
  internal link on the site: the panel already states that archetype's belief
  and how it shows up, so the link sits inside matching copy rather than in
  boilerplate. Links appear as spokes ship, with no list to maintain.

`archetypeRoutes` reads the `archetype` field out of the meta export as text
rather than importing the MDX, because vitest has no MDX plugin and an import
fails there. It throws if a content file has no parseable `archetype` field at
all, since `tsc` does not typecheck MDX exports and a silent null would quietly
drop a link the page should have had. Same approach `content-meta.test.ts`
already uses.

Footer anchor text is the literal pillar name ("Marriage Crisis", "No Close
Friends"), chosen over softer phrasing for anchor-text relevance, accepting that
those words now appear on every page including `/circles` and `/apply`.

**Not done, deliberately.** No pillars added to the main nav. It has four slots
and carries the strongest internal signal on the site; adding four more would
halve the prominence of `/circles`, the only commercial page. Revisit at roughly
ten content pages with a single nav slot pointing at an index that lists the
pillars — one slot, same equity flow, cleaner hierarchy.

The archetype links live inside accordion panels that are `hidden` when
collapsed. The markup is in the HTML either way, so the links are discoverable;
hidden content is generally given less weight than visible content, which is
accepted here since the panel is one click from open.

Verification: 157 tests across 30 files, `tsc --noEmit` clean, build green.
Built HTML confirms the homepage now links both hubs and both spokes, and that
every page carries the footer pillar links.

## 2026-12-10 — marriage-crisis completed: the Controller and Protector spokes

The pillar now has all three of its mapped archetypes, which activates the
sibling interlinks for the first time: each spoke links to the hub and to both
siblings, all derived, no prose links.

**Gate 1 — SERP test.** Four searches across the two topics.

- **AI Overview status: unknown** for both. Not checked live, same as the hub.
- `The Controller`: results are Psychology Today ("6 tips for managing life with
  a control freak", "do you have a controlling personality", "how to stop being
  controlling"), BetterHelp, GoodTherapy. Mostly addressed to the partner again
  — **but not entirely.** Some pages do speak to the controlling person, so the
  gap here is narrower than for the emotionally-unavailable query. Recorded as a
  weaker opportunity rather than a repeat of the hub's clean finding.
- `The Protector`: Mensline, Good Men Project, Simply Psychology and
  counselling-directory all address men directly on guardedness and intimacy.
  **This is the most competitive space in the pillar.** The page says so in its
  own body rather than implying we are the only ones talking about it, and the
  ledger records that ranking is not the bet — pillar depth is.
- The humour-deflection angle came out of the SERP: deflecting with a joke is
  socially rewarded in a way other avoidance is not, which is why it is the
  hardest item on the Protector's list to drop. Used as the page's hook.

**Editorial decision, the important one on this batch.** The sources on
controlling behaviour consistently pair two claims: it usually traces to anxiety
rather than a wish for power, *and* understanding the cause does not excuse the
effect. A page addressed to a controlling husband that carried only the first
half would read as absolution. `need-to-control` leads with both, and its second
section says plainly that if his wife is afraid of him this is not the page or
the room, and points at the crisis resources. That section is deliberately above
everything else on the page.

This also keeps the page away from the audience the spec repels. The design
repels court-mandated and anger-management intent; a "controlling husband" page
is the most likely of any spoke to attract it. The framing is anxiety and trust,
which is what the archetype's own belief says ("If I can control everything,
I'll finally feel safe"), not behaviour management.

**Slugs.** `need-to-control` and `cant-open-up`, not `the-controller` and
`the-protector`. Same reasoning as the first spoke — the archetype label is not
the search term — with one addition: `controlling-husband` is the higher-volume
query and was **rejected deliberately**, because that phrase's searchers are
substantially women researching coercive control, and winning that traffic would
be worse than losing it. The title carries "controlling"; the URL does not.

**Gate 6 — self-caught errors.** Three, all strength:

- "almost certainly not a wish to dominate her" → "probably". The sources
  support "most", not "almost certainly", and the page cannot know this reader.
- "Most men hearing this want the first half and skip the second" → "It is
  tempting to". Unsupportable prevalence claim.
- "the only sequence most men can actually complete" → "the sequence most men
  actually manage". "Only" was never checked and could not be.

No external source is cited as fact on either page. Both are grounded in the
archetype language in `lib/site.ts` and in lived experience, which is the site's
actual authority basis; the SERP findings shaped the framing without being
quoted as research. The search tool itself flagged that most of those results are
advice blogs rather than peer-reviewed work, which is a second reason not to.

**Gate 7 — no diagram.** Same call as the hub, same reason.

**Two tests legitimately broke and were rewritten, not patched.**
`archetypeRoutes` and `SurvivalStrategies` each asserted that "The Controller"
had no published page. That was true on 2026-12-09 and false once this spoke
shipped — a correct assertion about state that changed, not a regression. Both
now derive the unwritten archetypes from `siteConfig` instead of naming one, and
the registry test asserts the real invariant: one entry per spoke that declares
an archetype. Hard-coding a name there would have failed again on every future
spoke.

Verification: 158 tests across 30 files, `tsc --noEmit` clean, build green, all
four marriage-crisis routes prerendered.

## 2026-12-10 — nice-guy completed, and its two original pages rewritten

Four spokes shipped, completing the pillar's five mapped archetypes. Both pages
published on 2026-12-08 were also rewritten, which needs its own justification
below.

**Gate 1 — SERP test.** Five searches. **AI Overview status: unknown** for all,
still not checked live.

- `The People Pleaser`: NPR, Psychology Today (twice), Simply Psychology, Calm,
  PsychCentral, HuffPost, Irish Times, Mel Robbins. This head term is **not
  winnable** and the page is not written as though it were. The search tool
  explicitly found nothing addressed to men except one Modest Man piece, so the
  bet is the male-framed long tail.
- `The Chameleon`: the SERP sits beside clinical identity content — The Mighty
  twice, mentalhealth.com — and the search summary noted the experience is most
  often associated with a specific condition. **No condition is named on the
  page and none is implied.** It adds a line, above the body, that real distress
  about this deserves proper help rather than a circle. Useful verified reframe
  taken from that SERP: adapting between contexts is normal, so the page's claim
  is narrowed to losing the unadapted version.
- `The Rescuer`: "savior complex" is held by Healthline and Cleveland Clinic and
  is not winnable either, so the page targets the behaviour and treats the label
  as a label. Two things the SERP established and the page states: popular
  writing frames this as male but sources push back on that, and the serious
  material is thinner than the article volume suggests.
- `The Victim`: **the most hostile SERP of the set.** Mostly "10 warning signs"
  and a YourTango piece on "disheartening things" men with this pattern say.
  Shaming content, and some men searching this were genuinely wronged. A page
  telling them it is their mindset would be harmful. The archetype's own
  `wayForward` line already solves it — not responsible for what happened,
  responsible for what happens next — so the page leads with the first half,
  which is the half every competitor drops, and says plainly that if the harm is
  current rather than past, the crisis resources come first.
- `nice guy syndrome`: SERP is mostly **book-summary** content — Shortform,
  Blinkist, Goodreads, an archive.org PDF of the book itself — rather than pages
  answering the question for the man asking it. That is the gap the rewrite
  targets.

**Attribution handled carefully.** Robert Glover popularised the term in *No
More Mr. Nice Guy*; sources could not confirm the phrase predates him, so the
page says populariser, not inventor, and gives no publication year because the
sources disagree (copyright page 2000, Shortform 2003). His profession is **not
described**, for two reasons: the words for it are on the guardrail's banned
list, and borrowing a clinician's credentials to lend this site weight is
precisely what the guardrail exists to prevent. His framing is attributed to
him; his authority is not transferred to us.

**Why the two 2026-12-08 pages were rewritten rather than left alone.** The plan
rules out churning a young page, and that rule is about reacting to performance
data. This was not that — there is no data. Three structural facts:

1. They were 228 and 184 words against 549–687 for everything shipped since, so
   the hub that should rank for the pillar term was the weakest page in its own
   cluster.
2. They **cannibalised each other** — same "how it shows up" list, same
   "strategy was adaptive" point, same closing step. Hub and spoke competing for
   one query.
3. They were foundation scaffolding and never went through these gates at all:
   no SERP test, no fact-check pass. The log's own record of the first
   gate-shipped pages is 2026-12-09.

Now differentiated: the hub owns the territory and names the five shapes, the
spoke owns the term and goes deep on the resentment mechanism. 586 and 621
words.

**Gate 6 — self-caught errors.** Seven.

- "When a woman sets a boundary she is often praised for it" — **cut entirely.**
  An unverified comparative claim about how women's boundaries are received,
  used to make a point about men. Nothing checked supported it.
- "Almost nobody passes that test cleanly" → cut the prevalence claim.
- "shame has never once produced agency in anyone" → "shame is not the thing
  that produces agency". An absolute, never checked.
- "Most men who run this pattern cannot answer it" → "Many".
- "It usually lands as a verdict" → "often".
- "Expect to be slightly less liked" → "You may end up a little less
  universally liked". A specific prediction nothing supports.
- "That is the diagnostic, and it is nearly unfailing" → "That is the test, and
  it is a reliable one". Both halves wrong: clinical-flavoured and overstated.

**The guardrail caught two of my own violations**, both the word "diagnose" in a
sentence *denying* a clinical claim — "not a condition anyone can diagnose you
with". That is the third time a negation has tripped it and the second time it
has been the right call anyway, since the fix reads better. Worth noting the
near-miss: "diagnostic" is **not** on the list, because only `diagnose`,
`diagnosed`, `diagnosing` and `diagnosis` are. I caught that one by reading, not
by test. The list should probably match the stem.

**Gate 7 — no diagram** on any of the six. Same reason as the pillar before it.

Verification: 158 tests across 30 files, `tsc --noEmit` clean, build green, all
ten content routes prerendered. Thinnest page on the site is now 549 words.

## 2026-12-10 — all four pillars complete

`/no-close-friends` and `/empty-after-success` shipped with their two spokes
each. Sixteen content routes, all four pillars, all twelve archetypes mapped and
published.

**The finding of this batch, and the best one so far.** The "male loneliness
epidemic" framing is repeated across this entire topic and **the best recent
data does not support it.**

- **Pew Research** surveyed 6,204 adults in September 2024 and reported in
  January 2025 that men do not report loneliness more often than women and do
  not have fewer close friends. What they do is turn to the people they have
  less often for connection and support.
- **Survey Center on American Life**: men with six or more close friends fell
  55% → 27% since 1990; men with none rose 3% → 15%.
- **YouGov**: roughly one in five men with no close friends, against about 12%
  of women.
- Scientific American, by contrast, reports men having fewer and less supportive
  friendships than women, with the no-friends increase larger for men.

**These sources genuinely conflict and the hub says so**, rather than picking
the most dramatic figure. The honest reading: the long-term decline looks real,
the men-are-lonelier claim is not what Pew found, and the thing every source
supports is under-use of existing relationships. That is a smaller claim and a
far more actionable one, and it maps exactly onto the Lone Wolf's own line —
"You feel lonely but don't let anyone close." Numbers are attributed and
date-stamped per the skill.

**Gate 1 — SERP notes.** AIO status **unknown** for all six, still unchecked.

- `empty-after-success` has the **weakest page one of any pillar**: coaching
  content, listicles ("8 signs he's unfulfilled even if he's winning", "11
  Unfortunate Traits"), Medium, a blogspot. The search tool itself noted little
  rigorous research. Best structural opportunity in the set, and the hub says
  plainly that most of what the reader has found is coaching content, which is
  both true and a differentiator.
- `perfectionism` is the **opposite case and the only one with real research**:
  a *Journal of Individual Differences* study finding fear of failure mediates
  the perfectionism–procrastination link, a Sirois et al. meta-analysis, and a
  Western University thesis with a counterintuitive result — perfectionists may
  not procrastinate more than anyone else, but are considerably more distressed
  about the procrastinating they do. That reframe leads the page.
- Two caveats stated **on** that page: none of the research is about men, so the
  gendered framing elsewhere on this site is our observation and not a finding;
  and properly-researched approaches exist for this that have nothing to do with
  us, which it says while avoiding the banned vocabulary.
- `numbing-out` required care. The archetype's own list includes porn, drinking
  and gaming, and the SERP is depression-adjacent (headsupguys, BACP on
  spotting depression in men). The page draws the line first: if it has stopped
  being a choice, that is past what a room of men can do, and reading the page
  instead would be its own avoidance. Its actual contribution is treating
  busyness and overwork as the same mechanism as the shameful items — the
  respectable anaesthetic nobody gets asked about.

**Gate 6 — self-caught errors.** Ten, the most in any batch, concentrated in the
hub because it is the only page leading with numbers.

- Collapsed Pew's fieldwork date into its publication date. Now "surveyed 6,204
  adults in September 2024 and reported in January 2025".
- "does not hold up in the best recent data" → "is not what Pew found". The
  first claimed the state of the evidence; only the second is checkable.
- "advice that has never once worked on a man who needed it" → "rarely survives
  contact with the moment it is needed". An absolute.
- "The sequence is always the same, and it takes about four seconds" →
  "usually the same, and it is over quickly". **Four seconds was invented** —
  nobody measured it. Invented precision is worse than vagueness because it
  reads as a finding.
- "they work, immediately and every time" → "immediately and reliably".
- "It is the one self-destructive pattern a man gets praised for" → "one of the
  few".
- "Men arrive here by two routes" → "often arrive here by one of two routes".
- Three prevalence claims softened: "Most men reading this", "Most men find the
  answer", and one more.

**Three tests had encoded "this project is unfinished" and all three have now
broken.** Worth recording as a pattern rather than three incidents:

1. `archetypeRoutes` asserted "The Controller" had no page (broke 12-10 am).
2. `SurvivalStrategies` asserted the same (broke 12-10 am).
3. `publishedPillars` asserted `published.length < PILLAR_SLUGS.length` as an
   anti-vacuity check, and `registry.test.ts` used `empty-after-success` as its
   example of a pillar with no directory (both broke when the last pillar
   shipped).

Each was a correct assertion about state that legitimately changed, not a
regression — but an anti-vacuity check should not assume incompleteness.
`publishedPillars` now checks its result against the filesystem, and the
missing-directory branch uses a slug that can never exist, with a cast and a
comment explaining why a real pillar name was wrong there.

**Gate 7 — no diagram** on any of the six. The loneliness statistics were the
one genuine candidate in this batch, since three sources disagree and a chart
would show that; not built, because the disagreement is the point and the hub
makes it in two sentences.

Verification: 159 tests across 30 files, `tsc --noEmit` clean, build green, all
sixteen content routes prerendered.

---

## 2026-12-21 — Code of Conduct published, and a dead mailbox found

Not an SEO push. A man accepted a founding circle seat and was waiting on two
documents the outreach email had promised him, neither of which existed.

**`/code-of-conduct` is live and passes verify_live.sh 9/9.** Footer-linked
sitewide, in the sitemap at 0.4, 23 URLs total. `WebPage` JSON-LD — schema.org
has no code-of-conduct type and claiming a richer one to satisfy the validator
would misdescribe the page.

**The page is the single source.** `docs/code-of-conduct.md` holds a pointer and
no copy of the text. The six agreements render from
`siteConfig.agreements.items` and the disclaimer from `siteConfig.disclaimer`,
so the trust page cannot contradict what `/circles` sells — and reusing the
disclaimer verbatim is also what keeps `APPROVED_REFERRALS` satisfied.

**`hello@wholeman.org` never existed.** It sat in `siteConfig.contactEmail`
behind a "confirm this mailbox exists before launch" comment added during the
July circles merge. Nothing enforced it, so it survived launch. The apply form
shows that address *only when submission has failed*, with the words "so your
message doesn't disappear" — the one path built to rescue a man's message
pointed at a mailbox nobody owned. Latent rather than active: Charlie confirmed
applications were arriving, so the sending path was fine. `lib/site.test.ts` now
pins the address to an allowlist and names the dead one so it cannot return.

**A comment is not a test.** That is the whole lesson. The note was accurate,
prominent, and ignored for five months.

**Confidentiality now has stated limits.** The site said "What's said here stays
here" unqualified, which is a promise WholeMan cannot keep. Both documents name
the two overrides — risk to life, abuse of a child — up front, so a man learns
them in his own time rather than at the moment confidence is broken.

**The reporting path names both founders, not a shared inbox.** A shared address
is worse than useless for a concern about a founder: there is no way to reach one
without the other reading it. The page states the rule outright — a concern about
one of us goes to the other — and says plainly that there is no independent
complaints department, because there isn't one.

**Guardrail bug found by writing prose, not by testing.** The sentence "He is not
your therapist" tripped the hard-banned entry `our therapist`, because the
hard-ban check built its regex with no word boundaries while the clinical check
used `\b...\b`. Fixed in `7d9b732` with a *leading* boundary only: a trailing one
would have cost real protection, since the list is suffix-greedy on purpose and
`we treat` must keep catching `we treated`. The file comment claiming boundaries
"still apply" was wrong and now explains that nothing is implied at a phrase's
outer edges.

Verification: 177 tests across 32 files, `tsc --noEmit` clean, lint clean, build
green, `/code-of-conduct` prerendered, live page 9/9.

**Still open:** AI Overview status remains `unknown` on all seventeen pages and
Search Console is still unverified. Sixteen content pages have now shipped
against zero measurement.
