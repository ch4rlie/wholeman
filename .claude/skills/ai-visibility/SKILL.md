---
name: ai-visibility
description: Use when working on AEO/GEO, meaning getting a client named or cited in Google AI Overviews, AI Mode, ChatGPT, Perplexity, Copilot or Gemini, or when deciding which topics AI answers will swallow. Covers topic selection under AI Overviews, citation-worthy content, entity schema, llms.txt, Bing and IndexNow, reviews, listings and AI-traffic measurement.
---

# AI visibility (AEO / GEO)

## Overview
AI answers change *which* content is worth writing, and *who* gets named as a supplier. On-site work makes a page citable; off-site work (listings, reviews, consistent details) decides whether an assistant names the business at all.

## 1. Topic selection under AI Overviews
- **The pattern so far:** informational, spec and troubleshooting queries tend to carry AI Overviews. Commercial "product for my use case" queries tend to show Shopping grids instead.
- **Expect AIO coverage to spread.** Commercial queries are not safe forever. The check is a tie-breaker between topics, not the strategy.
- **The strategy:** pages for people about to buy a specific product or service. Even under an AI Overview the buyer still has to click through to buy, and that outbound click is your demand data.
- **Run your own comparison.** Ship some pages behind AI Overviews and some without, then read both at the same date. That gives each client its own number for what an AI Overview costs.

## 2. Be the source the AI Overview cites
- AI Overviews cite whoever compiled the answer. When no page has compiled the manufacturers' published numbers, they cite forums and social posts instead. A page with a first-party spec table (per vendor, dated, by model or version) is the citable source.
- Write extractably: an answer-first paragraph, `<strong>` on the facts, one clean table, and FAQs as H3 questions with direct answers.
- Lean on what an AI can't invent: first-hand details, your own measurements, proprietary directories, real photos.
- **Video matters.** AI Overviews frequently cite YouTube. A client's videos are AEO assets, so pair each with an article.

## 3. On-site technical (once per site)
- **Entity graph (JSON-LD):** `Organization` / `ProfessionalService` (or `LocalBusiness`) sitewide, with geo, `sameAs` to every profile, an `OfferCatalog` linking service pages, and a `Person` node for the owner with `knowsAbout` and credentials.
- Per page: `Service` / `Article` / `WebPage` with `dateModified` that matches a **visible "Updated" date**, plus `BreadcrumbList`, and `FAQPage` only when the FAQ is visible.
- **`/llms.txt`**, generated from site config and content collections. Each entry gets one sentence carrying the page's extractable facts. Add a test that it includes the exact name/address/phone and the confirmed credentials.
- robots.txt allows search and AI crawlers. Test from outside that GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Claude-SearchBot, Applebot, Googlebot and Bingbot all get a 200. Check the CDN's bot settings: managed robots.txt and AI-crawl blocking are often on by default.

## 4. Off-site (owner checklist, in priority order)
1. **Bing Places.** ChatGPT looks up local businesses through Bing. Import from Google Business Profile, then verify.
2. **Bing Webmaster Tools** (import from Search Console), plus **IndexNow** or the CDN's crawler hints, so changes reach Bing quickly.
3. **Reviews:** a steady monthly flow, which the owner asks past customers for personally. Specific wording (what the product or job was) becomes what assistants associate with the business. Never incentivise or fake reviews.
4. **Identical name/address/phone everywhere:** Google Business Profile (right primary category), Bing, Yelp, LinkedIn company page, the industry's directories, Apple Business Connect, local chamber. Add each URL to `sameAs`.

## 5. Measure AI traffic
- **GA4 channel group "AI assistants"** above Referral, with *Source matches regex* `chatgpt\.com|openai\.com|perplexity\.ai|copilot\.microsoft\.com|gemini\.google\.com|claude\.ai`.
- On the lead form, record **"How did you find us?"** (include an AI-assistant option) plus the **first-touch landing page and referrer**. Pass both into the conversion event as custom dimensions.
- **Monthly prompt check:** ask a fixed set of buyer questions in ChatGPT with search, Perplexity, Google AI Overview and Copilot. Record whether the client is named or linked, and which page is cited. The trend over several months is what matters.

## Red flags
| Thought | Reality |
|---|---|
| "No AI Overview, so it's safe" | For now. Write pages that still earn the click or citation when one arrives |
| "Everything gets an AI Overview, so content is dead" | Buyers still click through to buy, and AI Overviews cite compiled first-party data. Measure the cost before deciding |
| "Rewrite the definitional page for CTR" | AI Overviews own definitions. A rewrite rarely moves CTR |
| "The site is done, AI will find us" | Being named depends mostly on listings, reviews and consistent details off-site |
