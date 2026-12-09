import { describe, expect, it } from "vitest";
import { siteConfig } from "@/lib/site";
import { scanText } from "./scan";

describe("scanText", () => {
  it("passes clean copy", () => {
    expect(scanText("a.mdx", "Men meet weekly and tell the truth.")).toEqual([]);
  });

  it("flags hard-banned self-description", () => {
    const found = scanText("a.mdx", "We have a trained facilitator in every circle.");
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ rule: "hard", phrase: "trained facilitator" });
  });

  it("gives hard-banned phrases no allowlist escape", () => {
    const text = `${siteConfig.disclaimer} Our evidence-based method works.`;
    expect(scanText("a.mdx", text).some((v) => v.phrase === "evidence-based")).toBe(true);
  });

  it("flags clinical vocabulary used as self-description", () => {
    const found = scanText("a.mdx", "Our licensed team offers treatment.");
    expect(found.map((v) => v.phrase).sort()).toEqual(["licensed", "treatment"]);
  });

  it("allows the site's own crisis copy", () => {
    expect(scanText("lib/site.ts", siteConfig.disclaimer)).toEqual([]);
    expect(scanText("lib/site.ts", siteConfig.whoFor.notItems[0])).toEqual([]);
    expect(scanText("lib/site.ts", siteConfig.survival.recognize)).toEqual([]);
  });

  it("matches whole words only, so 'therapist' does not fire on 'therapeutic'", () => {
    expect(scanText("a.mdx", "A therapeutic silence fell.")).toEqual([]);
  });

  it("flags repel phrasing in metadata but not in body prose", () => {
    expect(scanText("a.mdx", "anger management class", { metadata: true })).toHaveLength(1);
    expect(scanText("a.mdx", "anger management class")).toEqual([]);
  });

  it("allows short approved fragments like the FAQ heading", () => {
    expect(scanText("a.mdx", "Is this therapy?")).toEqual([]);
  });

  it("still flags the same vocabulary outside an approved fragment", () => {
    expect(scanText("a.mdx", "Is this therapy good?").some((v) => v.phrase === "therapy")).toBe(true);
  });
});
