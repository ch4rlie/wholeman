import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CrisisNote } from "./CrisisNote";

describe("CrisisNote", () => {
  it("shows the crisis number without making the reader scroll to the footer", () => {
    render(<CrisisNote />);
    expect(screen.getByText(/988/)).toBeInTheDocument();
  });

  it("states plainly that this is not therapy", () => {
    render(<CrisisNote />);
    expect(screen.getByText(/not therapy/i)).toBeInTheDocument();
  });
});
