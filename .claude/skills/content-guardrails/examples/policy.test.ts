// Build-time guardrail: fail if any page claims an unconfirmed credential or uses
// low-value-lead phrasing. Runs over the built HTML (e.g. a static site's `dist/`) with Vitest.
// Adapt: point loadPages()/visibleText() at your build output, and fill in site config.
import { describe, it, expect } from "vitest";
import { loadPages, visibleText } from "./helpers"; // read dist/**/*.html with cheerio

// In src/config/site.ts:
//   certifications: ["<CONFIRMED CREDENTIAL>"]                    // confirmed by the owner
//   GUARDED_CREDENTIALS = ["<CREDENTIAL A>", "<CREDENTIAL B>", ...] // everything else in the industry
import { SITE, GUARDED_CREDENTIALS } from "../../src/config/site";

const pages = loadPages();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const unconfirmed = GUARDED_CREDENTIALS.filter((c) => !SITE.certifications.includes(c));
const CLAIM = "(certified|certification|registered|accredited|approved|qualified)";

export function credentialClaims(text: string): string[] {
  return unconfirmed.flatMap((cred) => {
    const c = escape(cred);
    const patterns = [
      new RegExp(`\\b${c}\\b[\\w\\s-]{0,20}?\\b${CLAIM}\\b`, "gi"),
      new RegExp(`\\b${CLAIM}\\b[\\w\\s-]{0,20}?\\b${c}\\b`, "gi"),
    ];
    return patterns.flatMap((re) => text.match(re) ?? []);
  });
}

// From the client's negative-keyword list (the leads they don't want).
const LOW_VALUE_PHRASES = [
  /no job (is )?too small/i,
  /\bcheap(est)?\b/i,
  // add the client's unwanted-lead phrases here
];

describe("credential-claim guardrail", () => {
  it("detects claims but allows references to a customer's standard", () => {
    const [cred] = unconfirmed;
    if (!cred) return;
    expect(credentialClaims(`We are ${cred} certified.`)).not.toEqual([]);
    expect(credentialClaims(`Certified to ${cred}.`)).not.toEqual([]);
    expect(credentialClaims(`Built to the customer's ${cred} requirements.`)).toEqual([]);
  });

  it.each(pages.map((p) => [p.path, p]))("%s claims no unconfirmed credentials", (_path, p) => {
    expect(credentialClaims(visibleText(p))).toEqual([]);
  });

  it.each(pages.map((p) => [p.path, p]))("%s has no low-value-lead phrasing", (_path, p) => {
    const text = visibleText(p);
    for (const re of LOW_VALUE_PHRASES) expect(text).not.toMatch(re);
  });
});
