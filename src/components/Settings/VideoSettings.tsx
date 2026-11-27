import Checkbox from "../Basic/Checkbox";
import { useVideo } from "../Player/VideoContext";
import VideoSetPicker from "./VideoSetPicker";

export default function VideoSettings() {
  const { wallpaper, toggleWallpaper } = useVideo();
  return (
    <div className="flex flex-col gap-3">
      <VideoSetPicker />
      <Checkbox checked={wallpaper} onChange={toggleWallpaper}>
        play video as wallpaper
      </Checkbox>
    </div>
  );
}
