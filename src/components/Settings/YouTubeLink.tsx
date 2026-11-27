import { useState, type FormEvent } from "react";
import { useVideo } from "../Player/VideoContext";
import { watchUrl } from "../Player/youtubeUrl";

const FIELD = "field min-w-0 flex-1 border-2 border-primary bg-surface px-2 py-1 text-xs text-ink placeholder:text-primary";
const BTN = "bevel-btn shrink-0 border-2 border-primary bg-surface px-2 py-1 text-xs text-ink disabled:opacity-40";

/** Paste any YouTube link to play it in the video player (same look as the Spotify link). */
export default function YouTubeLink() {
  const { track, playUrl } = useVideo();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const message = playUrl(draft);
    setError(message);
    if (!message) setDraft("");
  };

  return (
    <div className="flex flex-col gap-2 text-xs">
      <p className="tracking-wider text-primary uppercase">your youtube video</p>
      <p className="truncate" aria-label="Current video link">
        now: {watchUrl(track.videoId).replace("https://www.", "")}
      </p>
      <form className="flex gap-2" onSubmit={submit}>
        <input
          aria-label="YouTube link"
          placeholder="youtube.com/watch?v=…"
          className={FIELD}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setError(null);
          }}
        />
        <button type="submit" className={BTN} aria-label="Play YouTube link" disabled={!draft.trim()}>
          play
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
