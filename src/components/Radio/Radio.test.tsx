import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MusicPlayer from "../Player/MusicPlayer";
import MusicSettings from "../Settings/MusicSettings";
import { RADIO_FAVORITES_KEY, RadioProvider, SPOTIFY_KEY, STATION_KEY, VOLUME_KEY } from "./RadioContext";

const play = vi.fn((): Promise<void> => Promise.resolve());
/** the radio's audio element: the `this` of the latest play() call */
const audio = () => play.mock.contexts.at(-1) as HTMLMediaElement | undefined;
const fetchMock = vi.fn((url: string) =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ url: url.includes("http-only") ? "http://x.example/s" : `https://stream.example/${url.split("/").pop()}` }),
  } as Response),
);

const renderRadio = () =>
  render(
    <RadioProvider>
      <MusicPlayer />
      <MusicSettings />
    </RadioProvider>,
  );
const station = () => screen.getByLabelText("Now playing").textContent;

describe("radio", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fetchMock.mockClear();
    play.mockClear();
  });

  it("starts paused on the first lofi station (no autoplay with sound)", () => {
    renderRadio();
    expect(station()).toBe("Hunter.FM Lo-Fi");
    expect(screen.getByLabelText("Play")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("play resolves the stream, tunes in, then shows LIVE once audio flows", async () => {
    renderRadio();
    await userEvent.click(screen.getByLabelText("Play"));
    expect(screen.getByRole("status")).toHaveTextContent("tuning in…");
    expect(fetchMock.mock.calls[0]?.[0]).toContain("/json/url/e44b3091-c21e-435a-aaef-88bbbe2a6ce5");
    expect(audio()?.getAttribute("src")).toBe("https://stream.example/e44b3091-c21e-435a-aaef-88bbbe2a6ce5");

    act(() => {
      audio()!.dispatchEvent(new Event("playing"));
    });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByText("LIVE")).not.toHaveClass("opacity-40");
  });

  it("pause stops the stream instead of buffering it", async () => {
    renderRadio();
    await userEvent.click(screen.getByLabelText("Play"));
    await userEvent.click(screen.getByLabelText("Pause"));
    expect(audio()?.getAttribute("src")).toBeNull();
    expect(screen.getByLabelText("Play")).toBeInTheDocument();
  });

  it("next / previous move through the mood's stations and are remembered", async () => {
    renderRadio();
    await userEvent.click(screen.getByLabelText("Next station"));
    expect(station()).toBe("LITT Live Lofi");
    await userEvent.click(screen.getByLabelText("Previous station"));
    await userEvent.click(screen.getByLabelText("Previous station"));
    expect(station()).toBe("Retro Lofi Chiptune");
    expect(localStorage.getItem(STATION_KEY)).toBe('"bad4945f-cd86-42be-8ef4-72e0db167b45"');
  });

  it("volume lives in the widget, sets the audio volume and is remembered; mute silences", async () => {
    renderRadio();
    await userEvent.click(screen.getByLabelText("Play"));
    fireEvent.change(screen.getByLabelText("Volume"), { target: { value: "30" } });
    expect(audio()?.volume).toBeCloseTo(0.3);
    expect(localStorage.getItem(VOLUME_KEY)).toBe("30");
    await userEvent.click(screen.getByLabelText("Mute"));
    expect(audio()?.volume).toBe(0);
  });

  it("explains a station that stops responding", async () => {
    renderRadio();
    await userEvent.click(screen.getByLabelText("Play"));
    act(() => {
      audio()!.dispatchEvent(new Event("error"));
    });
    expect(screen.getByRole("alert")).toHaveTextContent("isn't responding");
  });

  it("goes back to paused when the browser blocks playback", async () => {
    play.mockImplementationOnce(() => Promise.reject(new DOMException("blocked", "NotAllowedError")));
    renderRadio();
    await userEvent.click(screen.getByLabelText("Play"));
    expect(await screen.findByLabelText("Play")).toBeInTheDocument();
  });

  it("explains http-only stations", async () => {
    localStorage.setItem(STATION_KEY, '"http-only"');
    fetchMock.mockImplementationOnce(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ url: "http://x.example/s" }) } as Response));
    fetchMock.mockImplementationOnce(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ url: "http://x.example/s" }) } as Response));
    fetchMock.mockImplementationOnce(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ url: "http://x.example/s" }) } as Response));
    renderRadio();
    await userEvent.click(screen.getByLabelText("Play"));
    expect(await screen.findByRole("alert")).toHaveTextContent("only streams over http");
  });

  describe("Settings > music", () => {
    it("moods have pixel icons and switch the stations", async () => {
      renderRadio();
      const jazz = screen.getByRole("radio", { name: "jazz" });
      expect(jazz.nextElementSibling?.querySelector("span[style*='mask']")).not.toBeNull();
      await userEvent.click(jazz);
      expect(station()).toBe("Radio Swiss Jazz");
      expect(screen.getByRole("list", { name: "Stations" })).toHaveTextContent("Smooth Jazz Lounge");
    });

    it("picking a station from the list plays it", async () => {
      renderRadio();
      await userEvent.click(screen.getByRole("button", { name: "LITT Live Lofi" }));
      expect(station()).toBe("LITT Live Lofi");
      expect(screen.getByLabelText("Pause")).toBeInTheDocument();
    });

    it("favorites: save a station, then play the favorites mood", async () => {
      renderRadio();
      expect(screen.getByRole("radio", { name: "favorites" })).toBeDisabled();
      await userEvent.click(screen.getByRole("radio", { name: "ambient" }));
      await userEvent.click(screen.getByRole("button", { name: "add station to favorites" }));
      expect(JSON.parse(localStorage.getItem(RADIO_FAVORITES_KEY)!)).toEqual([
        { id: "44b7f191-9478-46b0-a3b5-5a0ea2b2d64e", name: "ambient.fm" },
      ]);
      await userEvent.click(screen.getByRole("radio", { name: "favorites" }));
      expect(station()).toBe("ambient.fm");
    });
  });
});

