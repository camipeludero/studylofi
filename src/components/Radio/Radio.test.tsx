import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MusicPlayer from "../Player/MusicPlayer";
import MusicSettings from "../Settings/MusicSettings";
import { RADIO_FAVORITES_KEY, RadioProvider, STATION_KEY, VOLUME_KEY } from "./RadioContext";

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
    expect(station()).toBe("0R Lo-Fi");
    expect(screen.getByLabelText("Play")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("play resolves the stream, tunes in, then shows LIVE once audio flows", async () => {
    renderRadio();
    await userEvent.click(screen.getByLabelText("Play"));
    expect(screen.getByRole("status")).toHaveTextContent("tuning in…");
    expect(fetchMock.mock.calls[0]?.[0]).toContain("/json/url/4c5259b6-fd0d-48a7-977a-cae49695be66");
    expect(audio()?.getAttribute("src")).toBe("https://stream.example/4c5259b6-fd0d-48a7-977a-cae49695be66");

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
    expect(station()).toBe("Hunter.FM Lo-Fi");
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
        { id: "960cf833-0601-11e8-ae97-52543be04c81", name: "SomaFM Groove Salad" },
      ]);
      await userEvent.click(screen.getByRole("radio", { name: "favorites" }));
      expect(station()).toBe("SomaFM Groove Salad");
    });
  });
});
