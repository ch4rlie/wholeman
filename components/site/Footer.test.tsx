import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";
import { publishedPillars } from "@/lib/content/registry";
import { humanize } from "@/lib/content/interlinks";

describe("Footer", () => {
  it("renders the peer-support disclaimer with the 988 crisis line", () => {
    render(<Footer />);
    expect(screen.getByText(/call\/text 988 \(US\)/)).toBeInTheDocument();
    expect(screen.getByText(/not therapy, counseling/)).toBeInTheDocument();
  });

  it("links every published pillar, so no content page is an orphan", () => {
    render(<Footer />);
    const published = publishedPillars();
    expect(published.length).toBeGreaterThan(0);
    for (const pillar of published) {
      const link = screen.getByRole("link", { name: humanize(pillar) });
      expect(link).toHaveAttribute("href", `/${pillar}`);
    }
  });

  it("does not link a pillar that has no hub yet", () => {
    render(<Footer />);
    expect(screen.queryByRole("link", { name: "Empty After Success" })).toBeNull();
  });

  it("labels the pillar links as a navigation landmark", () => {
    render(<Footer />);
    expect(screen.getByRole("navigation", { name: /write|read|pillar/i })).toBeInTheDocument();
  });
});
