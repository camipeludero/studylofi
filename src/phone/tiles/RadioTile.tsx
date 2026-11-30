import { useRadio } from "@/components/Radio/RadioContext";
import Tile from "./Tile";

/** Play / pause the radio from home; the label opens radio.exe. */
export default function RadioTile({ onOpen }: { onOpen: () => void }) {
  const { station, status, togglePlay } = useRadio();
  const on = status === "playing" || status === "loading";
  return (
    <Tile label="radio" onOpen={onOpen} className="h-20 w-20 shrink-0">
      <button
        type="button"
        aria-label={`${on ? "Pause" : "Play"} ${station.name}`}
        onClick={togglePlay}
        className="mx-auto mt-2 flex size-10 items-center justify-center text-2xl leading-none"
      >
        {on ? "❚❚" : "▶"}
      </button>
      <span className="truncate px-1 text-center text-[0.55rem]">{station.name}</span>
    </Tile>
  );
}
