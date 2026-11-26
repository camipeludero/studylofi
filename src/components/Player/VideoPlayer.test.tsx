import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WindowManagerProvider } from "@/desktop/WindowManager";
import { MusicProvider } from "./MusicContext";
import VideoPlayer from "./VideoPlayer";

vi.mock("./youtube", () => ({ loadYouTubeApi: () => new Promise(() => {}) }));

const renderPlayer = () =>
  render(
    <WindowManagerProvider>
      <MusicProvider>
        <VideoPlayer />
      </MusicProvider>
    </WindowManagerProvider>,
  );
const cover = () => screen.getByTestId("video-cover");

describe("<VideoPlayer /> playback", () => {
  it("starts playing with the cover transparent (YouTube UI still blocked)", () => {
    renderPlayer();
    expect(screen.getByLabelText("Pause video")).toBeInTheDocument();
    expect(cover()).toHaveAttribute("data-covered", "false");
  });

  it("pause shows the thumbnail cover, play hides it", async () => {
    renderPlayer();
    await userEvent.click(screen.getByLabelText("Pause video"));
    expect(screen.getByLabelText("Play video")).toBeInTheDocument();
    expect(cover()).toHaveAttribute("data-covered", "true");
    expect(cover().style.backgroundImage).toContain("i.ytimg.com/vi/5wRWniH7rt8");

    await userEvent.click(screen.getByLabelText("Play video"));
    expect(cover()).toHaveAttribute("data-covered", "false");
  });

  it("stop covers the video and disables itself until playing again", async () => {
    renderPlayer();
    const stop = screen.getByLabelText("Stop video");
    await userEvent.click(stop);
    expect(stop).toBeDisabled();
    expect(screen.getByLabelText("Play video")).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText("Play video"));
    expect(stop).toBeEnabled();
  });

  it("changing track resumes playback", async () => {
    renderPlayer();
    await userEvent.click(screen.getByLabelText("Stop video"));
    await userEvent.click(screen.getByLabelText("Next track"));
    expect(screen.getByLabelText("Pause video")).toBeInTheDocument();
    expect(cover()).toHaveAttribute("data-covered", "false");
  });
});
