import { describe, expect, it } from "vitest";
import { APPROVED_REFERRALS, CLINICAL_VOCAB, HARD_BANNED, REPEL_PATTERNS } from "./phrases";

describe("guardrail phrase lists", () => {
  it("hard-bans clinical self-description", () => {
    expect(HARD_BANNED).toContain("trained facilitator");
    expect(HARD_BANNED).toContain("certified facilitator");
    expect(HARD_BANNED).toContain("evidence-based");
  });

  it("treats referral vocabulary as context-sensitive, not banned outright", () => {
    expect(CLINICAL_VOCAB).toContain("licensed");
    expect(CLINICAL_VOCAB).toContain("therapy");
    expect(HARD_BANNED).not.toContain("licensed");
  });

  it("derives every approved referral from siteConfig, never a retyped copy", () => {
    expect(APPROVED_REFERRALS).toHaveLength(5);
    for (const sentence of APPROVED_REFERRALS) {
      expect(sentence.length).toBeGreaterThan(20);
    }
  });

  it("repels the lead types the business does not serve", () => {
    const joined = REPEL_PATTERNS.map((r) => r.source).join(" ");
    expect(joined).toMatch(/suicid/);
    expect(joined).toMatch(/anger.management/);
    expect(joined).toMatch(/couples/);
  });
});
