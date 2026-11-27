import { useState } from "react";
import { cuddle, feed, moodOf, play, stageOf, toggleSleep, type Mood, type Pet, type Result } from "./petLogic";
import PetSprite, { PixelArt } from "./PetSprite";
import { BUBBLES, type BubbleKind, type Pose } from "./sprites";

const BTN = "bevel-btn flex-1 border-2 border-primary bg-surface px-2 py-1 text-xs text-ink disabled:opacity-40";
const MOOD_BUBBLE: Partial<Record<Mood, BubbleKind>> = { hungry: "apple", sleepy: "moon", sad: "cloud", happy: "heart" };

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

/** sleeping, eating right after a meal, happy right after play or cuddles */
function poseFor(pet: Pet, bubble: BubbleKind | undefined): Pose {
  if (pet.asleep) return "sleep";
  if (bubble === "apple") return "eat";
  if (bubble === "heart" || bubble === "ball") return "happy";
  return "idle";
}

type Props = {
  pet: Pet;
  /** the action's floating bubble (shown for a moment by the parent) */
  effect?: { bubble?: BubbleKind; id: number };
  onAct: (fn: (p: Pet) => Result) => void;
  onGoodbye: () => void;
};

/** One pet: its little room, needs, care buttons. */
export default function CarePanel({ pet, effect, onAct, onGoodbye }: Props) {
  const [confirm, setConfirm] = useState(false);
  const mood = moodOf(pet);
  const stage = stageOf(pet);
  const bubble = effect?.bubble ?? MOOD_BUBBLE[mood];

  return (
    <>
      <div className={`sunken relative mx-auto aspect-[5/4] w-full max-w-[max(16rem,45cqmin)] border-2 border-primary ${pet.asleep ? "bg-ink/80" : "bg-surface"}`}>
        {bubble && (
          <div key={effect?.bubble ? effect.id : mood} data-bubble={bubble} className={`absolute top-[6%] right-[14%] w-[16%] ${effect?.bubble ? "pet-rise" : ""}`}>
            <PixelArt sprite={BUBBLES[bubble]} className="w-full" />
          </div>
        )}
        {pet.asleep && <span className="absolute top-[8%] left-[14%] text-sm text-surface">z z Z</span>}
        <div className="absolute bottom-[8%]" style={{ left: `${50 - 41 * stage.scale}%`, width: `${82 * stage.scale}%` }} aria-label={`${pet.species}, ${mood}`} role="img">
          <PetSprite pet={pet} pose={poseFor(pet, effect?.bubble)} />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <Meter label="food" value={pet.stats.full} />
        <Meter label="fun" value={pet.stats.happy} />
        <Meter label="energy" value={pet.stats.energy} />
      </div>

      <div className="flex gap-1">
        <button type="button" className={BTN} disabled={pet.asleep} onClick={() => onAct(feed)}>
          feed
        </button>
        <button type="button" className={BTN} disabled={pet.asleep} onClick={() => onAct(play)}>
          play
        </button>
        <button type="button" className={BTN} onClick={() => onAct(cuddle)}>
          pet
        </button>
        <button type="button" className={BTN} onClick={() => onAct(toggleSleep)}>
          {pet.asleep ? "wake" : "sleep"}
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 text-[0.625rem]">
        <p className="opacity-70">{stage.next === null ? `${pet.name} is all grown up` : `${stage.next} more care to grow up`}</p>
        <button
          type="button"
          className="shrink-0 text-primary underline-offset-2 hover:underline"
          onClick={() => (confirm ? onGoodbye() : setConfirm(true))}
          onBlur={() => setConfirm(false)}
        >
          {confirm ? `sure? say goodbye to ${pet.name}` : "say goodbye"}
        </button>
      </div>
    </>
  );
}
