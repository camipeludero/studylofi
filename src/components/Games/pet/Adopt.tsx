import { useState } from "react";
import { PixelArt } from "./PetSprite";
import { DEFAULT_NAMES, PET_SPRITES, SPECIES, still, type Species } from "./sprites";

type Props = {
  onAdopt: (species: Species, name: string) => void;
  /** adopting another pet costs coins; the first one is free */
  price?: number;
  coins?: number;
  onCancel?: () => void;
};

/** Pick a pet and give it a name. */
export default function Adopt({ onAdopt, price, coins = 0, onCancel }: Props) {
  const [species, setSpecies] = useState<Species>("frog");
  const [name, setName] = useState("");
  const short = price !== undefined && coins < price;

  return (
    <form
      className="flex flex-col gap-3 text-xs"
      onSubmit={(e) => {
        e.preventDefault();
        if (!short) onAdopt(species, name || DEFAULT_NAMES[species]);
      }}
    >
      <p className="text-center text-sm">{price === undefined ? "choose your pixel pet" : "adopt another pet"}</p>
      <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="Pet">
        {SPECIES.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={s === species}
            aria-label={s}
            className={`bevel-btn flex min-w-0 flex-col items-center justify-end gap-1 border-2 border-primary p-1 text-[0.625rem] ${s === species ? "bg-highlight" : "bg-surface"}`}
            onClick={() => setSpecies(s)}
          >
            <PixelArt sprite={still(PET_SPRITES[s])} className="w-full" />
            <span className="w-full truncate text-center">{s}</span>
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
      <div className="flex items-center justify-center gap-2">
        {onCancel && (
          <button type="button" className="bevel-btn border-2 border-primary bg-surface px-3 py-1" onClick={onCancel}>
            back
          </button>
        )}
        <button type="submit" disabled={short} className="bevel-btn border-2 border-primary bg-highlight px-4 py-1 disabled:opacity-50">
          {price === undefined ? "adopt" : `adopt for ● ${price}`}
        </button>
      </div>
      {short && <p className="text-center opacity-70">you need {price! - coins} more coins</p>}
    </form>
  );
}
