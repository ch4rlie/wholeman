import { describe, expect, it } from "vitest";
import { siblingSpokes, spokeInterlinks, pillarInterlinks } from "./interlinks";

describe("siblingSpokes", () => {
  const all = ["a", "b", "c", "d"];

  it("picks the next two in order", () => {
    expect(siblingSpokes(all, "a")).toEqual(["b", "c"]);
  });

  it("wraps around the end", () => {
    expect(siblingSpokes(all, "d")).toEqual(["a", "b"]);
  });

  it("returns what exists when there are fewer than three spokes", () => {
    expect(siblingSpokes(["a", "b"], "a")).toEqual(["b"]);
    expect(siblingSpokes(["a"], "a")).toEqual([]);
  });
});

describe("spokeInterlinks", () => {
  it("always links up to the pillar and across to the circles hub", () => {
    const links = spokeInterlinks("nice-guy", "x", ["x", "y", "z"]);
    const hrefs = links.map((l) => l.href);
    expect(hrefs).toContain("/nice-guy");
    expect(hrefs).toContain("/circles");
    expect(hrefs).toContain("/nice-guy/y");
    expect(hrefs).not.toContain("/nice-guy/x");
  });

  it("gives the reader a way to act, last in the list", () => {
    const hrefs = spokeInterlinks("nice-guy", "x", ["x", "y", "z"]).map((l) => l.href);
    expect(hrefs).toContain("/apply");
    expect(hrefs.at(-1)).toBe("/apply");
    expect(hrefs.at(-2)).toBe("/circles");
  });
});

describe("pillarInterlinks", () => {
  it("links to circles and apply", () => {
    const hrefs = pillarInterlinks().map((l) => l.href);
    expect(hrefs).toEqual(["/circles", "/apply"]);
  });
});
