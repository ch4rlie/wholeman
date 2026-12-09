import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Interlinks } from "./Interlinks";

describe("Interlinks", () => {
  it("renders each generated link", () => {
    render(
      <Interlinks
        links={[
          { href: "/nice-guy", label: "Nice guy" },
          { href: "/circles", label: "Join a men's circle" },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "Nice guy" })).toHaveAttribute("href", "/nice-guy");
    expect(screen.getByRole("link", { name: "Join a men's circle" })).toHaveAttribute("href", "/circles");
  });

  it("renders nothing when there are no links", () => {
    const { container } = render(<Interlinks links={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
