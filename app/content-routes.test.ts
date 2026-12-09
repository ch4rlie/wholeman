import fs from "node:fs";
import { describe, expect, it } from "vitest";

const ROUTES = ["app/[pillar]/page.tsx", "app/[pillar]/[spoke]/page.tsx"];

describe("content routes", () => {
  it.each(ROUTES)("%s renders the crisis note", (route) => {
    expect(fs.readFileSync(route, "utf8")).toContain("<CrisisNote />");
  });

  it.each(ROUTES)("%s renders generated interlinks", (route) => {
    expect(fs.readFileSync(route, "utf8")).toContain("<Interlinks");
  });

  it.each(ROUTES)("%s sets a canonical URL", (route) => {
    expect(fs.readFileSync(route, "utf8")).toContain("canonical");
  });

  it.each(ROUTES)("%s renders JSON-LD", (route) => {
    const source = fs.readFileSync(route, "utf8");
    expect(source).toContain('type="application/ld+json"');
    expect(source).toContain("JSON.stringify(jsonLd)");
    expect(source).toContain('"@context": "https://schema.org"');
  });

  it.each(ROUTES)("%s overrides the layout's OpenGraph tags per page", (route) => {
    const source = fs.readFileSync(route, "utf8");
    expect(source).toContain("openGraph:");
    expect(source).toContain("url: `/${pillar}");
  });
});
