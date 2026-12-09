import { describe, it, expect } from "vitest";
import { publishedPillars, archetypeRoutes } from "./registry";
import { PILLAR_SLUGS } from "./types";
import { siteConfig } from "@/lib/site";

describe("publishedPillars", () => {
  it("returns only pillars that have a hub on disk", () => {
    const published = publishedPillars();
    expect(published).toContain("nice-guy");
    expect(published).toContain("marriage-crisis");
    // Anti-vacuity: this must be a real filter, not every slug.
    expect(published.length).toBeLessThan(PILLAR_SLUGS.length);
  });

  it("preserves the declared pillar order so the footer is stable", () => {
    const published = publishedPillars();
    const declaredOrder = PILLAR_SLUGS.filter((p) => published.includes(p));
    expect(published).toEqual(declaredOrder);
  });
});

describe("archetypeRoutes", () => {
  it("maps a published spoke's archetype to its route", () => {
    const routes = archetypeRoutes();
    expect(routes["The Stoic"]).toBe("/marriage-crisis/emotionally-unavailable");
    expect(routes["The Nice Guy"]).toBe("/nice-guy/the-nice-guy");
  });

  it("omits archetypes that have no published spoke", () => {
    const routes = archetypeRoutes();
    expect(routes["The Controller"]).toBeUndefined();
  });

  it("only ever uses archetype names that exist in siteConfig", () => {
    const routes = archetypeRoutes();
    const known = siteConfig.survival.strategies.map((s) => s.name);
    for (const name of Object.keys(routes)) {
      expect(known).toContain(name);
    }
  });

  it("never maps two archetypes to the same route", () => {
    const routes = archetypeRoutes();
    const values = Object.values(routes);
    expect(new Set(values).size).toBe(values.length);
  });
});
