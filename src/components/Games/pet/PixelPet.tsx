import { useEffect, useState } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useNow } from "@/hooks/useNow";
import { WindowFooter } from "../../Basic/Window";
import Adopt from "./Adopt";
import CarePanel from "./CarePanel";
import { ROAM_KEY } from "./DesktopPet";
import { adopt, catchUp, daysOld, moodOf, stageOf, type Mood, type Pet, type Result } from "./petLogic";
import { MAX_PETS, PET_PRICE, usePets } from "./pets";
import Shop from "./Shop";
import type { BubbleKind } from "./sprites";
import { cleanWallet, EMPTY_WALLET, WALLET_KEY, type Wallet } from "./wallet";

const MOOD_TEXT: Record<Mood, (name: string) => string> = {
  sleeping: (n) => `${n} is sleeping… zzz`,
  hungry: (n) => `${n} is hungry`,
  sleepy: (n) => `${n} is getting sleepy`,
  sad: (n) => `${n} wants some attention`,
  happy: (n) => `${n} is happy ♥`,
  ok: (n) => `${n} is doing fine`,
};
const TAB = "bevel-btn border-2 border-primary px-2 py-0.5 text-xs";

/** pixel_pet.exe: little pets to look after. Their needs drift in real time, even while the app is closed. */
export default function PixelPet() {
  const { pets, active, update, add, remove, select } = usePets();
  const now = useNow(30_000);
  const [wallet, setWallet] = useLocalStorage<Wallet>(WALLET_KEY, EMPTY_WALLET);
  const [roamOn, setRoamOn] = useLocalStorage<boolean>(ROAM_KEY, true);
  const [tab, setTab] = useState<"care" | "shop">("care");
  const [adopting, setAdopting] = useState(false);
  // what the last action said (+ its floating bubble), shown for a moment
  const [note, setNote] = useState<{ say: string; bubble?: BubbleKind; id: number } | null>(null);
  const coins = cleanWallet(wallet).coins;

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 2500);
    return () => clearTimeout(t);
  }, [note]);

  // first pet is free; more cost coins
  if (!active || adopting) {
    const first = pets.list.length === 0;
    return (
      <div className="p-3 text-ink">
        <Adopt
          price={first ? undefined : PET_PRICE}
          coins={coins}
          onCancel={first ? undefined : () => setAdopting(false)}
          onAdopt={(species, name, coat) => {
            if (!first) setWallet((w) => ({ ...cleanWallet(w), coins: cleanWallet(w).coins - PET_PRICE }));
            add(adopt(species, name, Date.now(), coat));
            setAdopting(false);
          }}
        />
      </div>
    );
  }

  const pet = catchUp(active, now.getTime());
  const act = (fn: (p: Pet) => Result) => {
    const t = Date.now();
    const res = fn(catchUp(active, t));
    update(active.id!, () => ({ ...res.pet, at: t }));
    setNote({ say: res.say, bubble: res.bubble, id: t });
  };
  const age = daysOld(pet, now.getTime());

  return (
    <>
      <div className="flex min-h-0 flex-auto flex-col overflow-auto p-3 text-ink">
        {/* a centered column: maximized, it doesn't stretch across the whole screen */}
        <div className="mx-auto my-auto flex w-full max-w-lg flex-col gap-2">
        <div className="flex items-center gap-1">
          <div className="flex min-w-0 flex-1 gap-1" role="tablist" aria-label="Your pets">
            {pets.list.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={p.id === active.id}
                className={`${TAB} max-w-24 min-w-0 flex-1 truncate ${p.id === active.id ? "bg-highlight" : "bg-surface"}`}
                onClick={() => select(p.id!)}
              >
                {p.name}
              </button>
            ))}
            {pets.list.length < MAX_PETS && (
              <button type="button" className={`${TAB} shrink-0 bg-surface`} aria-label="Adopt another pet" title={`adopt another pet (● ${PET_PRICE})`} onClick={() => setAdopting(true)}>
                +
              </button>
            )}
          </div>
          <span className="shrink-0 text-xs tabular-nums" aria-label="Coins">
            ● {coins}
          </span>
        </div>

        <p className="truncate text-xs">
          {stageOf(pet).stage} {pet.species} · {age === 0 ? "new today" : `${age} day${age === 1 ? "" : "s"} old`}
        </p>

        <div className="flex gap-1" role="tablist" aria-label="Pet">
          {(["care", "shop"] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} className={`${TAB} flex-1 ${tab === t ? "bg-highlight" : "bg-surface"}`} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>

        {tab === "shop" ? (
          <Shop pet={pet} onWear={(wear) => update(active.id!, (p) => ({ ...p, wear }))} />
        ) : (
          <CarePanel
            key={active.id}
            pet={pet}
            effect={note ?? undefined}
            onAct={act}
            onGoodbye={() => remove(active.id!)}
          />
        )}

        <label className="flex cursor-pointer items-center gap-1.5 text-[0.625rem]">
          <input type="checkbox" className="accent-[var(--color-primary)]" checked={roamOn} onChange={(e) => setRoamOn(e.target.checked)} />
          pets live on the desktop (click toys to play)
        </label>
        </div>
      </div>
      <WindowFooter>
        <span className="truncate" role="status">
          {note?.say || MOOD_TEXT[moodOf(pet)](pet.name)}
        </span>
      </WindowFooter>
    </>
  );
}
