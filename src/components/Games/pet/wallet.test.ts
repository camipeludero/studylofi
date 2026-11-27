import { afterEach, describe, expect, it } from "vitest";
import { addCoins, buy, cleanWallet, earn, EMPTY_WALLET, WALLET_KEY } from "./wallet";

const stored = () => JSON.parse(localStorage.getItem(WALLET_KEY)!);

describe("wallet", () => {
  afterEach(() => localStorage.clear());

  it("starts with a few coins and repairs broken data", () => {
    expect(cleanWallet(null)).toEqual(EMPTY_WALLET);
    expect(cleanWallet({ coins: -5, owned: ["house", "spaceship"], paid: [1, "a"] })).toEqual({ coins: 10, owned: ["house"], paid: ["a"] });
  });

  it("pays each reward key only once", () => {
    const once = addCoins(EMPTY_WALLET, 2, "todo:1");
    expect(once.coins).toBe(12);
    expect(addCoins(once, 2, "todo:1")).toBe(once);
    expect(addCoins(once, 10).coins).toBe(22);
  });

  it("buys items it can afford, once", () => {
    const rich = { ...EMPTY_WALLET, coins: 60 };
    const withHouse = buy(rich, "house");
    expect(withHouse).toMatchObject({ coins: 10, owned: ["house"] });
    expect(buy(withHouse, "house")).toBe(withHouse);
    expect(buy(EMPTY_WALLET, "house")).toBe(EMPTY_WALLET);
  });

  it("earn() saves to storage from anywhere", () => {
    earn(5, "daily:2026-11-27");
    earn(5, "daily:2026-11-27");
    expect(stored().coins).toBe(15);
  });
});
