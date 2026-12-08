import { describe, expect, it } from "vitest";
import sitemap from "./sitemap";
import robots from "./robots";
import { allContentRoutes } from "@/lib/content/registry";

describe("sitemap", () => {
  it("lists every public route exactly once", () => {
    const urls = sitemap().map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const route of ["", "/circles", "/coaching", "/podcast", "/about", "/apply"]) {
      expect(urls).toContain(`https://wholeman.org${route}`);
    }
  });

  it("omits /thanks, which has no search value", () => {
    expect(sitemap().map((e) => e.url)).not.toContain("https://wholeman.org/thanks");
  });

  it("gives the commercial hub the highest priority after the home page", () => {
    const entries = sitemap();
    const home = entries.find((e) => e.url === "https://wholeman.org")!;
    const circles = entries.find((e) => e.url === "https://wholeman.org/circles")!;
    expect(home.priority).toBeGreaterThanOrEqual(circles.priority!);
    expect(circles.priority).toBeGreaterThan(0.5);
  });
});

describe("robots", () => {
  it("allows crawling and points at the sitemap", () => {
    const r = robots();
    expect(r.sitemap).toBe("https://wholeman.org/sitemap.xml");
    expect(r.rules).toMatchObject({ userAgent: "*", allow: "/" });
  });
});

describe("sitemap content coverage", () => {
  it("includes every content route, so no page is left uncrawled", () => {
    const urls = sitemap().map((e) => e.url);
    for (const route of allContentRoutes()) {
      expect(urls).toContain(`https://wholeman.org${route}`);
    }
  });

  it("still has no duplicates once content is added", () => {
    const urls = sitemap().map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
  });
});
