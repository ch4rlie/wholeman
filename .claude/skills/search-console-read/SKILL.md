---
name: search-console-read
description: Use when a new Google Search Console export arrives for a client, or when asked how a client's SEO, traffic, clicks or rankings are trending, what moved, or where to expand content or what to fix next.
---

# Search Console read

## Overview
A repeatable read of a Search Console "Performance on Search" export, judged against what the client's plan already knows. **The script does the arithmetic; you do the judgment, and the plan bounds the judgment.**

## Steps
1. **Read the client plan §1–§4 and §6 first.** §3 (disproven) decides which findings are worth anything.
2. Unzip the export into `gsc/<YYYY-MM-DD>_3mo/` (or `_16mo`), keeping Search Console's file names. **Pull a 16-month export early and periodically:** Search Console keeps only 16 months, and history ages out daily.
3. Run `python3 -I scripts/gsc_read.py --site https://www.client.com --gsc gsc --plan docs/seo-plan.md [--exclude /what-is-x/]`. It prints:
   - weekly and trailing-28-day trends, merged from every export's daily chart
   - window totals, with CTR excluding one distorting definitional page
   - device split, plus top pages and top queries against the previous export
   - an **early check on every ⏳ ledger row** (flagging low-impression noise and pages missing from the export)
   - page-one queries with zero clicks, with definitional ones tagged
4. Interpret using the rules below. Report: the trend, what moved, the ledger early checks, and 2–3 ranked opportunities.
5. Update the plan (§1 traffic and status, §4 read cells, §5 pipeline, §8 owner queue) and append a dated log entry. Anything disproven moves into §3 **with its evidence**.

## Interpretation rules
| Rule | Why |
|---|---|
| **Read the page from the source of truth before recommending any change to it** | A zero-click query usually means the page already answers it and the answer is "no" or "elsewhere". That's a ceiling, not a gap |
| Low impressions are noise. Report position and indexing only | At typical CTRs, zero clicks on a few dozen impressions happens by chance often. Set the client's noise floor in plan §6 |
| Definitional queries ("what is", "meaning") are rarely opportunities | AI Overviews answer them, and rewriting for CTR seldom moves it |
| Exclude a big definitional page from site CTR | One high-impression, low-click page can hide the real site CTR |
| No click forecasts. State the bet and its read date | Sparse data, false precision |
| Don't grade or rewrite a young cohort before its read date | Churn resets evaluation. Young pages are immature, not failing |
| Overlapping 3-month windows: deltas are directional | Keep the caveat in the report |
| A page missing from the export is an indexing question | Check a `site:` search or URL inspection, not the content |
| A plateau with rising position and CTR is a supply problem | The fix is shipping new pages, not rewrites |
| Check the query really matches the page | Similar names can be different products, models or eras |
| Clone what converts | Commercial "product / company / services" queries usually out-convert informational ones by a wide margin |

## Common mistakes
- Opening with site CTR that includes the definitional page.
- Calling a decliner "decay" without checking the daily chart.
- Ledger rows without a backticked slug, which the script can't see.
- Treating Search Console as the demand universe. It only shows queries you already rank for. Size new demand externally (SERP quality, autocomplete, forums, competitor sitemaps, Shopping grids).
