import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WindowManagerProvider } from "@/desktop/WindowManager";
import { FAVORITES_KEY, MusicProvider } from "./MusicContext";
import MusicPlayer from "./MusicPlayer";
import MusicSettings from "../Settings/MusicSettings";
import VideoWindow from "./VideoWindow";
import { YT_STATE, type YTPlayer } from "./youtube";

// A *ready* fake player. Like the real IFrame API, methods return the player (chainable),
// which is what broke effects that returned the call result.
const calls: string[] = [];
const video = { title: "Test Song", isLive: false };
// the real API returns undefined from getVideoData while a new video is loading
let videoLoading = false;
const fakePlayer = {} as YTPlayer;
for (const m of ["playVideo", "pauseVideo", "seekTo", "setVolume", "mute", "unMute", "loadVideoById", "destroy"] as const) {
  (fakePlayer as Record<string, unknown>)[m] = (...args: unknown[]) => {
    const arg = args[0] as { videoId?: string } | number | undefined;
    calls.push(`${m}${arg === undefined ? "" : `(${typeof arg === "object" ? arg.videoId : arg})`}`);
    return fakePlayer;
  };
}
fakePlayer.getCurrentTime = () => 120;
fakePlayer.getDuration = () => (video.isLive ? 0 : 600);
fakePlayer.getVideoData = () => (videoLoading ? (undefined as unknown as typeof video) : video);

let fireState: (state: number) => void = () => {};

vi.mock("./youtube", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./youtube")>()),
  loadYouTubeApi: () =>
    Promise.resolve({
      Player: class {
        constructor(
          _el: HTMLElement,
          opts: { events?: { onReady?: (e: { target: YTPlayer }) => void; onStateChange?: (e: { data: number; target: YTPlayer }) => void } },
        ) {
          fireState = (data) => opts.events?.onStateChange?.({ data, target: fakePlayer });
          queueMicrotask(() => opts.events?.onReady?.({ target: fakePlayer }));
        }
      },
    }),
}));

const renderReady = async () => {
  render(
    <WindowManagerProvider>
      <MusicProvider>
        <VideoWindow />
        <MusicPlayer />
        <MusicSettings />
      </MusicProvider>
    </WindowManagerProvider>,
  );
  await act(async () => {}); // let the API promise + onReady run
};
const playing = () => act(() => fireState(YT_STATE.PLAYING));

describe("useYouTubePlayer with a ready player", () => {
  beforeEach(() => {
    calls.length = 0;
    video.isLive = false;
    videoLoading = false;
  });

  it("pause, play and stop call the player without crashing", async () => {
    await renderReady();
    calls.length = 0;
    await userEvent.click(screen.getByLabelText("Pause video"));
    await userEvent.click(screen.getByLabelText("Play video"));
    await userEvent.click(screen.getByLabelText("Stop video"));
    expect(calls).toEqual(["pauseVideo", "playVideo", "pauseVideo", "seekTo(0)"]);
  });

  it("uncovers the video and shows the title once YouTube is playing", async () => {
    await renderReady();
    expect(screen.getByTestId("video-cover")).toHaveAttribute("data-covered", "true");
    await playing();
    expect(screen.getByTestId("video-cover")).toHaveAttribute("data-covered", "false");
    expect(screen.getByLabelText("Now playing")).toHaveTextContent("Test Song");
    act(() => fireState(YT_STATE.BUFFERING));
    expect(screen.getByTestId("video-cover")).toHaveAttribute("data-covered", "true");
  });

  it("shows elapsed time and duration, and seeks", async () => {
    await renderReady();
    await playing();
    expect(screen.getByLabelText("Elapsed")).toHaveTextContent("2:00");
    expect(screen.getByLabelText("Seek")).toHaveAttribute("max", "600");
    fireEvent.change(screen.getByLabelText("Seek"), { target: { value: "300" } });
    expect(calls).toContain("seekTo(300)");
  });

  it("live streams show LIVE and can't seek", async () => {
    video.isLive = true;
    await renderReady();
    await playing();
    expect(screen.getByText("LIVE")).toBeInTheDocument();
    expect(screen.getByLabelText("Seek")).toBeDisabled();
  });

  it("favorites the current video with its title", async () => {
    await renderReady();
    await playing();
    const heart = screen.getByRole("button", { name: "add current track to favorites" });
    await userEvent.click(heart);
    expect(heart).toHaveAttribute("aria-pressed", "true");
    expect(heart).toHaveTextContent("remove from favorites");
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY)!)).toEqual([{ videoId: "jfKfPfyJRdk", title: "Test Song" }]);
    await userEvent.click(heart);
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY)!)).toEqual([]);
  });

  it("advances to the next scene video when one ends", async () => {
    await renderReady();
    calls.length = 0;
    act(() => fireState(YT_STATE.ENDED));
    expect(calls).toContain("loadVideoById(5wRWniH7rt8)");
  });

  it("switching to wallpaper and back does not crash", async () => {
    await renderReady();
    const toggle = screen.getByRole("button", { name: "Video as wallpaper" });
    await userEvent.click(toggle);
    await userEvent.click(toggle);
    await act(async () => {});
    expect(screen.getByLabelText("Pause video")).toBeInTheDocument();
  });

  it("doesn't crash while YouTube has no video data yet (e.g. right after a scene change)", async () => {
    await renderReady();
    videoLoading = true;
    await userEvent.click(screen.getByLabelText("Next track"));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 600)); // let progress polling run
    });
    await playing();
    expect(screen.getByLabelText("Now playing")).toHaveTextContent("loading…");
    expect(screen.getByLabelText("Pause video")).toBeInTheDocument();

    // title is picked up once YouTube has it
    videoLoading = false;
    await act(async () => {
      await new Promise((r) => setTimeout(r, 600));
    });
    expect(screen.getByLabelText("Now playing")).toHaveTextContent("Test Song");
  });
});