describe("stations", () => {
  it("no longer include the broken 0R / SomaFM streams", async () => {
    const { MOODS } = await import("./stations");
    const names = MOODS.flatMap((m) => m.stations.map((s) => s.name));
    expect(names.some((n) => /^0R |SomaFM/.test(n))).toBe(false);
    for (const m of MOODS) expect(m.stations.length).toBeGreaterThanOrEqual(4);
    expect(new Set(MOODS.flatMap((m) => m.stations.map((s) => s.id))).size).toBe(names.length);
  });
});

describe("radio.exe footer", () => {
  it("spans the window (not inside the padded content)", () => {
    render(
      <RadioProvider>
        <MusicPlayer />
      </RadioProvider>,
    );
    const footer = document.querySelector(".win-footer")!;
    expect(footer.parentElement?.className ?? "").not.toMatch(/px-5/);
  });
});

describe("custom Spotify link", () => {
  beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  const renderAll = () =>
    render(
      <RadioProvider>
        <MusicPlayer />
        <MusicSettings />
      </RadioProvider>,
    );

  it("explains invalid links", async () => {
    renderAll();
    await userEvent.type(screen.getByLabelText("Spotify link"), "https://example.com/x");
    await userEvent.click(screen.getByRole("button", { name: "Save Spotify link" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Paste a Spotify link");
  });

  it("adds a link, switches the widget to Spotify's embed and remembers it", async () => {
    const { unmount } = renderAll();
    await userEvent.type(screen.getByLabelText("Spotify link"), "https://open.spotify.com/playlist/37i9dQZF1DX8Uebhn9wzrS?si=x");
    await userEvent.click(screen.getByRole("button", { name: "Save Spotify link" }));

    const frame = screen.getByTitle("Spotify player");
    expect(frame).toHaveAttribute("src", "https://open.spotify.com/embed/playlist/37i9dQZF1DX8Uebhn9wzrS");
    expect(frame.getAttribute("allow")).toContain("encrypted-media");
    expect(screen.queryByLabelText("Play")).not.toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "spotify" })).toBeChecked();
    expect(JSON.parse(localStorage.getItem(SPOTIFY_KEY)!)).toEqual({ type: "playlist", id: "37i9dQZF1DX8Uebhn9wzrS" });
    unmount();

    renderAll();
    expect(screen.getByTitle("Spotify player")).toBeInTheDocument();
  });

  it("switching back to a mood brings the radio back; remove drops the spotify mood", async () => {
    localStorage.setItem(SPOTIFY_KEY, JSON.stringify({ type: "album", id: "37i9dQZF1DX8Uebhn9wzrS" }));
    localStorage.setItem("studylofi.radio.mood", '"spotify"');
    renderAll();
    expect(screen.getByTitle("Spotify player")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("radio", { name: "jazz" }));
    expect(screen.queryByTitle("Spotify player")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Now playing")).toHaveTextContent("Radio Swiss Jazz");

    await userEvent.click(screen.getByRole("button", { name: "remove" }));
    expect(screen.queryByRole("radio", { name: "spotify" })).not.toBeInTheDocument();
  });
});
