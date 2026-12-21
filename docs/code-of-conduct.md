# The WholeMan Code of Conduct

**The published page is the source of truth: https://wholeman.org/code-of-conduct**

The text lives in `lib/code-of-conduct.ts` and renders at `app/code-of-conduct/page.tsx`.

This file deliberately holds no copy of it. A code of conduct that exists twice
drifts, and the half that drifts is the half someone is relying on. Link the page
rather than pasting the text into an email.

Two things in it come from `lib/site.ts` rather than the module, so the page can
never contradict what `/circles` already promises:

- **The six agreements** — `siteConfig.agreements.items`
- **The peer-support disclaimer** — `siteConfig.disclaimer`, which is also the
  exact wording the guardrail allowlist approves (`APPROVED_REFERRALS`). Rewording
  it on the page will fail the build.

The reporting addresses come from `siteConfig.founders.people[].email`, and
`lib/site.test.ts` pins them to mailboxes that actually exist.
