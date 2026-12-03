import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Circles } from "./Circles";
import { siteConfig } from "@/lib/site";
import { callCta } from "@/lib/call-schedule";

describe("Circles section", () => {
  it("renders the headline and both offers", () => {
    render(<Circles />);
    expect(
      screen.getByRole("heading", { name: /a brotherhood that has your back\./i })
    ).toBeInTheDocument();
    expect(screen.getByText(siteConfig.brotherhoodCall.header)).toBeInTheDocument();
    expect(screen.getByText(siteConfig.circles.header)).toBeInTheDocument();
  });

  it("links the RSVP to Luma and the detail link to /circles", () => {
    render(<Circles />);
    expect(
      screen.getByRole("link", { name: /rsvp for|ask about the next call/i }),
    ).toHaveAttribute("href", callCta().href);
    expect(screen.getByRole("link", { name: /explore the circles/i })).toHaveAttribute("href", "/circles");
  });
});
