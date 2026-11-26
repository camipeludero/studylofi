import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SceneRenderer } from "@/components/Scenes/SceneCanvas";
import SceneLayer from "./SceneLayer";

function setReducedMotion(matches: boolean) {
  // happy-dom has no 2D canvas; pretend there is one (the recording scene never draws)
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({} as CanvasRenderingContext2D);
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) => ({ matches, media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList,
  );
}

/** Real renderer that records how it was started, instead of drawing. */
function recordingScene() {
  const calls: { animate: boolean; canvas: HTMLCanvasElement }[] = [];
  let stopped = 0;
  const scene: SceneRenderer = {
    width: 32,
    height: 20,
    start: (canvas, { animate }) => {
      calls.push({ animate, canvas });
      return () => stopped++;
    },
  };
  return { scene, calls, stopped: () => stopped };
}

afterEach(() => vi.restoreAllMocks());

describe("SceneLayer", () => {
  it("renders a canvas scene at its art size and stops it on unmount", () => {
    setReducedMotion(false);
    const { scene, calls, stopped } = recordingScene();
    const { container, unmount } = render(<SceneLayer background={{ id: "s", label: "s", scene }} />);
    const canvas = container.querySelector("canvas[data-scene='s']") as HTMLCanvasElement;
    expect(canvas.width).toBe(32);
    expect(canvas.height).toBe(20);
    expect(calls.at(-1)).toEqual({ animate: true, canvas });
    unmount();
    expect(stopped()).toBeGreaterThan(0);
  });

  it("draws a still frame under reduced motion", () => {
    setReducedMotion(true);
    const { scene, calls } = recordingScene();
    render(<SceneLayer background={{ id: "s", label: "s", scene }} />);
    expect(calls.at(-1)?.animate).toBe(false);
  });

  it("skips the scene when the browser has no 2D canvas", () => {
    setReducedMotion(false);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { scene, calls } = recordingScene();
    render(<SceneLayer background={{ id: "s", label: "s", scene }} />);
    expect(calls).toHaveLength(0);
  });

  it("falls back to the still image instead of the video under reduced motion", () => {
    setReducedMotion(true);
    const { container } = render(<SceneLayer background={{ id: "v", label: "v", video: "a.mp4", src: "a.png" }} />);
    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector("[data-scene='v']")).toHaveStyle({ backgroundImage: "url(a.png)" });
  });

  it("renders nothing for the theme pattern", () => {
    setReducedMotion(false);
    const { container } = render(<SceneLayer background={{ id: "pattern", label: "pattern" }} />);
    expect(container).toBeEmptyDOMElement();
  });
});
