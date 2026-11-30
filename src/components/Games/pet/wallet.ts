import { readStorage, writeStorage } from "@/hooks/useLocalStorage";
import { ACCESSORIES, isAccessory, type AccessoryId } from "./accessories";
import { ITEMS, type ItemId } from "./items";

/** Coins for the pet shop, earned by focusing (studying or working). */
export type Wallet = {
  coins: number;
  owned: ItemId[];
  /** accessories bought (any pet can wear them) */
  wardrobe: AccessoryId[];
  /** reward keys already paid out (a todo, a day), so nothing pays twice */
  paid: string[];
};

export const WALLET_KEY = "studylofi.pet.wallet";
export const EMPTY_WALLET: Wallet = { coins: 10, owned: [], wardrobe: [], paid: [] };
const KEEP_PAID = 500;

export const REWARDS = { focus: 10, todo: 2, daily: 5, habit: 2, allHabits: 5 } as const;

/** Tolerates missing or broken storage. */
export function cleanWallet(v: unknown): Wallet {
  const w = (v ?? {}) as Partial<Wallet>;
  return {
    coins: typeof w.coins === "number" && w.coins >= 0 ? Math.floor(w.coins) : EMPTY_WALLET.coins,
    owned: Array.isArray(w.owned) ? w.owned.filter((id): id is ItemId => id in ITEMS) : [],
    wardrobe: Array.isArray(w.wardrobe) ? w.wardrobe.filter(isAccessory) : [],
    paid: Array.isArray(w.paid) ? w.paid.filter((k): k is string => typeof k === "string") : [],
  };
}

/** Pure: add coins, once per `key` when given. */
export function addCoins(wallet: Wallet, amount: number, key?: string): Wallet {
  if (key && wallet.paid.includes(key)) return wallet;
  return { ...wallet, coins: wallet.coins + amount, paid: key ? [...wallet.paid, key].slice(-KEEP_PAID) : wallet.paid };
}

/** Pure: buy an item if affordable and not owned yet. */
export function buy(wallet: Wallet, id: ItemId): Wallet {
  const price = ITEMS[id].price;
  if (wallet.owned.includes(id) || wallet.coins < price) return wallet;
  return { ...wallet, coins: wallet.coins - price, owned: [...wallet.owned, id] };
}

/** Pure: buy an accessory if affordable and not owned yet. */
export function buyAccessory(wallet: Wallet, id: AccessoryId): Wallet {
  const price = ACCESSORIES[id].price;
  if (wallet.wardrobe.includes(id) || wallet.coins < price) return wallet;
  return { ...wallet, coins: wallet.coins - price, wardrobe: [...wallet.wardrobe, id] };
}

/** Pay a reward from anywhere in the app (pomodoro, todos…). */
export function earn(amount: number, key?: string) {
  const wallet = cleanWallet(readStorage<unknown>(WALLET_KEY, null));
  const next = addCoins(wallet, amount, key);
  if (next !== wallet) writeStorage(WALLET_KEY, next);
}

export const today = (now: number) => {
  const d = new Date(now);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** Fired when a focus session ends, so pets can cheer. */
export const FOCUS_DONE_EVENT = "studylofi:focus-done";
