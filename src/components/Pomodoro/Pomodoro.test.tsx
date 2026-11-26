import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Pomodoro from "./Pomodoro";

describe("<Pomodoro />", () => {
  it("shows lengths in minutes", () => {
    render(<Pomodoro />);
    expect(screen.getByLabelText("Session minutes")).toHaveTextContent("25");
    expect(screen.getByLabelText("Break minutes")).toHaveTextContent("5");
    expect(screen.getByRole("timer")).toHaveTextContent("25:00");
  });

  it("adjusting session length updates the paused clock", async () => {
    render(<Pomodoro />);
    await userEvent.click(screen.getByLabelText("Increase Session"));
    expect(screen.getByLabelText("Session minutes")).toHaveTextContent("26");
    expect(screen.getByRole("timer")).toHaveTextContent("26:00");
  });

  it("toggles start/pause label", async () => {
    render(<Pomodoro />);
    await userEvent.click(screen.getByLabelText("Start timer"));
    expect(screen.getByLabelText("Pause timer")).toBeInTheDocument();
  });
});
