import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import CodeOfConductPage, { metadata } from "./page";
import { CONDUCT_REPORTING, CONDUCT_SECTIONS } from "@/lib/code-of-conduct";
import { siteConfig } from "@/lib/site";

describe("/code-of-conduct page", () => {
  it("renders every section heading", () => {
    render(<CodeOfConductPage />);
    expect(CONDUCT_SECTIONS.length).toBeGreaterThan(0);
    for (const section of CONDUCT_SECTIONS) {
      expect(
        screen.getByRole("heading", { name: section.heading }),
        `missing heading: ${section.heading}`,
      ).toBeInTheDocument();
    }
  });

  it("shows the six agreements exactly as /circles states them", () => {
    render(<CodeOfConductPage />);
    expect(siteConfig.agreements.items.length).toBe(6);
    for (const [term, explanation] of siteConfig.agreements.items) {
      expect(screen.getByText(term), `missing agreement: ${term}`).toBeInTheDocument();
      // getAllByText: the footer repeats the disclaimer, and short bodies may recur.
      expect(screen.getAllByText(explanation).length).toBeGreaterThan(0);
    }
  });

  it("states both limits on confidentiality", () => {
    render(<CodeOfConductPage />);
    const section = CONDUCT_SECTIONS.find((s) => s.id === "confidentiality");
    expect(section, "the confidentiality section was removed").toBeDefined();
    expect(section!.definitions?.length, "a limit was dropped").toBe(2);
    for (const [term] of section!.definitions!) {
      expect(screen.getByText(term)).toBeInTheDocument();
    }
  });

  it("names a real mailbox for every founder, as a mailto link", () => {
    render(<CodeOfConductPage />);
    expect(siteConfig.founders.people.length).toBeGreaterThan(1);
    for (const person of siteConfig.founders.people) {
      const link = screen.getByRole("link", { name: person.email });
      expect(link).toHaveAttribute("href", expect.stringContaining(`mailto:${person.email}`));
    }
  });

  it("states the routing rule, so a concern about a founder has somewhere to go", () => {
    render(<CodeOfConductPage />);
    expect(screen.getByText(CONDUCT_REPORTING.rule)).toBeInTheDocument();
  });

  it("carries the peer-support disclaimer in the body, not only the footer", () => {
    render(<CodeOfConductPage />);
    // Footer repeats it, so the body copy makes this two.
    expect(screen.getAllByText(siteConfig.disclaimer).length).toBeGreaterThan(1);
  });

  it("emits WebPage JSON-LD naming WholeMan as publisher", () => {
    const { container } = render(<CodeOfConductPage />);
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script, "no JSON-LD block").toBeTruthy();
    const parsed = JSON.parse(script!.innerHTML);
    expect(parsed["@type"]).toBe("WebPage");
    expect(parsed.url).toBe("https://wholeman.org/code-of-conduct");
    expect(parsed.publisher.name).toBe("WholeMan");
    // The description must match the served meta description, not drift from it.
    expect(parsed.description).toBe(metadata.description);
  });

  it("gives every section an anchor id a facilitator can link to", () => {
    const { container } = render(<CodeOfConductPage />);
    for (const section of CONDUCT_SECTIONS) {
      expect(container.querySelector(`#${section.id}`), `no anchor for ${section.id}`).toBeTruthy();
    }
  });
});
