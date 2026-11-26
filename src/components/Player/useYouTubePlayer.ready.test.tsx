import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WindowManagerProvider } from "@/desktop/WindowManager";
import { MusicProvider } from "./MusicContext";
import VideoPlayer from "./VideoPlayer";
import type { YTPlayer } from "./youtube";

// Fake a *ready* player. Like the real IFrame API, methods return the player (chainable),
// which is what broke effects that returned the call result.
const calls: string[] = [];
const fakePlayer = {} as YTPlayer;
for (const m of ["playVideo", "pauseVideo", "seekTo", "setVolume", "mute", "unMute", "loadVideoById", "destroy"] as const) {
  (fakePlayer as Record<string, unknown>)[m] = (...args: unknown[]) => {
    calls.push(`${m}${args.length ? `(${String(args[0])})` : ""}`);
    return fakePlayer;
  };
}
fakePlayer.getCurrentTime = () => 120;

vi.mock("./youtube", () => ({
  loadYouTubeApi: () =>
    Promise.resolve({
      PlayerState: { ENDED: 0 },
      Player: class {
        constructor(_el: HTMLElement, opts: { events?: { onReady?: (e: { target: YTPlayer }) => void } }) {
          queueMicrotask(() => opts.events?.onReady?.({ target: fakePlayer }));
        }
      },
    }),
}));

const renderReady = async () => {
  render(
    <WindowManagerProvider>
      <MusicProvider>
        <VideoPlayer />
      </MusicProvider>
    </WindowManagerProvider>,
  );
  await act(async () => {}); // let the API promise + onReady run
};

describe("useYouTubePlayer with a ready player", () => {
  it("pause, play and stop call the player without crashing", async () => {
    await renderReady();
    calls.length = 0;

    await userEvent.click(screen.getByLabelText("Pause video"));
    await userEvent.click(screen.getByLabelText("Play video"));
    await userEvent.click(screen.getByLabelText("Stop video"));

    expect(calls).toEqual(["pauseVideo", "playVideo", "pauseVideo", "seekTo(92)"]);
  });

  it("switching to wallpaper and back does not crash", async () => {
    await renderReady();
    const toggle = screen.getByRole("button", { name: "Video as wallpaper" });
    await userEvent.click(toggle);
    await userEvent.click(toggle);
    await act(async () => {});
    expect(screen.getByLabelText("Pause video")).toBeInTheDocument();
  });
});
