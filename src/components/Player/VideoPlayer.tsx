import { useRef, useState } from "react";
import { WindowFooter } from "../Basic/Window";
import PlayerControl from "./PlayerControl";
import { nextIndex, prevIndex, TRACKS } from "./tracks";
import { useYouTubePlayer } from "./useYouTubePlayer";

const DEFAULT_VOLUME = 50;

export default function VideoPlayer() {
  const container = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const track = TRACKS[index] ?? TRACKS[0]!;

  useYouTubePlayer(container, { track, volume, muted });

  const handleVolumeChange = (value: number) => {
    setVolume(value);
    setMuted(value === 0);
  };

  const handleToggleMute = () => {
    // unmuting at 0 would stay silent
    if (muted && volume === 0) setVolume(DEFAULT_VOLUME);
    setMuted((m) => !m);
  };

  return (
    <>
      <div className="video-frame mx-3 mt-3 aspect-video shrink-0 overflow-hidden border-2 border-primary bg-black" ref={container} />
      <PlayerControl
        volume={muted ? 0 : volume}
        muted={muted}
        onVolumeChange={handleVolumeChange}
        onToggleMute={handleToggleMute}
        onNext={() => setIndex((i) => nextIndex(i, TRACKS.length))}
        onPrev={() => setIndex((i) => prevIndex(i, TRACKS.length))}
      />
      <WindowFooter />
    </>
  );
}
