---
name: content-guardrails
description: Use when a client's site must never make an unverified claim (certifications, licences, registrations, "only/best") or must repel low-value leads, or when setting up automated pre-publish checks (titles, meta, schema, word counts, links) on a static or git-deployed site.
---

# Content guardrails

## Overview
Two kinds of mistakes cost a client real money: a claim a buyer can disprove (an unearned certification), and copy that attracts leads the owner doesn't want. Checklists get skipped. **Make the build fail instead**, then publish freely and let the owner correct details from a review queue.

## Automated: the build fails on any of these
Run as tests over the built HTML (for example Vitest + cheerio; see `examples/policy.test.ts`):
- **Unconfirmed named credentials.** Keep a `GUARDED_CREDENTIALS` list (every certification, registration or licence a competitor in the industry might claim) in site config, next to the `certifications` that are actually confirmed. Fail if any unconfirmed credential appears near *certified / certification / registered / accredited / approved / qualified*, in either order. Test the detector itself, so that references to a standard the customer specifies still pass ("built to the customer's <standard> requirements").
- **Low-value-lead phrasing.** A regex list from the client's negative keywords, for example "no job too small", "cheap", and the service or product words that bring unwanted buyers.
- **Page basics:** one H1; title and meta description within length limits; titles and descriptions unique sitewide; canonical; OG tags with og:description equal to the meta description; parseable JSON-LD; breadcrumbs that match the BreadcrumbList.
- **Content basics** on money pages: a minimum word count; the primary keyword in the title or H1 *and* the body; a minimum number of links to sibling pages; a link to the quote or contact form; every FAQ in the schema visible on the page.
- **Crawl:** no broken internal links or images, an image-weight budget, descriptive alt text, a sitemap that lists every indexable page, robots.txt not blocking `/`.
- **Front-matter relationships** between pages must point at pages that exist, enforced by the content schema.
- **llms.txt** includes the exact name/address/phone and the confirmed credentials.

## Manual: check before publishing
- Answer first: the opening paragraph says what is done and for whom.
- Expert voice: a practitioner explaining to a buyer, not marketing filler.
- **Standards referenced, never claimed:** industry standards appear as *the customer's spec we build to*, not as the business's own credential.
- Capabilities framed honestly: "in-house or through our partner network" wherever a partner might do the work.
- Lead-quality test: would this page attract a buyer ready to purchase, or someone with a question who never will?
- Proof: a real photo or a detail only a practitioner would know. Atmospheric stock imagery is fine, but **never AI-generated images of the work presented as the business's own**.
- Specific CTA: exactly what to send (files, specs, quantity, timeline).
- Every specific technical assertion logged to the review queue.

## Judgment calls that held up
- **Don't sell lab performance-score gains as SEO wins.** When Core Web Vitals are already "good", a higher lab score does nothing. Fix real, user-visible problems (layout shift, slow first paint) and stop there.
- **Check competitors before proposing design changes.** Top-ranking specialists often use stock imagery or none at all, and win on positioning text and credentials.
- **Publish first, owner corrects later.** Owners review a queue in minutes. They don't review drafts.
