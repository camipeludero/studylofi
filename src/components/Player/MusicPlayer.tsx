import { WindowFooter } from "../Basic/Window";
import { useMusic } from "./MusicContext";
import PlayerControl from "./PlayerControl";
import ProgressBar from "./ProgressBar";
import UrlBar from "./UrlBar";

/** music.exe: link bar, now playing, progress and transport. The picture lives in the video window. */
export default function MusicPlayer() {
  const { title } = useMusic();
  return (
    <div className="flex min-h-0 flex-auto flex-col gap-2 overflow-hidden [&>*]:shrink-0">
      <UrlBar />
      <p className="truncate px-4 text-xs text-ink" aria-label="Now playing">
        {title ?? "loading…"}
      </p>
      <ProgressBar />
      <PlayerControl />
      <WindowFooter />
    </div>
  );
}
