import { WindowFooter } from "../Basic/Window";
import { useMusic } from "./MusicContext";
import PlayerControl from "./PlayerControl";
import VideoSurface from "./VideoSurface";

export default function VideoPlayer() {
  const { volume, muted, status, wallpaper, next, prev, setVolume, toggleMute, togglePlay, stop, toggleWallpaper } =
    useMusic();

  return (
    <div className="flex min-h-0 flex-auto flex-col overflow-y-auto">
      {wallpaper ? (
        <p className="sunken mx-3 mt-3 border-2 border-dashed border-primary px-3 py-6 text-center text-xs">
          video is on the wallpaper
        </p>
      ) : (
        <VideoSurface
          mode="window"
          className="sunken video-frame relative mx-3 mt-3 aspect-video max-h-[calc(100dvh-16rem)] shrink-0 overflow-hidden border-2 border-primary bg-black"
        />
      )}
      <PlayerControl
        volume={muted ? 0 : volume}
        muted={muted}
        status={status}
        wallpaper={wallpaper}
        onVolumeChange={setVolume}
        onToggleMute={toggleMute}
        onToggleWallpaper={toggleWallpaper}
        onTogglePlay={togglePlay}
        onStop={stop}
        onNext={next}
        onPrev={prev}
      />
      <WindowFooter />
    </div>
  );
}
