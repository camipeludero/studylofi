import { useState } from "react";
import { PixelArt } from "./PetSprite";
import { DEFAULT_NAMES, PET_SPRITES, SPECIES, type Species } from "./sprites";

/** Pick a pet and give it a name. */
export default function Adopt({ onAdopt }: { onAdopt: (species: Species, name: string) => void }) {
  const [species, setSpecies] = useState<Species>("frog");
  const [name, setName] = useState("");

  return (
    <form
      className="flex flex-col gap-3 text-xs"
      onSubmit={(e) => {
        e.preventDefault();
        onAdopt(species, name || DEFAULT_NAMES[species]);
      }}
    >
      <p className="text-center text-sm">choose your pixel pet</p>
      <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Pet">
        {SPECIES.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={s === species}
            aria-label={s}
            className={`bevel-btn flex flex-col items-center gap-1 border-2 border-primary p-1.5 ${s === species ? "bg-highlight" : "bg-surface"}`}
            onClick={() => setSpecies(s)}
          >
            <PixelArt sprite={PET_SPRITES[s]} className="w-full" />
            <span>{s}</span>
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2">
        name
        <input
          className="field min-w-0 flex-1 border-2 border-primary bg-surface px-2 py-1 text-ink placeholder:text-primary"
          aria-label="Pet name"
          maxLength={16}
          placeholder={DEFAULT_NAMES[species]}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <button type="submit" className="bevel-btn self-center border-2 border-primary bg-highlight px-4 py-1">
        adopt
      </button>
    </form>
  );
}
