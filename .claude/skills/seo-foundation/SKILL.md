---
name: seo-foundation
description: Use when onboarding a new SEO/AEO client, rebuilding a client site's structure, or when a client project has no master plan yet. Sets the business metric, locked decisions, lead-quality rules, gated claims, information architecture and the plan/log/ledger that every later session reads first.
---

# SEO foundation for a client

## Overview
Most SEO waste comes from three failures: optimising for traffic nobody can sell to, making claims that turn out false, and repeating ideas that already failed because nobody wrote them down. This skill fixes all three before any content is written. **Output: a decisions table, lead-quality rules, a gated-claims list, an architecture, and two living documents (plan + log).**

## Steps

1. **Business metric first.** Write one sentence: what counts as a win. Examples: qualified quote requests from the target buyer, attributed to landing page; or a buying-intent audience plus outbound clicks to vendors. Raw traffic is never the metric.
2. **Owner questions: a handful at most.** Owners won't fill in long questionnaires. Ask only what the site can't say without it being true: named certifications or licences, the smallest job worth their time, customer names you may use, and real photos. A blank answer means you use a safe default.
3. **Decisions table (locked).** Target market, what's out of scope, stack, keyword-data budget, review model, and claims policy. Each row gets its consequence. Later sessions don't relitigate these.
4. **Lead-quality rules (negative targeting).** List the keywords, phrases and topics that attract leads the owner doesn't want. The test for every topic: *"Does this attract a buyer ready to purchase, or someone with a question who never will?"* Enforce the phrase list in the build (see `content-guardrails`).
5. **Gated vs. broad claims.** Split claims into two kinds:
   - **Gated:** named certifications, registrations, "the only…", and equipment or capacity numbers a buyer asks about on the first call. These need confirmation before they appear anywhere.
   - **Broad:** capabilities, materials and processes, framed honestly (for example, "in-house or through our partner network").

   Specific technical assertions go to a **review queue** the owner skims later (template in `templates/`).
6. **Free keyword research (no paid tools needed):**
   - Google autocomplete across a few dozen seeds. Store the raw output; it's evidence.
   - A manual SERP teardown of the buying terms. Who ranks: directories, forums, vendors, editorial?
   - A competitor teardown. What wins: positioning, credentials, dedicated pages?
   - Label every volume an *estimate*, and replace the estimates with Search Console data once it accumulates.
7. **Read the SERP for structure, not just volume.** Patterns to look for:
   - Buyers often phrase intent as "company / companies / services (near me)". Put the buyer's phrasing in titles and H1s.
   - Technical how-to queries often rank forums and info sites. A practitioner page that answers the question can outrank them, and that reader is often the person who picks the vendor.
   - Small-city names often get no searches. Local demand arrives as "near me", driven by the business profile, so build one strong location page and **no doorway pages**.
   - Industry directories can own whole SERPs. Claiming the listing may be the fastest lead source available.
8. **Architecture.** Hubs plus narrow spokes, or a multi-axis cluster (for example service × material × industry, plus a local layer). Generate interlinks from front-matter relationships, not by hand. URLs are permanent once published.
9. **Create the two living documents** from `templates/master-plan-template.md`:
   - `docs/seo-plan.md`: current state, **what's proven**, **what's disproven** (with evidence), the **ledger** (every change, its hypothesis, what to check and when), a ranked pipeline, the owner's queue, house rules, ops and inventory.
   - `docs/seo-log.md`: append-only dated session entries, including self-caught errors.

## Rules for the plan

| Rule | Why |
|---|---|
| Read plan §1–§4 before proposing anything | Stops a new session re-proposing a disproven idea |
| Anything disproven moves to §3 **with its evidence** | Superseded claims left standing get acted on again |
| Every ledger row gets a hypothesis, a metric and a read date | Without a read date, nothing is ever judged |
| Ledger slugs in backticks | The Search Console script finds and checks them automatically |
| No click forecasts | False precision from sparse data. State the bet and its read date |
| Keep a share of effort on new territory | Search Console only shows queries you already rank for; new territory needs bets |

## Red flags
| Thought | Reality |
|---|---|
| "Let's send the owner a full capability questionnaire" | They won't fill it in. A few questions, defaults for the rest |
| "We'll write city pages for every suburb" | Check autocomplete first. No demand plus thin content makes doorway pages |
| "This keyword has volume" | Does it bring the lead the owner wants? Volume from the wrong buyer is a cost |
| "We can say they're certified, they probably are" | Buyers verify certifications. Gate it until confirmed, and enforce it in the build |
