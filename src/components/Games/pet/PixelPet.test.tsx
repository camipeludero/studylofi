import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { adopt, PET_KEY } from "./petLogic";
import PixelPet from "./PixelPet";
import { ROAM_KEY } from "./DesktopPet";
import { PETS_KEY } from "./pets";
import { WALLET_KEY } from "./wallet";

const stored = () => JSON.parse(localStorage.getItem(PETS_KEY)!).list.at(-1);
const meter = (name: string) => Number(screen.getByRole("meter", { name }).getAttribute("aria-valuenow"));

describe("<PixelPet />", () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it("first visit: choose a pet and name it", async () => {
    const user = userEvent.setup();
    render(<PixelPet />);
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    await user.click(screen.getByRole("radio", { name: "bunny" }));
    expect(screen.getByLabelText("Pet name")).toHaveAttribute("placeholder", "mochi");
    await user.type(screen.getByLabelText("Pet name"), "clover");
    await user.click(screen.getByRole("button", { name: "adopt" }));
    expect(stored()).toMatchObject({ species: "bunny", name: "clover" });
    expect(screen.getByRole("tab", { name: "clover" })).toBeInTheDocument();
    expect(screen.getByText("baby bunny · new today")).toBeInTheDocument();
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
    expect(screen.getByRole("tab", { name: "bean" })).toBeInTheDocument();
  });

  it("saying goodbye asks first", async () => {
    localStorage.setItem(PET_KEY, JSON.stringify(adopt("dog", "bean", Date.now())));
    render(<PixelPet />);
    await userEvent.click(screen.getByRole("button", { name: "say goodbye" }));
    expect(screen.getByRole("tab", { name: "bean" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "sure? say goodbye to bean" }));
    expect(screen.getByText("choose your pixel pet")).toBeInTheDocument();
  });

  it("another pet costs coins; you can switch between them", async () => {
    const user = userEvent.setup();
    localStorage.setItem(PET_KEY, JSON.stringify(adopt("dog", "bean", Date.now())));
    localStorage.setItem(WALLET_KEY, JSON.stringify({ coins: 120, owned: [], paid: [] }));
    render(<PixelPet />);
    await user.click(screen.getByRole("button", { name: "Adopt another pet" }));
    expect(screen.getByText("adopt another pet")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "cat" }));
    await user.click(screen.getByRole("button", { name: "adopt for ● 100" }));
    expect(screen.getByLabelText("Coins")).toHaveTextContent("20");
    expect(screen.getByRole("tab", { name: "pumpkin" })).toHaveAttribute("aria-selected", "true");
    await user.click(screen.getByRole("tab", { name: "bean" }));
    expect(screen.getByText("baby dog · new today")).toBeInTheDocument();
  });

  it("can't adopt another without enough coins", async () => {
    localStorage.setItem(PET_KEY, JSON.stringify(adopt("dog", "bean", Date.now())));
    render(<PixelPet />);
    await userEvent.click(screen.getByRole("button", { name: "Adopt another pet" }));
    expect(screen.getByRole("button", { name: "adopt for ● 100" })).toBeDisabled();
    expect(screen.getByText("you need 90 more coins")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "back" }));
    expect(screen.getByRole("tab", { name: "bean" })).toBeInTheDocument();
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
    await userEvent.click(screen.getByRole("checkbox", { name: /live on the desktop/ }));
    expect(localStorage.getItem(ROAM_KEY)).toBe("false");
  });

  it("buys a hat and the pet wears it, then takes it off", async () => {
    localStorage.setItem(PET_KEY, JSON.stringify(adopt("cat", "pumpkin", Date.now())));
    localStorage.setItem(WALLET_KEY, JSON.stringify({ coins: 30, owned: [], wardrobe: [], paid: [] }));
    const user = userEvent.setup();
    render(<PixelPet />);
    await user.click(screen.getByRole("tab", { name: "shop" }));
    await user.click(screen.getByRole("button", { name: "Buy party hat for 20 coins" }));
    expect(JSON.parse(localStorage.getItem(WALLET_KEY)!).wardrobe).toEqual(["party"]);
    await user.click(screen.getByRole("button", { name: "pumpkin wears the party hat" }));
    expect(stored().wear).toBe("party");
    await user.click(screen.getByRole("button", { name: "Take off party hat" }));
    expect(stored().wear).toBeUndefined();
  });

  it("cats and dogs get a coat picker when adopting", async () => {
    const user = userEvent.setup();
    render(<PixelPet />);
    expect(screen.queryByRole("radiogroup", { name: "Coat" })).not.toBeInTheDocument(); // the frog has one look
    await user.click(screen.getByRole("radio", { name: "cat" }));
    await user.click(screen.getByRole("radio", { name: "black" }));
    await user.click(screen.getByRole("button", { name: "adopt" }));
    expect(stored()).toMatchObject({ species: "cat", coat: "black" });
  });
});
