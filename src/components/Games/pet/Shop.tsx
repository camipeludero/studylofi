import { useLocalStorage } from "@/hooks/useLocalStorage";
import { ITEM_IDS, ITEMS } from "./items";
import { PixelArt } from "./PetSprite";
import { buy, cleanWallet, EMPTY_WALLET, REWARDS, WALLET_KEY, type Wallet } from "./wallet";

/** Things for the desktop, paid for with focus coins. */
export default function Shop() {
  const [raw, setWallet] = useLocalStorage<Wallet>(WALLET_KEY, EMPTY_WALLET);
  const wallet = cleanWallet(raw);

  return (
    <div className="flex flex-col gap-2 text-xs">
      <ul className="flex flex-col gap-1">
        {ITEM_IDS.map((id) => {
          const item = ITEMS[id];
          const owned = wallet.owned.includes(id);
          const short = wallet.coins < item.price;
          return (
            <li key={id} className="flex items-center gap-2 border-b border-dashed border-primary/40 py-1">
              <div className="flex size-9 shrink-0 items-end justify-center">
                <PixelArt sprite={item.sprite} className="max-h-9 w-full" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{item.label}</p>
                <p className="truncate opacity-70">{item.blurb}</p>
              </div>
              <button
                type="button"
                aria-label={owned ? `${item.label}: owned` : `Buy ${item.label} for ${item.price} coins`}
                disabled={owned || short}
                className="bevel-btn w-16 shrink-0 border-2 border-primary bg-surface px-1 py-1 disabled:opacity-50"
                onClick={() => setWallet(buy(wallet, id))}
              >
                {owned ? "owned" : `● ${item.price}`}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="opacity-70">
        earn coins by focusing: {REWARDS.focus} per finished focus session, {REWARDS.todo} per task done, {REWARDS.daily} for visiting each day.
        things you buy appear on the desktop.
      </p>
    </div>
  );
}
