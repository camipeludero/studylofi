import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WindowManagerProvider } from "@/desktop/WindowManager";
import VideoSettings from "../Settings/VideoSettings";
import { VideoProvider } from "./VideoContext";
import VideoWindow from "./VideoWindow";

// player never becomes ready here: covers UI state; see useYouTubePlayer.ready.test for a live player
vi.mock("./youtube", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./youtube")>()),
  loadYouTubeApi: () => new Promise(() => {}),
}));

const renderVideo = () =>
  render(
    <WindowManagerProvider>
      <VideoProvider>
        <VideoWindow />
        <VideoSettings />
      </VideoProvider>
    </WindowManagerProvider>,
  );
const coverImage = () => screen.getByTestId("video-cover").style.backgroundImage;

describe("<VideoWindow />", () => {
  it("has progress and play/pause, stop, volume, wallpaper; the link field lives in Settings", () => {
    renderVideo();
    const videoWindow = document.querySelector("[data-video-surface]")!.parentElement!;
    expect(videoWindow.querySelector('[aria-label="YouTube link"]')).toBeNull();
    expect(screen.getByLabelText("YouTube link")).toBeInTheDocument(); // rendered by <VideoSettings />
    expect(screen.getByLabelText("Seek")).toBeInTheDocument();
    const labels = [...document.querySelector("[data-video-surface]")!.parentElement!.querySelectorAll("button")].map((b) =>
      b.getAttribute("aria-label"),
    );
    expect(labels).toEqual(["Pause video", "Stop video", "Unmute", "Video as wallpaper"]);
  });

  it("covers the video with its thumbnail until YouTube reports playback", () => {
    renderVideo();
    expect(screen.getByTestId("video-cover")).toHaveAttribute("data-covered", "true");
    expect(coverImage()).toContain("i.ytimg.com/vi/rFZHOHl-L8A");
  });

  it("stop disables itself until playing again", async () => {
    renderVideo();
    const stop = screen.getByLabelText("Stop video");
    await userEvent.click(stop);
    expect(stop).toBeDisabled();
    await userEvent.click(screen.getByLabelText("Play video"));
    expect(stop).toBeEnabled();
  });

  it("picking a video set in Settings switches the video", async () => {
    renderVideo();
    await userEvent.click(screen.getByRole("radio", { name: "games" }));
    expect(coverImage()).toContain("YqU0N7N9JSs");
  });

  describe("link field (Settings > video)", () => {
    it("shows the current video's link", () => {
      renderVideo();
      expect(screen.getByLabelText("YouTube link")).toHaveValue("https://www.youtube.com/watch?v=rFZHOHl-L8A");
    });

    it("plays a pasted YouTube link", async () => {
      renderVideo();
      const input = screen.getByLabelText("YouTube link");
      await userEvent.clear(input);
      await userEvent.type(input, "https://youtu.be/4xDzrJKXOOY{Enter}");
      expect(coverImage()).toContain("4xDzrJKXOOY");
      expect(input).toHaveValue("https://www.youtube.com/watch?v=4xDzrJKXOOY");
    });

    it("explains links it can't play", async () => {
      renderVideo();
      const input = screen.getByLabelText("YouTube link");
      await userEvent.clear(input);
      await userEvent.type(input, "https://vimeo.com/1{Enter}");
      expect(screen.getByRole("alert")).toHaveTextContent("Paste a YouTube link");
      expect(coverImage()).toContain("rFZHOHl-L8A");
    });
  });
});
