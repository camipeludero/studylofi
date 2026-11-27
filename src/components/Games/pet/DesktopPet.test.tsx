import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WindowManagerProvider } from "@/desktop/WindowManager";
import DesktopPet, { ROAM_KEY } from "./DesktopPet";
import { adopt, PET_KEY } from "./petLogic";
import { PETS_KEY } from "./pets";
import { FOCUS_DONE_EVENT, WALLET_KEY } from "./wallet";

// happy-dom has no layout: give the floor a width
class FakeResizeObserver {
  constructor(private cb: ResizeObserverCallback) {}
  observe() {
    this.cb([{ contentRect: { width: 1000 } } as ResizeObserverEntry], this as unknown as ResizeObserver);
  }
  disconnect() {}
  unobserve() {}
}

const renderPet = () =>
  render(
    <WindowManagerProvider>
      <DesktopPet />
    </WindowManagerProvider>,
  );
const pet = () => screen.getByRole("button", { name: /^pickle:/ });

describe("<DesktopPet />", () => {
  beforeEach(() => vi.stubGlobal("ResizeObserver", FakeResizeObserver));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    localStorage.clear();
  });

  it("shows nothing without a pet, or when turned off", () => {
    renderPet();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    localStorage.setItem(PET_KEY, JSON.stringify(adopt("frog", "pickle", Date.now())));
    localStorage.setItem(ROAM_KEY, "false");
    renderPet();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("walks on the floor, shows owned items and pays the daily coins once", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    localStorage.setItem(PET_KEY, JSON.stringify(adopt("frog", "pickle", Date.now())));
    localStorage.setItem(WALLET_KEY, JSON.stringify({ coins: 0, owned: ["plant", "bowl"], paid: [] }));
    renderPet();
    act(() => vi.advanceTimersByTime(200));
    expect(pet()).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "water the plant" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "fill the food bowl" })).toBeInTheDocument();
    expect(document.querySelector('[data-item="house"]')).toBeNull();
    expect(JSON.parse(localStorage.getItem(WALLET_KEY)!).coins).toBe(5);

    const start = pet().style.left;
    for (let i = 0; i < 80; i++) act(() => vi.advanceTimersByTime(100));
    expect(pet().style.left).not.toBe(start);
  });

  it("clicking the pet cuddles it", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    localStorage.setItem(PET_KEY, JSON.stringify({ ...adopt("frog", "pickle", Date.now()), stats: { full: 80, happy: 50, energy: 80 } }));
    renderPet();
    act(() => vi.advanceTimersByTime(200));
    await userEvent.click(pet());
    expect(JSON.parse(localStorage.getItem(PETS_KEY)!).list[0].stats.happy).toBe(56);
  });

  it("a sleeping pet with a house goes inside", () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    localStorage.setItem(PET_KEY, JSON.stringify({ ...adopt("frog", "pickle", Date.now()), asleep: true, stats: { full: 80, happy: 80, energy: 10 } }));
    localStorage.setItem(WALLET_KEY, JSON.stringify({ coins: 0, owned: ["house"], paid: [] }));
    renderPet();
    for (let i = 0; i < 300; i++) act(() => vi.advanceTimersByTime(100));
    expect(screen.queryByRole("button", { name: /^pickle:/ })).not.toBeInTheDocument();
    expect(screen.getByText("z Z")).toBeInTheDocument();
  });

  it("clicking the filled bowl sends the pet to eat and fills its food", () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    localStorage.setItem(PET_KEY, JSON.stringify({ ...adopt("frog", "pickle", Date.now()), stats: { full: 20, happy: 80, energy: 80 } }));
    localStorage.setItem(WALLET_KEY, JSON.stringify({ coins: 0, owned: ["bowl"], paid: [] }));
    renderPet();
    act(() => vi.advanceTimersByTime(200));
    act(() => screen.getByRole("button", { name: "fill the food bowl" }).click());
    for (let i = 0; i < 200; i++) act(() => vi.advanceTimersByTime(100));
    expect(JSON.parse(localStorage.getItem(PETS_KEY)!).list[0].stats.full).toBeGreaterThanOrEqual(44);
  });

  it("every pet roams", () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    localStorage.setItem(PETS_KEY, JSON.stringify({ list: [adopt("frog", "pickle", 1), { ...adopt("cat", "pumpkin", 2) }], active: "pet-1" }));
    renderPet();
    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByRole("button", { name: /^pickle:/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^pumpkin:/ })).toBeInTheDocument();
  });

  it("the lamp turns on and off", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    localStorage.setItem(PET_KEY, JSON.stringify(adopt("frog", "pickle", Date.now())));
    localStorage.setItem(WALLET_KEY, JSON.stringify({ coins: 0, owned: ["lamp", "rug"], paid: [] }));
    renderPet();
    act(() => vi.advanceTimersByTime(200));
    expect(document.querySelector('[data-item="rug"]')).not.toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "turn the lamp on" }));
    expect(screen.getByRole("button", { name: "turn the lamp off" })).toHaveAttribute("aria-pressed", "true");
  });

  it("pets hop when a focus session ends", () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    localStorage.setItem(PET_KEY, JSON.stringify(adopt("frog", "pickle", Date.now())));
    renderPet();
    act(() => vi.advanceTimersByTime(200));
    act(() => void window.dispatchEvent(new Event(FOCUS_DONE_EVENT)));
    expect(pet().querySelector("[data-cheering]")).not.toBeNull();
    act(() => vi.advanceTimersByTime(2100));
    expect(pet().querySelector("[data-cheering]")).toBeNull();
  });
});
