import { useState, type FormEvent } from "react";
import globeIcon from "@/assets/icons/globe.svg";
import MaskIcon from "../Basic/MaskIcon";
import { useVideo } from "./VideoContext";
import { watchUrl } from "./youtubeUrl";

/** Shows the current video's link; paste any YouTube link and press Enter to play it. */
export default function UrlBar({ className = "" }: { className?: string }) {
  const { track, playUrl } = useVideo();
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (draft === null) return;
    const message = playUrl(draft);
    setError(message);
    if (!message) setDraft(null);
  };

  return (
    <form onSubmit={submit} className={className}>
      <label className="field flex items-center gap-2 border-2 border-primary bg-surface px-2 py-1 text-xs text-primary">
        <MaskIcon src={globeIcon} className="size-4" />
        <input
          aria-label="YouTube link"
          className="min-w-0 flex-1 bg-transparent outline-none"
          value={draft ?? watchUrl(track.videoId)}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            setDraft(e.target.value);
            setError(null);
          }}
          onBlur={() => {
            if (!error) setDraft(null);
          }}
        />
      </label>
      {error && (
        <p role="alert" className="mt-1 text-xs text-ink">
          {error}
        </p>
      )}
    </form>
  );
}
