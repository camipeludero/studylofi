import { render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { describe, expect, it, vi } from "vitest";
import SceneBoundary from "./SceneBoundary";

function BrokenScene() {
  // scenes start drawing in an effect, like SceneCanvas
  useEffect(() => {
    throw new TypeError("Cannot read properties of undefined (reading 'slice')");
  }, []);
  return <canvas data-scene="broken" />;
}

describe("<SceneBoundary />", () => {
  it("swallows a scene crash instead of breaking the page", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <div>
        <SceneBoundary>
          <BrokenScene />
        </SceneBoundary>
        <p>desktop still here</p>
      </div>,
    );
    expect(screen.getByText("desktop still here")).toBeInTheDocument();
    expect(document.querySelector("[data-scene]")).toBeNull();
    log.mockRestore();
  });

  it("renders healthy scenes normally", () => {
    render(
      <SceneBoundary>
        <canvas data-scene="ok" />
      </SceneBoundary>,
    );
    expect(document.querySelector('[data-scene="ok"]')).not.toBeNull();
  });
});
