import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Quotes from "./Quotes";

describe("<Quotes />", () => {
  it("shows today's quote and browses more", async () => {
    render(<Quotes />);
    expect(screen.queryByText(/daily fortune/i)).not.toBeInTheDocument();
    const first = screen.getByRole("blockquote").textContent;
    await userEvent.click(screen.getByLabelText("New quote"));
    expect(screen.getByRole("blockquote").textContent).not.toBe(first);
    expect(screen.queryByText(/more|today's quote/)).not.toBeInTheDocument();
  });
});
