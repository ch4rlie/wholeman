---
name: ship-page
description: Use when researching, SERP-testing, writing, publishing or linking a new content page for a client site, or when changing the copy of an existing page. Covers the AI Overview check, first-party research, fact-check pass, diagram, draft-diff-publish, live verification and internal linking.
---

# Ship a page

## Overview
Narrow, buyable, scoped pages are the growth engine: "who makes X for my Y", compatibility, specs by model or version. **Every claim on the page must survive a check against its first-party source**, because a wrong fact on a definitive-answer page costs more than the page earns.

**Read first:** the client's `docs/seo-plan.md` §1–§3 and its house rules. If the topic or tactic is in §3, stop and say so.

## Gates (none can be skipped)

1. **Pick from the pipeline and SERP-test.** Run 3–4 searches. Green light means page one is forums, vendor product tabs and generic explainers, with no editorial authority.
   - **AI Overview check.** Search tools usually can't see AI Overviews, and they miss some editorial pages. For any how-to, spec or troubleshooting topic, **get a human's live Google check of the main query before writing**, and wait for it.
   - The pattern so far: informational and spec queries tend to carry AI Overviews, while commercial "product for my use case" queries tend to show Shopping grids instead. Default to commercial topics and treat informational ones as AIO bets.
   - **Mine the pasted SERP.** Every vendor in the organic results and Shopping grid goes on the research list. A Shopping-heavy SERP lowers the CTR to expect. A matching "People also ask" question is demand evidence.
   - Log the result, including AIO status (seen, assumed or unknown), before writing.
2. **Read every page you'll touch, from the source of truth** (CMS or repo, not a page-fetch tool, which can misreport length and structure). Search existing pages for the topic so you extend them rather than cannibalise them.
3. **Research first-party.** Use manufacturer sites, catalogs, spec sheets and install documents, never forums or resellers for facts.
   - **On this project there is no product catalog and no spec sheets**, so the pack's `shopify_catalog.py` and `pdf_text.py` helpers are not installed. First-party here means the site's own language (`lib/site.ts` archetypes, `siteConfig`), what the facilitator has actually lived, and named external sources quoted at their real strength.
   - Sitemaps: download `sitemap.xml` and grep it to prove "they list no X" across a whole catalog, including JavaScript-rendered sites you can't read page by page.
   - Date-stamp every price and spec ("as listed <Month Year>"). A vendor you couldn't read gets "check their spec sheet", never a guessed number.
   - Forum mining is for **questions**, not facts: `site:reddit.com` plus niche forums, with synonyms. Respect sites that block agents.
4. **Find the one definitive or contrarian fact**, ideally a contrast inside a single vendor's own data. For example: the vendor's premium option gains very little on the spec buyers care about while adding cost and requirements. That fact leads the page and becomes the diagram.
5. **Write** to the house template:
   - Open with an answer-first paragraph ("The short answer: …"), and bold only extractable facts.
   - **Fork the answer where the reader's situation changes it**: model, year, configuration, product type. Give each reader their path.
   - One table maximum. FAQ as H2 + H3s. A closing "More … guides" list. Relative links. Decisive beats long.
6. **Fact-check pass, as its own step.** For each claim, re-open the source and confirm the number **and the strength** ("can lead to" ≠ "the #1 cause"; "one of the most common" ≠ "the most common").
   - Cut any "only / every / none / nobody" you didn't exhaustively check, or scope it to what you checked.
   - **Scoped is not enough** if a vendor you didn't check sells the thing. Complete the list first.
   - Reseller numbers are not facts. Use the manufacturer's own page.
   - Expect to catch several errors per page. Log them; that's the pass working.
