import { useEffect, useRef, useState } from "react";
import { useWindowManager } from "@/desktop/WindowManager";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useNow } from "@/hooks/useNow";
import { useGameLoop } from "../useGameLoop";
import FloorItem from "./FloorItem";
import { cleanPlaces, ITEMS, PLACES_KEY, type ItemId, type Places } from "./items";
import { PET_ART } from "./petArt";
import { catchUp, cuddle, feed, moodOf, play, rest, stageOf, type Pet } from "./petLogic";
import { usePets } from "./pets";
import PetSprite, { PixelArt } from "./PetSprite";
import { clickToy, startWorld, stepWorld, type Action, type Floor, type Goal, type World } from "./roam";
import { BUBBLES, type Pose } from "./sprites";
import { cleanWallet, earn, FOCUS_DONE_EVENT, REWARDS, today, WALLET_KEY } from "./wallet";

export const ROAM_KEY = "studylofi.pet.roam";
/** screen px per sprite pixel (pets) */
const CELL = 4;
const TICK = 100;
const widthOf = (id: ItemId) => ITEMS[id].sprite.rows[0]!.length * ITEMS[id].cell;
const TOY_HINT: Partial<Record<ItemId, string>> = {
  bowl: "fill the food bowl",
  ball: "kick the ball",
  cushion: "call a pet to the cushion",
  plant: "water the plant",
  lamp: "turn the lamp on or off",
};

/** What the pet is doing on the floor, as a sprite pose. */
function poseOf(pet: Pet, action: Action, cheering: boolean): Pose {
  if (pet.asleep || action === "nap" || action === "home") return "sleep";
  if (cheering) return "happy";
  if (action === "walk" || action === "chase") return "walk";
  if (action === "sit") return "sit";
  if (action === "eat") return "eat";
  return "idle";
}

/** Your pets walking along the top of the taskbar, with the things you bought them. */
export default function DesktopPet() {
  const { pets } = usePets();
  const [roamOn] = useLocalStorage<boolean>(ROAM_KEY, true);
  if (!roamOn || pets.list.length === 0) return null;
  return <Floor />;
}

