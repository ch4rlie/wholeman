import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SurvivalStrategies } from "./SurvivalStrategies";
import { archetypeRoutes } from "@/lib/content/registry";
import { siteConfig } from "@/lib/site";

describe("SurvivalStrategies", () => {
  it("renders the heading and all 12 archetype triggers", () => {
    render(<SurvivalStrategies />);
    expect(screen.getByText(/survival strategy\?/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /The Nice Guy/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /The Avoider/ })).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(12);
  });

  it("links each archetype that has a published page to that page", () => {
    render(<SurvivalStrategies />);
    const routes = archetypeRoutes();
    expect(Object.keys(routes).length).toBeGreaterThan(0);
    for (const [archetype, href] of Object.entries(routes)) {
      // hidden: true — accordion panels stay in the DOM, which is what makes
      // these links crawlable; they are just not in the a11y tree when closed.
      const link = screen.getByRole("link", { name: new RegExp(archetype), hidden: true });
      expect(link).toHaveAttribute("href", href);
    }
  });

  it("renders no link for any archetype without a published page", () => {
    render(<SurvivalStrategies />);
    const routes = archetypeRoutes();
    // Derived, not a hard-coded name: this must not fail when a spoke ships.
    const unwritten = siteConfig.survival.strategies
      .map((s) => s.name)
      .filter((name) => !(name in routes));
    for (const name of unwritten) {
      expect(
        screen.queryByRole("link", { name: new RegExp(name), hidden: true }),
      ).toBeNull();
    }
  });

  it("adds exactly one link per published archetype and no others", () => {
    const { container } = render(<SurvivalStrategies />);
    const internal = container.querySelectorAll('a[href^="/"]');
    expect(internal).toHaveLength(Object.keys(archetypeRoutes()).length);
  });
});
