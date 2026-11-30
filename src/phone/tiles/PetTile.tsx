import PetSprite from "@/components/Games/pet/PetSprite";
import { catchUp, moodOf } from "@/components/Games/pet/petLogic";
import { usePets } from "@/components/Games/pet/pets";
import { useNow } from "@/hooks/useNow";
import Tile from "./Tile";

const STATS = [
  ["full", "food"],
  ["happy", "fun"],
  ["energy", "energy"],
] as const;

/** The active pet with its food / fun / energy bars. */
export default function PetTile({ onOpen }: { onOpen: () => void }) {
  const now = useNow(60_000).getTime();
  const { active } = usePets();
  if (!active) {
    return (
      <Tile label="pet" onOpen={onOpen} className="flex h-28 items-center justify-center p-2.5">
        <span className="m-auto text-xs">adopt a pet ♥</span>
      </Tile>
    );
  }
  const pet = catchUp(active, now);
  const mood = moodOf(pet);
  return (
    <Tile label="pet" onOpen={onOpen} className="h-28 p-2">
      <div className="flex items-center gap-2">
        <div className="w-10 shrink-0" role="img" aria-label={`${pet.name}, ${mood}`}>
          <PetSprite pet={pet} pose={pet.asleep ? "sleep" : "idle"} />
        </div>
        <div className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-xs font-bold">{pet.name}</span>
          <span className="text-[0.6rem] opacity-80">{mood}</span>
        </div>
      </div>
      <div className="mt-auto flex flex-col gap-0.5">
        {STATS.map(([key, label]) => (
          <div key={key} className="flex items-center gap-1 text-[0.55rem]">
            <span className="w-9">{label}</span>
            <div
              role="progressbar"
              aria-label={`${pet.name} ${label}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(pet.stats[key])}
              className="h-2 flex-1 border border-border"
            >
              <div className="h-full bg-bar" style={{ width: `${pet.stats[key]}%` }} />
            </div>
          </div>
        ))}
      </div>
    </Tile>
  );
}