function Floor() {
  const { dispatch } = useWindowManager();
  const { pets, update } = usePets();
  const [walletRaw] = useLocalStorage<unknown>(WALLET_KEY, null);
  const owned = new Set(cleanWallet(walletRaw).owned);
  const now = useNow(30_000);
  const layer = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [world, setWorld] = useState<World | null>(null);
  const [hearts, setHearts] = useState<{ id: string; t: number } | null>(null);
  const [wiggle, setWiggle] = useState(0);
  const [lampOn, setLampOn] = useState(false);
  const [placesRaw, setPlaces] = useLocalStorage<Places>(PLACES_KEY, {});
  const places = cleanPlaces(placesRaw);
  // a finished focus session: every awake pet hops with a heart
  const [cheer, setCheer] = useState<number | null>(null);
  useEffect(() => {
    const onDone = () => setCheer(Date.now());
    window.addEventListener(FOCUS_DONE_EVENT, onDone);
    return () => window.removeEventListener(FOCUS_DONE_EVENT, onDone);
  }, []);
  useEffect(() => {
    if (cheer === null) return;
    const t = setTimeout(() => setCheer(null), 2000);
    return () => clearTimeout(t);
  }, [cheer]);

  const live = pets.list.map((p) => catchUp(p, now.getTime()));
  const petW = (p: Pet) => Math.round(PET_ART[p.species].poses.idle[0]!.length * CELL * stageOf(p).scale);
  const at = (id: ItemId) =>
    owned.has(id) ? { x: Math.round((places[id] ?? ITEMS[id].spot) * width), w: widthOf(id) } : undefined;
  const floor: Floor = {
    width,
    pets: live.map((p) => ({ id: p.id!, asleep: p.asleep, full: p.stats.full, w: petW(p), fedAt: p.fedAt })),
    house: at("house"),
    cushion: at("cushion"),
    bowl: at("bowl"),
    ball: owned.has("ball"),
  };

  // the floor is as wide as the desktop
  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // coins for showing up each day
  const day = today(now.getTime());
  useEffect(() => earn(REWARDS.daily, `daily:${day}`), [day]);

  useGameLoop(width > 0, TICK, (t) => {
    const { world: next, events } = stepWorld(world ?? startWorld(width), floor, TICK);
    setWorld(next);
    for (const e of events) {
      const action = e.kind === "ate" ? feed : e.kind === "played" ? play : rest;
      update(e.id, (p) => ({ ...action(catchUp(p, t)).pet, at: t }));
    }
  });

  useEffect(() => {
    if (!hearts) return;
    const t = setTimeout(() => setHearts(null), 1400);
    return () => clearTimeout(t);
  }, [hearts]);

  const toy = (id: ItemId) => {
    if (!world) return;
    if (id === "plant") return setWiggle((n) => n + 1);
    if (id === "lamp") return setLampOn((on) => !on);
    if (id === "bowl" || id === "ball" || id === "cushion") setWorld(clickToy(world, floor, id as Goal));
  };

  const item = (id: ItemId, x: number | undefined, front = false) => {
    if (x === undefined) return null;
    const sprite =
      id === "bowl" && !world?.bowlFull
        ? { ...ITEMS.bowl.sprite, rows: ITEMS.bowl.sprite.rows.map((r, i) => (i === 0 ? r.replace(/f/g, ".") : r)) }
        : ITEMS[id].sprite;
    const hint = TOY_HINT[id];
    const label =
      id === "lamp"
        ? lampOn
          ? "turn the lamp off"
          : "turn the lamp on"
        : (hint ?? `${ITEMS[id].label}: drag to move`);
    return (
      <FloorItem
        key={id}
        id={id}
        x={x}
        w={widthOf(id)}
        floorWidth={width}
        label={label}
        title={`${hint ?? ITEMS[id].label} · drag to move`}
        pressed={id === "lamp" ? lampOn : undefined}
        front={front}
        onActivate={hint ? () => toy(id) : undefined}
        onPlace={(spot) => setPlaces((p) => ({ ...cleanPlaces(p), [id]: spot }))}
      >
        {id === "lamp" && lampOn && (
          <span aria-hidden="true" className="pet-lamp-glow absolute -top-1/2 left-1/2 size-[200%] -translate-x-1/2" />
        )}
        <div key={id === "plant" ? wiggle : undefined} className={id === "plant" && wiggle ? "pet-wiggle" : ""}>
          <PixelArt sprite={sprite} className="block w-full" />
        </div>
      </FloorItem>
    );
  };

  return (
    <div
      ref={layer}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-[900] h-44"
      aria-label="Desktop pets"
      role="group"
    >
      {width > 0 && world && (
        <>
          {item("rug", at("rug")?.x)}
          {item("lamp", at("lamp")?.x)}
          {item("plant", at("plant")?.x)}
          {item("cushion", at("cushion")?.x)}
          {item("bowl", at("bowl")?.x)}
          {owned.has("ball") && item("ball", world.ball.x)}
          {/* the house is drawn in front, so a pet at home is inside it */}
          {item("house", at("house")?.x, true)}
          {live.some((p) => world.pets[p.id!]?.action === "home") && at("house") && (
            <span
              className="absolute z-10 text-xs text-ink"
              style={{ left: at("house")!.x + widthOf("house") * 0.75, bottom: widthOf("house") * 0.9 }}
            >
              z Z
            </span>
          )}
          {live.map((pet) => {
            const r = world.pets[pet.id!];
            if (!r || r.action === "home") return null;
            const mood = moodOf(pet);
            const cheering = cheer !== null && !pet.asleep;
            const loved = hearts?.id === pet.id || cheering;
            const bubble = loved ? "heart" : mood === "hungry" ? "apple" : mood === "sad" ? "cloud" : null;
            const w = petW(pet);
            return (
              <button
                key={pet.id}
                type="button"
                className="pointer-events-auto absolute cursor-pointer"
                style={{ left: r.x, width: w, bottom: r.action === "sit" ? 2 * ITEMS.cushion.cell : 0 }}
                aria-label={`${pet.name}: ${pet.asleep ? "sleeping" : mood}. Click to pet, double-click to open`}
                title={pet.name}
                onClick={() => {
                  const t = Date.now();
                  update(pet.id!, (p) => ({ ...cuddle(catchUp(p, t)).pet, at: t }));
                  setHearts({ id: pet.id!, t });
                }}
                onDoubleClick={() => dispatch({ type: "open", id: "pet" })}
              >
                {bubble && (
                  <div
                    key={loved ? (hearts?.t ?? cheer) : bubble}
                    className={`absolute -top-5 left-1/2 w-5 ${loved ? "pet-rise" : ""}`}
                  >
                    <PixelArt sprite={BUBBLES[bubble]} className="block w-full" />
                  </div>
                )}
                {pet.asleep && <span className="absolute -top-4 right-0 text-xs text-ink">z</span>}
                <div
                  key={cheering ? cheer : undefined}
                  className={cheering ? "pet-hop" : ""}
                  data-cheering={cheering || undefined}
                >
                  <div style={{ transform: r.dir < 0 ? "scaleX(-1)" : undefined }}>
                    <PetSprite pet={pet} pose={poseOf(pet, r.action, cheering)} />
                  </div>
                </div>
              </button>
            );
          })}
        </>
      )}
    </div>
  );
}
