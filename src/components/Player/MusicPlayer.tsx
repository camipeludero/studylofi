import CustomIcon from "../Basic/CustomIcon";
import { WindowFooter } from "../Basic/Window";
import { useRadio } from "../Radio/RadioContext";
import { spotifyEmbedUrl } from "../Radio/spotify";

const ICON_BTN = "bevel-btn flex shrink-0 items-center justify-center border-none bg-transparent text-primary";

/** radio.exe: internet radio (prev / play-pause / next, station, volume) or the user's Spotify embed. */
export default function MusicPlayer() {
  const r = useRadio();
  return (
    <>
      <div className="flex min-h-0 flex-auto flex-col justify-center gap-3 overflow-hidden px-5 pt-4 pb-3 [&>*]:shrink-0">
        {r.moodId === "spotify" && r.spotify ? <SpotifyEmbed /> : <RadioControls />}
      </div>
      <WindowFooter />
    </>
  );
}

/** Spotify's official embed: full songs only for listeners logged into spotify.com on desktop, 30 s previews otherwise. */
function SpotifyEmbed() {
  const { spotify } = useRadio();
  if (!spotify) return null;
  return (
    <iframe
      title="Spotify player"
      src={spotifyEmbedUrl(spotify)}
      className="h-[152px] w-full rounded-xl border-0"
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      loading="lazy"
    />
  );
}

function RadioControls() {
  const r = useRadio();
  const playing = r.status === "playing" || r.status === "loading";
  const caption = r.status === "error" ? r.error : r.status === "loading" ? "tuning in…" : null;

  return (
    <>
      <div className="flex items-center justify-center gap-[clamp(1rem,8cqmin,3rem)]">
        <button type="button" className={`${ICON_BTN} size-[clamp(2rem,10cqmin,4rem)]`} aria-label="Previous station" onClick={r.prev}>
          <CustomIcon name="prev" className="size-[80%]" />
        </button>
        <button
          type="button"
          className={`${ICON_BTN} size-[clamp(3rem,18cqmin,6rem)] rounded-full border-2! border-primary`}
          aria-label={playing ? "Pause" : "Play"}
          onClick={r.togglePlay}
        >
          <CustomIcon name={playing ? "pause" : "play"} className="size-[55%]" />
        </button>
        <button type="button" className={`${ICON_BTN} size-[clamp(2rem,10cqmin,4rem)]`} aria-label="Next station" onClick={r.next}>
          <CustomIcon name="next" className="size-[80%]" />
        </button>
      </div>
      <div className="text-center">
        <p aria-label="Now playing" className="truncate text-xs tracking-[0.15em] text-primary uppercase">
          {r.station.name}
        </p>
        {caption && (
          <p role={r.status === "error" ? "alert" : "status"} className="truncate text-[0.625rem] text-ink">
            {caption}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2 text-xs text-primary">
        <button type="button" className={`${ICON_BTN} size-7`} aria-label={r.muted ? "Unmute" : "Mute"} onClick={r.toggleMute}>
          <CustomIcon name={r.muted ? "muted" : "volume"} />
        </button>
        <input
          type="range"
          aria-label="Volume"
          className="min-w-0 flex-1"
          min={0}
          max={100}
          value={r.muted ? 0 : r.volume}
          onChange={(e) => r.setVolume(Number(e.target.value))}
        />
        <span className={`tracking-wider ${r.status === "playing" ? "" : "opacity-40"}`}>LIVE</span>
      </div>
    </>
  );
}
