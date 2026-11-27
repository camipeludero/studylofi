import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { adopt, PET_KEY } from "./petLogic";
import PixelPet from "./PixelPet";
import { ROAM_KEY } from "./DesktopPet";
import { WALLET_KEY } from "./wallet";

const stored = () => JSON.parse(localStorage.getItem(PET_KEY)!);
const meter = (name: string) => Number(screen.getByRole("meter", { name }).getAttribute("aria-valuenow"));

describe("<PixelPet />", () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it("first visit: choose a pet and name it", async () => {
    const user = userEvent.setup();
    render(<PixelPet />);
    expect(screen.getAllByRole("radio")).toHaveLength(4);
    await user.click(screen.getByRole("radio", { name: "bunny" }));
    expect(screen.getByLabelText("Pet name")).toHaveAttribute("placeholder", "mochi");
    await user.type(screen.getByLabelText("Pet name"), "clover");
    await user.click(screen.getByRole("button", { name: "adopt" }));
    expect(stored()).toMatchObject({ species: "bunny", name: "clover" });
    expect(screen.getByText("clover")).toBeInTheDocument();
    expect(screen.getByText(/baby bunny · new today/)).toBeInTheDocument();
  });

  it("an empty name uses the suggested one", async () => {
    render(<PixelPet />);
    await userEvent.click(screen.getByRole("radio", { name: "dog" }));
    await userEvent.click(screen.getByRole("button", { name: "adopt" }));
    expect(stored().name).toBe("bean");
  });

  it("feeding fills the food meter and says something", async () => {
    localStorage.setItem(PET_KEY, JSON.stringify({ ...adopt("cat", "pumpkin", Date.now()), stats: { full: 20, happy: 80, energy: 80 } }));
    render(<PixelPet />);
    expect(screen.getByRole("status")).toHaveTextContent("pumpkin is hungry");
    expect(document.querySelector('[data-bubble="apple"]')).not.toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "feed" }));
    expect(meter("food")).toBe(45);
    expect(screen.getByRole("status")).toHaveTextContent("yum!");
  });

  it("the message fades back to the mood", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    localStorage.setItem(PET_KEY, JSON.stringify(adopt("frog", "pickle", Date.now())));
    render(<PixelPet />);
    await userEvent.click(screen.getByRole("button", { name: "pet" }));
    expect(screen.getByRole("status")).toHaveTextContent(/^♥$/);
    act(() => vi.advanceTimersByTime(2600));
    expect(screen.getByRole("status")).toHaveTextContent("pickle is happy ♥");
  });

  it("sleep closes the eyes, disables feeding and wakes up again", async () => {
    localStorage.setItem(PET_KEY, JSON.stringify(adopt("frog", "pickle", Date.now())));
    render(<PixelPet />);
    await userEvent.click(screen.getByRole("button", { name: "sleep" }));
    expect(screen.getByRole("img", { name: "frog, sleeping" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "feed" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "wake" }));
    expect(screen.getByRole("button", { name: "feed" })).toBeEnabled();
  });

  it("needs drop while you're away", () => {
    const born = Date.now() - 5 * 3_600_000;
    localStorage.setItem(PET_KEY, JSON.stringify(adopt("dog", "bean", born)));
    render(<PixelPet />);
    expect(meter("food")).toBeLessThan(80);
    expect(screen.getByText("bean")).toBeInTheDocument();
  });

  it("adopting a different pet asks first", async () => {
    localStorage.setItem(PET_KEY, JSON.stringify(adopt("dog", "bean", Date.now())));
    render(<PixelPet />);
    await userEvent.click(screen.getByRole("button", { name: "adopt a different pet" }));
    expect(screen.getByText("bean")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "sure? say goodbye to bean" }));
    expect(screen.getByText("choose your pixel pet")).toBeInTheDocument();
  });

  it("broken saved data shows the adoption screen", () => {
    localStorage.setItem(PET_KEY, JSON.stringify({ species: "dragon" }));
    render(<PixelPet />);
    expect(screen.getByText("choose your pixel pet")).toBeInTheDocument();
  });

  it("the shop sells things for coins and remembers them", async () => {
    localStorage.setItem(PET_KEY, JSON.stringify(adopt("frog", "pickle", Date.now())));
    localStorage.setItem(WALLET_KEY, JSON.stringify({ coins: 30, owned: [], paid: [] }));
    render(<PixelPet />);
    expect(screen.getByLabelText("Coins")).toHaveTextContent("30");
    await userEvent.click(screen.getByRole("tab", { name: "shop" }));
    expect(screen.getByRole("button", { name: "Buy little house for 50 coins" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Buy ball for 15 coins" }));
    expect(screen.getByLabelText("Coins")).toHaveTextContent("15");
    expect(screen.getByRole("button", { name: "ball: owned" })).toBeDisabled();
    expect(JSON.parse(localStorage.getItem(WALLET_KEY)!).owned).toEqual(["ball"]);
  });

  it("the desktop toggle is remembered", async () => {
    localStorage.setItem(PET_KEY, JSON.stringify(adopt("frog", "pickle", Date.now())));
    render(<PixelPet />);
    await userEvent.click(screen.getByRole("checkbox", { name: "lives on the desktop" }));
    expect(localStorage.getItem(ROAM_KEY)).toBe("false");
  });
});
