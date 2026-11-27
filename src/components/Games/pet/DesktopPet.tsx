import { useEffect, useRef, useState } from "react";
import { useWindowManager } from "@/desktop/WindowManager";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useNow } from "@/hooks/useNow";
import { useGameLoop } from "../useGameLoop";
import { ITEMS, type ItemId } from "./items";
import { catchUp, cuddle, isPet, moodOf, PET_KEY, stageOf, type Pet } from "./petLogic";
import PetSprite, { PixelArt } from "./PetSprite";
import { startRoam, stepRoam, type Floor, type Roam } from "./roam";
import { BUBBLES, PET_SPRITES } from "./sprites";
import { cleanWallet, earn, REWARDS, today, WALLET_KEY } from "./wallet";

export const ROAM_KEY = "studylofi.pet.roam";
/** screen px per sprite pixel */
const CELL = 4;
const TICK = 100;
const widthOf = (id: ItemId) => ITEMS[id].sprite.rows[0]!.length * ITEMS[id].cell;

/** The pet walking along the top of the taskbar, with the things you bought it. */
export default function DesktopPet() {
  const [stored, setStored] = useLocalStorage<Pet | null>(PET_KEY, null);
  const [roamOn] = useLocalStorage<boolean>(ROAM_KEY, true);
  if (!roamOn || !isPet(stored)) return null;
  return <Roamer stored={stored} setStored={setStored} />;
}

function Roamer({ stored, setStored }: { stored: Pet; setStored: (p: Pet) => void }) {
  const { dispatch } = useWindowManager();
  const [walletRaw] = useLocalStorage<unknown>(WALLET_KEY, null);
  const owned = new Set(cleanWallet(walletRaw).owned);
  const now = useNow(30_000);
  const layer = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [roam, setRoam] = useState<Roam | null>(null);
  const [hearts, setHearts] = useState(0);

  const pet = catchUp(stored, now.getTime());
  const { scale } = stageOf(pet);
  const petW = Math.round(20 * CELL * scale);
  const spot = (id: ItemId) => (owned.has(id) ? Math.round(ITEMS[id].spot * width) : undefined);
  const center = (id: ItemId) => {
    const x = spot(id);
    return x === undefined ? undefined : x + (widthOf(id) - petW) / 2;
  };
  const floor: Floor = {
    width,
    petW,
    asleep: pet.asleep,
    house: center("house"),
    cushion: center("cushion"),
    bowl: center("bowl"),
    ball: owned.has("ball"),
    fedAt: pet.fedAt,
  };

  // the floor is as wide as the desktop
  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // a coin for showing up each day
  const day = today(now.getTime());
  useEffect(() => earn(REWARDS.daily, `daily:${day}`), [day]);

  useGameLoop(width > 0, TICK, () =>
    setRoam((r) => stepRoam(r ?? { ...startRoam(width), ate: stored.fedAt }, floor, TICK)),
  );

  useEffect(() => {
    if (!hearts) return;
    const t = setTimeout(() => setHearts(0), 1400);
    return () => clearTimeout(t);
  }, [hearts]);

  const r = roam;
  const mood = moodOf(pet);
  const sitting = r?.action === "sit";
  const home = r?.action === "home";
  const bubble = hearts ? "heart" : mood === "hungry" ? "apple" : mood === "sad" ? "cloud" : null;

  const item = (id: ItemId, x: number | undefined, front = false) =>
    x === undefined ? null : (
      <div key={id} data-item={id} className={`absolute bottom-0 ${front ? "z-10" : ""}`} style={{ left: x, width: widthOf(id) }}>
        <PixelArt sprite={ITEMS[id].sprite} className="block w-full" />
      </div>
    );

  return (
    <div ref={layer} className="pointer-events-none absolute inset-x-0 bottom-0 z-[900] h-32" aria-label="Desktop pet" role="group">
      {width > 0 && r && (
        <>
          {item("plant", spot("plant"))}
          {item("cushion", spot("cushion"))}
          {item("bowl", spot("bowl"))}
          {owned.has("ball") && item("ball", r.ballX)}
          {/* the house is drawn in front, so a pet at home is inside it */}
          {item("house", spot("house"), true)}
          {home && (
            <span className="absolute z-10 text-xs text-ink" style={{ left: (spot("house") ?? 0) + widthOf("house") * 0.75, bottom: widthOf("house") * 0.9 }}>
              z Z
            </span>
          )}
          {!home && (
            <button
              type="button"
              className="pointer-events-auto absolute cursor-pointer"
              style={{ left: r.x, width: petW, bottom: sitting ? 2 * ITEMS.cushion.cell : 0 }}
              aria-label={`${pet.name}: ${pet.asleep ? "sleeping" : mood}. Click to pet, double-click to open`}
              title={pet.name}
              onClick={() => {
                const t = Date.now();
                setStored({ ...cuddle(catchUp(stored, t)).pet, at: t });
                setHearts(t);
              }}
              onDoubleClick={() => dispatch({ type: "open", id: "pet" })}
            >
              {bubble && (
                <div key={hearts || bubble} className={`absolute -top-5 left-1/2 w-5 ${hearts ? "pet-rise" : ""}`}>
                  <PixelArt sprite={BUBBLES[bubble]} className="block w-full" />
                </div>
              )}
              {pet.asleep && <span className="absolute -top-4 right-0 text-xs text-ink">z</span>}
              <div style={{ transform: r.dir < 0 ? "scaleX(-1)" : undefined }}>
                <PetSprite sprite={PET_SPRITES[pet.species]} asleep={pet.asleep} walking={r.action === "walk" || r.action === "chase" || r.action === "eat"} />
              </div>
            </button>
          )}
        </>
      )}
    </div>
  );
}
