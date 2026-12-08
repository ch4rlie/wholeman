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
7. **Diagram.** Generate SVG from code using the house tokens, validate it as XML, render it to PNG and **look at the PNG**. Check that the headline isn't contradicted by any row of its own data, and that no text overflows. Iterate. The same PNG becomes the featured or OG image.
8. **Publish as a draft first.** Create the draft (WordPress example: `wp post create file.html --post_status=draft --post_name=<slug> --porcelain`). Import the featured image, then set the SEO title, meta description and excerpt. **Diff the stored content against your file**: only a trailing newline may differ, and this catches sanitiser and encoding damage. Then publish.
   - Replacing a featured image later? Re-save the post afterwards, or the SEO plugin may keep serving the old og:image.

   **Publishing on this project:** pages are MDX files under `content/<pillar>/`,
   published by committing and pushing to `main`, which Vercel deploys. There is no
   CMS. Adding a file is the whole authoring step: routes, interlinks and the
   sitemap are all derived from the content tree by `lib/content/registry.ts`.
   Verify with `scripts/verify_live.sh /<pillar>/<spoke>` after the deploy
   completes.

9. **Verify live:** `SITE=https://… scripts/verify_live.sh <slug>` must print PASS. It checks status, one H1, the diagram, og:image, twitter card, breadcrumbs, self-canonical, indexable, meta description, sitemap, llms.txt, and every internal link.
10. **Link it in** from the hub and sibling pages. Back up each page first. Use exact `assert count == 1` replacements and diff afterwards.
    - **Correct any existing copy the new research contradicts.** These corrections are often the most valuable output of a session (wrong vendor lists, wrong model labels, stale prices).
    - Don't rewrite pages still in their evaluation window. Corrections and links only.
11. **Record it:** an `llms.txt` entry, the plan inventory, a ledger row with a backticked slug, hypothesis, metric and read date, a pipeline update, and a log entry listing sources and self-caught errors. Push or deploy only when the owner says so, then re-verify. Remind the owner about cache purges.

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
| "I'll skip the draft step" | The stored-content diff catches CMS sanitising before readers see it |
| A scripted edit and the diff shows every line changed | Line endings were converted. Revert and write with `newline=''` |
| "The broad topic is green, ship it" | Broad topics are more likely to carry an AI Overview. Narrowing to one model or version often finds a cleaner SERP |
