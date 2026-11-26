import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WindowManagerProvider } from "@/desktop/WindowManager";
import { MusicProvider, SHUFFLE_KEY } from "./MusicContext";
import MusicPlayer from "./MusicPlayer";
import MusicSettings from "../Settings/MusicSettings";
import VideoWindow from "./VideoWindow";

// player never becomes ready here: covers UI state; see useYouTubePlayer.ready.test for a live player
vi.mock("./youtube", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./youtube")>()),
  loadYouTubeApi: () => new Promise(() => {}),
}));

const renderPlayer = () =>
  render(
    <WindowManagerProvider>
      <MusicProvider>
        <VideoWindow />
        <MusicPlayer />
        <MusicSettings />
      </MusicProvider>
    </WindowManagerProvider>,
  );
const cover = () => screen.getByTestId("video-cover");
const coverImage = () => cover().style.backgroundImage;

describe("<MusicPlayer /> + <VideoWindow />", () => {
  it("music window has only prev / play / next, title and progress", () => {
    renderPlayer();
    const music = screen.getByLabelText("Now playing").parentElement!;
    expect(music.querySelectorAll("button")).toHaveLength(3);
    expect(screen.getByLabelText("Previous track")).toBeInTheDocument();
    expect(screen.getByLabelText("Play", { exact: false })).toBeInTheDocument();
    expect(screen.getByLabelText("Next track")).toBeInTheDocument();
  });

  it("video window controls: play/pause, stop, volume, wallpaper; no favorite/prev/next", () => {
    renderPlayer();
    const video = document.querySelector("[data-video-surface]")!.parentElement!;
    const labels = [...video.querySelectorAll("button")].map((b) => b.getAttribute("aria-label"));
    expect(labels).toEqual(["Pause video", "Stop video", "Unmute", "Video as wallpaper"]);
  });

  it("both play buttons control the same playback", async () => {
    renderPlayer();
    await userEvent.click(screen.getByLabelText("Pause video"));
    expect(screen.getByLabelText("Play")).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText("Play"));
    expect(screen.getByLabelText("Pause video")).toBeInTheDocument();
  });

  it("covers the video with its thumbnail until YouTube reports playback", () => {
    renderPlayer();
    expect(screen.getByLabelText("Pause video")).toBeInTheDocument();
    expect(cover()).toHaveAttribute("data-covered", "true");
    expect(coverImage()).toContain("i.ytimg.com/vi/jfKfPfyJRdk");
    expect(screen.getByLabelText("Now playing")).toHaveTextContent("loading…");
  });

  it("stop disables itself until playing again", async () => {
    renderPlayer();
    const stop = screen.getByLabelText("Stop video");
    await userEvent.click(stop);
    expect(stop).toBeDisabled();
    await userEvent.click(screen.getByLabelText("Play video"));
    expect(stop).toBeEnabled();
  });

  it("next/prev move through the scene and resume playback", async () => {
    renderPlayer();
    await userEvent.click(screen.getByLabelText("Stop video"));
    await userEvent.click(screen.getByLabelText("Next track"));
    expect(screen.getByLabelText("Pause video")).toBeInTheDocument();
    expect(coverImage()).toContain("5wRWniH7rt8");
    await userEvent.click(screen.getByLabelText("Previous track"));
    expect(coverImage()).toContain("jfKfPfyJRdk");
  });

  describe("URL bar", () => {
    it("shows the current video's link", () => {
      renderPlayer();
      expect(screen.getByLabelText("YouTube link")).toHaveValue("https://www.youtube.com/watch?v=jfKfPfyJRdk");
    });

    it("plays a pasted YouTube link", async () => {
      renderPlayer();
      const input = screen.getByLabelText("YouTube link");
      await userEvent.clear(input);
      await userEvent.type(input, "https://youtu.be/4xDzrJKXOOY{Enter}");
      expect(coverImage()).toContain("4xDzrJKXOOY");
      expect(input).toHaveValue("https://www.youtube.com/watch?v=4xDzrJKXOOY");
    });

    it("explains links it can't play", async () => {
      renderPlayer();
      const input = screen.getByLabelText("YouTube link");
      await userEvent.clear(input);
      await userEvent.type(input, "https://vimeo.com/1{Enter}");
      expect(screen.getByRole("alert")).toHaveTextContent("Paste a YouTube link");
      expect(coverImage()).toContain("jfKfPfyJRdk");
    });

    it("next after a pasted link returns to the scene", async () => {
      renderPlayer();
      const input = screen.getByLabelText("YouTube link");
      await userEvent.clear(input);
      await userEvent.type(input, "4xDzrJKXOOY{Enter}");
      await userEvent.click(screen.getByLabelText("Next track"));
      expect(coverImage()).toContain("5wRWniH7rt8");
    });
  });

  it("shuffle toggles and is remembered", async () => {
    renderPlayer();
    const shuffle = screen.getByRole("checkbox", { name: "shuffle" });
    await userEvent.click(shuffle);
    expect(shuffle).toBeChecked();
    expect(localStorage.getItem(SHUFFLE_KEY)).toBe("true");
  });

  it("shuffle never replays the same track on next", async () => {
    renderPlayer();
    await userEvent.click(screen.getByRole("checkbox", { name: "shuffle" }));
    for (let i = 0; i < 5; i++) {
      const before = coverImage();
      await userEvent.click(screen.getByLabelText("Next track"));
      expect(coverImage()).not.toBe(before);
    }
  });
});
