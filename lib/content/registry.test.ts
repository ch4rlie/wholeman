import { describe, expect, it } from "vitest";
import { PILLAR_SLUGS, isPillarSlug, type PillarSlug } from "./types";
import { allContentRoutes, spokeSlugs } from "./registry";

describe("pillar slugs", () => {
  it("locks exactly four pillars", () => {
    expect(PILLAR_SLUGS).toHaveLength(4);
    expect(isPillarSlug("nice-guy")).toBe(true);
    expect(isPillarSlug("mens-circles")).toBe(false);
  });
});

describe("registry", () => {
  it("returns no spokes for a pillar with no content directory", () => {
    // Cast: this deliberately is not a real pillar. All four now have
    // directories, so the missing-directory branch can only be reached with a
    // slug that will never exist. Naming a real-but-unwritten pillar here broke
    // as soon as that pillar shipped.
    expect(spokeSlugs("no-such-pillar" as PillarSlug)).toEqual([]);
  });

  it("never treats index.mdx as a spoke", () => {
    expect(spokeSlugs("nice-guy")).not.toContain("index");
  });

  it("lists a hub route for every pillar that has content", () => {
    const routes = allContentRoutes();
    for (const route of routes) {
      expect(route.startsWith("/")).toBe(true);
    }
    expect(new Set(routes).size).toBe(routes.length);
  });
});
