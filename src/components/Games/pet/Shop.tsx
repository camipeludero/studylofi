import { useLocalStorage } from "@/hooks/useLocalStorage";
import { ACCESSORIES, ACCESSORY_IDS, type AccessoryId } from "./accessories";
import { ITEM_IDS, ITEMS } from "./items";
import type { Pet } from "./petLogic";
import { PixelArt } from "./PetSprite";
import { buy, buyAccessory, cleanWallet, EMPTY_WALLET, REWARDS, WALLET_KEY, type Wallet } from "./wallet";

const ROW = "flex items-center gap-2 border-b border-dashed border-primary/40 py-1";
const BUY = "bevel-btn w-16 shrink-0 border-2 border-primary bg-surface px-1 py-1 disabled:opacity-50";
const HEADING = "tracking-wider text-primary uppercase";

/** Things for the desktop and for your pets to wear, paid for with focus coins. */
export default function Shop({ pet, onWear }: { pet: Pet; onWear: (wear: AccessoryId | undefined) => void }) {
  const [raw, setWallet] = useLocalStorage<Wallet>(WALLET_KEY, EMPTY_WALLET);
  const wallet = cleanWallet(raw);

  return (
    <div className="flex flex-col gap-2 text-xs">
      <p className={HEADING}>for the desktop</p>
      <ul className="flex flex-col gap-1">
        {ITEM_IDS.map((id) => {
          const item = ITEMS[id];
          const owned = wallet.owned.includes(id);
          return (
            <li key={id} className={ROW}>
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
                disabled={owned || wallet.coins < item.price}
                className={BUY}
                onClick={() => setWallet(buy(wallet, id))}
              >
                {owned ? "owned" : `● ${item.price}`}
              </button>
            </li>
          );
        })}
      </ul>

      <p className={HEADING}>for {pet.name} to wear</p>
      <ul className="flex flex-col gap-1">
        {ACCESSORY_IDS.map((id) => {
          const acc = ACCESSORIES[id];
          const owned = wallet.wardrobe.includes(id);
          const worn = pet.wear === id;
          return (
            <li key={id} className={ROW}>
              <div className="flex size-9 shrink-0 items-center justify-center">
                <PixelArt sprite={{ palette: acc.palette, rows: acc.rows }} className="max-h-7 w-7" />
              </div>
              <p className="min-w-0 flex-1 font-bold">{acc.label}</p>
              {owned ? (
                <button
                  type="button"
                  aria-label={worn ? `Take off ${acc.label}` : `${pet.name} wears the ${acc.label}`}
                  aria-pressed={worn}
                  className={BUY}
                  onClick={() => onWear(worn ? undefined : id)}
                >
                  {worn ? "take off" : "wear"}
                </button>
              ) : (
                <button
                  type="button"
                  aria-label={`Buy ${acc.label} for ${acc.price} coins`}
                  disabled={wallet.coins < acc.price}
                  className={BUY}
                  onClick={() => setWallet(buyAccessory(wallet, id))}
                >
                  ● {acc.price}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <p className="opacity-70">
        earn coins by focusing: {REWARDS.focus} per finished focus session, {REWARDS.todo} per task done, {REWARDS.habit} per habit ticked (+{REWARDS.allHabits} when all are done), {REWARDS.daily} for visiting each day.
        things for the desktop appear there; anything to wear can go on any of your pets.
      </p>
    </div>
  );
}
