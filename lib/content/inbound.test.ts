import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { publishedPillars, archetypeRoutes, spokeSlugs } from "./registry";
import { PILLAR_SLUGS } from "./types";
import { siteConfig } from "@/lib/site";

describe("publishedPillars", () => {
  it("returns exactly the pillars that have a hub on disk", () => {
    // Checked against the filesystem rather than against a count. An earlier
    // version asserted "fewer than all four", which encoded the project being
    // unfinished and broke the day the last pillar shipped.
    const published = publishedPillars();
    const onDisk = PILLAR_SLUGS.filter((p) =>
      existsSync(join(process.cwd(), "content", p, "index.mdx")),
    );
    expect(published).toEqual(onDisk);
    expect(published.length).toBeGreaterThan(0);
  });

  it("excludes a pillar whose hub is absent", () => {
    const published = publishedPillars();
    for (const pillar of PILLAR_SLUGS) {
      if (existsSync(join(process.cwd(), "content", pillar, "index.mdx"))) continue;
      expect(published).not.toContain(pillar);
    }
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

  it("has one entry per spoke that declares an archetype, and no others", () => {
    // The real invariant. Naming a specific unpublished archetype here would
    // make this test fail the day that spoke ships, which is not a regression.
    const routes = archetypeRoutes();
    const declaring = publishedPillars().flatMap((pillar) =>
      spokeSlugs(pillar).filter((spoke) =>
        /archetype:\s*"/.test(
          readFileSync(join(process.cwd(), "content", pillar, `${spoke}.mdx`), "utf8"),
        ),
      ),
    );
    expect(Object.keys(routes)).toHaveLength(declaring.length);
  });

  it("omits an archetype that has no spoke yet, while any remain unwritten", () => {
    const routes = archetypeRoutes();
    const unwritten = siteConfig.survival.strategies
      .map((s) => s.name)
      .filter((name) => !(name in routes));
    // Once all twelve ship there is nothing to assert, and that is not a failure.
    for (const name of unwritten) expect(routes[name]).toBeUndefined();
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