7. **Diagram.** Generate SVG from code using the house tokens, validate it as XML, render it to PNG and **look at the PNG**. Check that the headline isn't contradicted by any row of its own data, and that no text overflows. Iterate. On this project the SVG is inlined in the page; there is no og:image pipeline to feed the PNG into.
8. **Publish.** There is no CMS and no draft state. A page is an MDX file under
   `content/<pillar>/<slug>.mdx`; publishing it is a commit pushed to `main`,
   which Vercel deploys. Adding the file is the whole authoring step — routes,
   interlinks and the sitemap are all derived from the content tree by
   `lib/content/registry.ts`, so none of them is ever edited by hand.
   - The file exports typed `meta` (title, description, pillar, archetype,
     summary, published) rather than YAML front matter, because `tsc` checks
     exports and does not check YAML.
   - **Run the local gates before pushing**, since they are the draft step this
     stack doesn't have: `vitest run` (the guardrails fail the build on any
     claim implying clinical training — see the `content-guardrails` skill),
     `tsc --noEmit`, and `next build`.
   - There is no featured-image or og:image pipeline on this project. The
     diagram from step 7, if the page has one, is an inline asset in the page.

9. **Verify live:** `BASE_URL=https://wholeman.org bash .claude/skills/ship-page/scripts/verify_live.sh /<pillar>/<slug>`
   must print PASS. `BASE_URL` defaults to `https://wholeman.org`, so it can be
   omitted in production and set to a preview deployment's origin otherwise.
   The nine checks it performs, and nothing more:
   HTTP 200 (following redirects), a non-empty `<title>`, a meta description, a
   canonical link, a JSON-LD block that parses (required on both page types —
   `CollectionPage` on a hub, `Article` on a spoke), a link to `/circles`, a
   link to `/apply`, the crisis-resources number, and the path listed in
   `/sitemap.xml`.
   - It does **not** check H1 count, og:image, Twitter cards, breadcrumbs,
     indexability, `llms.txt`, or internal links page by page. Don't claim it
     did. Wait for the Vercel deploy to finish before running it; against an
     undeployed path every check fails for the same uninteresting reason.
10. **Linking in needs no edits.** The spoke's `pillar` export is the only
    relationship declared, and the build derives the link up to the hub, the two
    sibling links, `/circles` and `/apply` from it. Hand-written cross-links are
    forbidden by the design — a hand-maintained link set rots the moment the
    fifth page ships. If a link you want isn't generated, change
    `lib/content/interlinks.ts` so every page gets it, never one page's prose.
    - **Correct any existing copy the new research contradicts.** These corrections are often the most valuable output of a session (wrong vendor lists, wrong model labels, stale prices).
    - Don't rewrite pages still in their evaluation window. Corrections and links only.
11. **Record it:** the plan inventory, a ledger row with a backticked slug,
    hypothesis, metric and read date, a pipeline update, and a log entry listing
    sources and self-caught errors, in `docs/seo-plan.md` and `docs/seo-log.md`.
    Push or deploy only when the owner says so, then re-verify.
    - **No `llms.txt` on this project.** Nothing generates or serves one, so
      there is no entry to write. Don't add the file as a side effect of
      shipping a page; it is its own decision with its own ledger row.
    - No cache purge step: Vercel invalidates on deploy.

## Red flags
| Thought | Reality |
|---|---|
| "Analytics shows 0 clicks on X, so the page should answer X" | Read the page. It may already answer, and the honest answer ("no") is the ceiling |
| "Only / every / nobody else…" | Did you check every one? If not, cut it or scope it |
| "Scoped to the vendors I checked, so it's fine" | Misleading if a vendor you missed sells it. Live SERPs and Shopping grids surface vendors search tools don't |
| "The search tool shows only forums, so it's green" | It can't see AI Overviews. Get the live check before writing how-to topics |
| "This query is evidence for my page" | Check it's the same thing. Similar names can be a different product, model or era |
| "The forum or reseller numbers are close enough" | Manufacturer sources only. Otherwise write "not published" |
| "The diagram code looks right" | Render it and look. Contradictions and overflow only show in the image |
| "I'll skip the local gates and just push" | There is no draft state here. `vitest run`, `tsc --noEmit` and `next build` are the only thing between a bad page and readers |
| A scripted edit and the diff shows every line changed | Line endings were converted. Revert and write with `newline=''` |
| "The broad topic is green, ship it" | Broad topics are more likely to carry an AI Overview. Narrowing to one model or version often finds a cleaner SERP |
