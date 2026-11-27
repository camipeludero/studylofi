import { useState, type FormEvent } from "react";
import { useRadio } from "../Radio/RadioContext";

const FIELD = "field min-w-0 flex-1 border-2 border-primary bg-surface px-2 py-1 text-xs text-ink placeholder:text-primary";
const BTN = "bevel-btn shrink-0 border-2 border-primary bg-surface px-2 py-1 text-xs text-ink disabled:opacity-40";

/** Paste your own Spotify link; it becomes the "spotify" mood (Spotify's embed). */
export default function SpotifyLink() {
  const { spotify, setSpotifyLink, clearSpotifyLink } = useRadio();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const message = setSpotifyLink(draft);
    setError(message);
    if (!message) setDraft("");
  };

  return (
    <div className="flex flex-col gap-2 text-xs">
      <p className="tracking-wider text-primary uppercase">your spotify</p>
      {spotify && (
        <div className="flex items-center justify-between gap-2">
          <span aria-label="Saved Spotify link">
            {spotify.type} · {spotify.id.slice(0, 8)}…
          </span>
          <button type="button" className={BTN} onClick={clearSpotifyLink}>
            remove
          </button>
        </div>
      )}
      <form className="flex gap-2" onSubmit={submit}>
        <input
          aria-label="Spotify link"
          placeholder="open.spotify.com/playlist/…"
          className={FIELD}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setError(null);
          }}
        />
        <button type="submit" className={BTN} aria-label="Save Spotify link" disabled={!draft.trim()}>
          {spotify ? "replace" : "add"}
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      <p className="text-[0.625rem] opacity-70">
        Full songs play when you're logged into spotify.com in this browser (desktop). Otherwise Spotify plays 30-second previews.
      </p>
    </div>
  );
}
