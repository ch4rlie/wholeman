import { describe, expect, it } from "vitest";
import { siteConfig } from "./site";

/**
 * `contactEmail` is surfaced by the apply form only when submission FAILED, so
 * it is the last chance to catch a man's message. It sat as the uncreated
 * hello@wholeman.org for months behind a "confirm before launch" comment that
 * no test enforced.
 *
 * Only mailboxes confirmed to exist belong here. Adding one is a deliberate act:
 * it means someone actually reads it.
 */
const REAL_MAILBOXES = ["charlie@wholeman.org", "ccowl@wholeman.org"];

/** Addresses known never to have been created. Guards against reinstatement. */
const DEAD_MAILBOXES = ["hello@wholeman.org"];

describe("siteConfig.contactEmail", () => {
  it("is a mailbox someone actually reads", () => {
    expect(REAL_MAILBOXES).toContain(siteConfig.contactEmail);
  });

  it("is not an address that was never created", () => {
    expect(DEAD_MAILBOXES).not.toContain(siteConfig.contactEmail);
  });

  it("guards a non-empty allowlist, so the first assertion cannot pass vacuously", () => {
    expect(REAL_MAILBOXES.length).toBeGreaterThan(0);
  });
});
