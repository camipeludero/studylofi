import { useEffect, useRef, useState, type FormEvent } from "react";
import { currentPosition, searchPlace, type Place } from "./weatherApi";

const FIELD = "field min-w-0 flex-1 border-2 border-primary bg-surface px-2 py-1 text-xs text-ink placeholder:text-primary";
const BTN = "bevel-btn shrink-0 border-2 border-primary bg-surface px-2 py-1 text-xs text-ink disabled:opacity-40";

type PlaceFormProps = {
  onPlace: (place: Place) => void;
  /** request the browser location immediately (first run of the widget) */
  autoLocate?: boolean;
  prompt?: string;
};

/** City search + "use my location". */
export default function PlaceForm({ onPlace, autoLocate = false, prompt }: PlaceFormProps) {
  const [city, setCity] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(autoLocate);
  const started = useRef(false);

  const attempt = async (find: () => Promise<Place | null>) => {
    setBusy(true);
    setError(null);
    try {
      const place = await find();
      if (place) {
        onPlace(place);
        setCity("");
      } else setError("Couldn't find that city");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!autoLocate || started.current) return;
    started.current = true;
    void attempt(currentPosition);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  if (busy && autoLocate && !error) return <p className="text-sm text-ink">finding your location…</p>;

  return (
    <div className="flex flex-col gap-2 text-sm text-ink">
      {prompt && <p>{prompt}</p>}
      <form
        className="flex gap-2"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          void attempt(() => searchPlace(city));
        }}
      >
        <input aria-label="City" placeholder="City" className={FIELD} value={city} onChange={(e) => setCity(e.target.value)} />
        <button type="submit" className={BTN} disabled={!city.trim() || busy}>
          search
        </button>
      </form>
      <button type="button" className={BTN} disabled={busy} onClick={() => void attempt(currentPosition)}>
        use my location
      </button>
      {error && (
        <p role="alert" className="text-xs">
          {error}
        </p>
      )}
    </div>
  );
}
