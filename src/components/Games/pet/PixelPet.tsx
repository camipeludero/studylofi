import { useEffect, useState } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useNow } from "@/hooks/useNow";
import { WindowFooter } from "../../Basic/Window";
import Adopt from "./Adopt";
import { ROAM_KEY } from "./DesktopPet";
import Shop from "./Shop";
import { cleanWallet, EMPTY_WALLET, WALLET_KEY, type Wallet } from "./wallet";
import { adopt, catchUp, cuddle, daysOld, feed, isPet, moodOf, PET_KEY, play, stageOf, toggleSleep, type Mood, type Pet, type Result } from "./petLogic";
import PetSprite, { PixelArt } from "./PetSprite";
import { BUBBLES, PET_SPRITES, type BubbleKind } from "./sprites";

const BTN = "bevel-btn flex-1 border-2 border-primary bg-surface px-2 py-1 text-xs text-ink disabled:opacity-40";
const MOOD_BUBBLE: Partial<Record<Mood, BubbleKind>> = { hungry: "apple", sleepy: "moon", sad: "cloud", happy: "heart" };
const MOOD_TEXT: Record<Mood, (name: string) => string> = {
  sleeping: (n) => `${n} is sleeping… zzz`,
  hungry: (n) => `${n} is hungry`,
  sleepy: (n) => `${n} is getting sleepy`,
  sad: (n) => `${n} wants some attention`,
  happy: (n) => `${n} is happy ♥`,
  ok: (n) => `${n} is doing fine`,
};

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-12 shrink-0">{label}</span>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
        className="sunken h-2.5 flex-1 overflow-hidden border-2 border-primary bg-surface"
      >
        <div className={`h-full ${value < 30 ? "bg-ink" : "bg-primary"}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

/** pixel_pet.exe: a little pet to look after. Its needs drift in real time, even while the app is closed. */
export default function PixelPet() {
  const [stored, setStored] = useLocalStorage<Pet | null>(PET_KEY, null);
  const now = useNow(30_000);
  // what the last action said (+ its floating bubble), shown for a moment
  const [note, setNote] = useState<{ say: string; bubble?: BubbleKind; id: number } | null>(null);
  const [confirmNew, setConfirmNew] = useState(false);
  const [tab, setTab] = useState<"care" | "shop">("care");
  const [wallet] = useLocalStorage<Wallet>(WALLET_KEY, EMPTY_WALLET);
  const [roamOn, setRoamOn] = useLocalStorage<boolean>(ROAM_KEY, true);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 2500);
    return () => clearTimeout(t);
  }, [note]);

  if (!isPet(stored)) {
    return (
      <div className="p-3 text-ink">
        <Adopt onAdopt={(species, name) => setStored(adopt(species, name, Date.now()))} />
      </div>
    );
  }

  const pet = catchUp(stored, now.getTime());
  const mood = moodOf(pet);
  const act = (fn: (p: Pet) => Result) => {
    const t = Date.now();
    const res = fn(catchUp(stored, t));
    setStored({ ...res.pet, at: t });
    setNote({ say: res.say, bubble: res.bubble, id: t });
  };
  const effect = note?.bubble;
  const bubble = effect ?? MOOD_BUBBLE[mood];
  const age = daysOld(pet, now.getTime());
  const stage = stageOf(pet);
  const TAB = "bevel-btn flex-1 border-2 border-primary px-2 py-0.5 text-xs";

  return (
    <>
      <div className="flex min-h-0 flex-auto flex-col gap-2 overflow-auto p-3 text-ink">
        <div className="flex items-baseline justify-between gap-2 text-xs">
          <span className="truncate">
            <span className="font-bold">{pet.name}</span> · {stage.stage} {pet.species} · {age === 0 ? "new today" : `${age} day${age === 1 ? "" : "s"} old`}
          </span>
          <span className="shrink-0 tabular-nums" aria-label="Coins">
            ● {cleanWallet(wallet).coins}
          </span>
        </div>

        <div className="flex gap-1" role="tablist" aria-label="Pet">
          {(["care", "shop"] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} className={`${TAB} ${tab === t ? "bg-highlight" : "bg-surface"}`} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>

        {tab === "shop" ? (
          <Shop />
        ) : (
          <>
            <div className={`sunken relative mx-auto aspect-[5/4] w-full max-w-64 border-2 border-primary ${pet.asleep ? "bg-ink/80" : "bg-surface"}`}>
              {bubble && (
                <div key={effect ? note!.id : mood} data-bubble={bubble} className={`absolute top-[6%] right-[14%] w-[16%] ${effect ? "pet-rise" : ""}`}>
                  <PixelArt sprite={BUBBLES[bubble]} className="w-full" />
                </div>
              )}
              {pet.asleep && <span className="absolute top-[8%] left-[14%] text-sm text-surface">z z Z</span>}
              <div className="absolute bottom-[8%]" style={{ left: `${50 - 32 * stage.scale}%`, width: `${64 * stage.scale}%` }} aria-label={`${pet.species}, ${mood}`} role="img">
                <PetSprite sprite={PET_SPRITES[pet.species]} asleep={pet.asleep} />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <Meter label="food" value={pet.stats.full} />
              <Meter label="fun" value={pet.stats.happy} />
              <Meter label="energy" value={pet.stats.energy} />
            </div>

            <div className="flex gap-1">
              <button type="button" className={BTN} disabled={pet.asleep} onClick={() => act(feed)}>
                feed
              </button>
              <button type="button" className={BTN} disabled={pet.asleep} onClick={() => act(play)}>
                play
              </button>
              <button type="button" className={BTN} onClick={() => act(cuddle)}>
                pet
              </button>
              <button type="button" className={BTN} onClick={() => act(toggleSleep)}>
                {pet.asleep ? "wake" : "sleep"}
              </button>
            </div>

            <p className="text-[0.625rem] opacity-70">
              {stage.next === null ? `${pet.name} is all grown up` : `${stage.next} more care to grow up (feeding, playing, cuddles)`}
            </p>
            <div className="flex items-center justify-between gap-2 text-[0.625rem]">
              <label className="flex cursor-pointer items-center gap-1.5">
                <input type="checkbox" className="accent-[var(--color-primary)]" checked={roamOn} onChange={(e) => setRoamOn(e.target.checked)} />
                lives on the desktop
              </label>
              <button
                type="button"
                className="text-primary underline-offset-2 hover:underline"
                onClick={() => (confirmNew ? setStored(null) : setConfirmNew(true))}
                onBlur={() => setConfirmNew(false)}
              >
                {confirmNew ? `sure? say goodbye to ${pet.name}` : "adopt a different pet"}
              </button>
            </div>
          </>
        )}
      </div>
      <WindowFooter>
        <span className="truncate" role="status">
          {note?.say ?? MOOD_TEXT[mood](pet.name)}
        </span>
      </WindowFooter>
    </>
  );
}
