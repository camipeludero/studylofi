import { WindowFooter } from "../Basic/Window";
import { useMusic } from "./MusicContext";
import PlayerControl from "./PlayerControl";
import VideoSurface from "./VideoSurface";

export default function VideoPlayer() {
  const { volume, muted, wallpaper, next, prev, setVolume, toggleMute, toggleWallpaper } = useMusic();

  return (
    <>
      {wallpaper ? (
        <p className="mx-3 mt-3 border-2 border-dashed border-primary px-3 py-6 text-center text-xs">
          playing on the wallpaper
        </p>
      ) : (
        <VideoSurface
          mode="window"
          className="video-frame mx-3 mt-3 aspect-video shrink-0 overflow-hidden border-2 border-primary bg-black"
        />
      )}
      <PlayerControl
        volume={muted ? 0 : volume}
        muted={muted}
        wallpaper={wallpaper}
        onVolumeChange={setVolume}
        onToggleMute={toggleMute}
        onToggleWallpaper={toggleWallpaper}
        onNext={next}
        onPrev={prev}
      />
      <WindowFooter />
    </>
  );
}
