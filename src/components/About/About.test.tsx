import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import About from "./About";

describe("<About />", () => {
  it("links Cami to the GitHub profile in a new tab", () => {
    render(<About />);
    const link = screen.getByRole("link", { name: "Cami" });
    expect(link).toHaveAttribute("href", "https://github.com/camipeludero");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer");
  });

  it("credits the icon sets (Streamline's licence requires it)", () => {
    render(<About />);
    expect(screen.getByRole("link", { name: "Streamline" })).toHaveAttribute("href", "https://www.streamlinehq.com");
    expect(screen.getByText(/CC BY 4\.0/)).toBeInTheDocument();
  });
});
