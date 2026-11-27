import { use, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { stationsFor } from "./stationsFor";
import { RadioContext } from "./radio.context";
import { resolveStream } from "./radioBrowser";
import { parseSpotifyLink, type SpotifyLink } from "./spotify";
import { DEFAULT_MOOD, isMoodId, MOODS, type MoodId, type Station } from "./stations";

export const MOOD_KEY = "studylofi.radio.mood";
export const STATION_KEY = "studylofi.radio.station";
export const VOLUME_KEY = "studylofi.radio.volume";
export const RADIO_FAVORITES_KEY = "studylofi.radio.favorites";
export const SPOTIFY_KEY = "studylofi.radio.spotify";

export type RadioStatus = "paused" | "loading" | "playing" | "error";

export type Radio = {
  moodId: MoodId;
  stations: readonly Station[];
  station: Station;
  status: RadioStatus;
  /** readable message when status is "error" */
  error: string | null;
  volume: number;
  muted: boolean;
  favorites: Station[];
  isFavorite: boolean;
  /** the user's own Spotify link, shown as the "spotify" mood */
  spotify: SpotifyLink | null;
  /** validates and saves a Spotify link, switching to it; returns an error message or null */
  setSpotifyLink: (input: string) => string | null;
  clearSpotifyLink: () => void;
  setMood: (id: MoodId) => void;
  selectStation: (id: string) => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  toggleFavorite: () => void;
};

const DEFAULT_VOLUME = 60;

/** Internet radio (radio-browser.info stations) on a single audio element. Starts paused: browsers block autoplay with sound. */
export function RadioProvider({ children }: { children: ReactNode }) {
  const [storedMood, setStoredMood] = useLocalStorage<MoodId>(MOOD_KEY, DEFAULT_MOOD);
  const [stationId, setStationId] = useLocalStorage<string | null>(STATION_KEY, null);
  const [volume, setVolumeState] = useLocalStorage(VOLUME_KEY, DEFAULT_VOLUME);
  const [favorites, setFavorites] = useLocalStorage<Station[]>(RADIO_FAVORITES_KEY, []);
  const [spotify, setSpotify] = useLocalStorage<SpotifyLink | null>(SPOTIFY_KEY, null);
  const [muted, setMuted] = useState(false);
  const [wantPlay, setWantPlay] = useState(false);
  // state of the stream while it's supposed to play; "paused" is derived from !wantPlay
  const [streamState, setStreamState] = useState<Exclude<RadioStatus, "paused">>("loading");
  const [error, setError] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  const available = (id: MoodId) => (id === "favorites" ? favorites.length > 0 : id === "spotify" ? spotify !== null : true);
  const moodId: MoodId = isMoodId(storedMood) && available(storedMood) ? storedMood : DEFAULT_MOOD;
  const stations: readonly Station[] = stationsFor(moodId, favorites);
  const index = Math.max(0, stations.findIndex((s) => s.id === stationId));
  const station = stations[index] ?? MOODS[0].stations[0];
  const isFavorite = favorites.some((f) => f.id === station.id);

  const getAudio = () => {
    if (!audio.current) {
      const el = new Audio();
      el.preload = "none";
      el.addEventListener("playing", () => setStreamState("playing"));
      el.addEventListener("waiting", () => setStreamState("loading"));
      el.addEventListener("error", () => {
        if (!el.getAttribute("src")) return; // stopping clears src on purpose
        setStreamState("error");
        setError("This station isn't responding. Try the next one.");
      });
      audio.current = el;
    }
    return audio.current;
  };

  // (re)start the stream when playing and the station changes; fully stop when paused
  useEffect(() => {
    const el = getAudio();
    if (!wantPlay) {
      el.pause();
      el.removeAttribute("src"); // don't keep downloading a live stream while paused
      el.load();
      return;
    }
    const controller = new AbortController();
    resolveStream(station.id, controller.signal)
      .then((url) => {
        if (controller.signal.aborted) return;
        el.src = url;
        return el.play();
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted) return;
        if (e instanceof DOMException && e.name === "NotAllowedError") {
          setWantPlay(false); // autoplay blocked: wait for a click
          return;
        }
        setStreamState("error");
        setError(e instanceof Error && !(e instanceof DOMException) ? e.message : "Couldn't play this station");
      });
    return () => controller.abort();
  }, [wantPlay, station.id]);

  useEffect(() => {
    getAudio().volume = muted ? 0 : volume / 100;
  }, [volume, muted]);

  useEffect(
    () => () => {
      audio.current?.pause();
      audio.current?.removeAttribute("src");
    },
    [],
  );

  // called whenever playback (re)starts, so the UI shows "tuning in…" until audio flows
  const tuneIn = () => {
    setStreamState("loading");
    setError(null);
  };

  const step = (delta: number) => {
    const nextStation = stations[(index + delta + stations.length) % stations.length];
    if (nextStation) setStationId(nextStation.id);
    tuneIn();
  };

  const radio: Radio = {
    moodId,
    stations,
    station,
    status: wantPlay ? streamState : "paused",
    error: wantPlay ? error : null,
    volume,
    muted,
    favorites,
    isFavorite,
    spotify,
    setMood: (id) => {
      setStoredMood(id);
      setStationId(null);
      if (id === "spotify") setWantPlay(false); // Spotify plays in its own embed
      else tuneIn();
    },
    setSpotifyLink: (input) => {
      const link = parseSpotifyLink(input);
      if (!link) return "Paste a Spotify link to a track, album, playlist, artist, episode or show";
      setSpotify(link);
      setStoredMood("spotify");
      setWantPlay(false);
      return null;
    },
    clearSpotifyLink: () => {
      setSpotify(null);
      if (moodId === "spotify") setStoredMood(DEFAULT_MOOD);
    },
    selectStation: (id) => {
      setStationId(id);
      setWantPlay(true);
      tuneIn();
    },
    togglePlay: () => {
      if (!wantPlay) tuneIn();
      setWantPlay(!wantPlay);
    },
    next: () => step(1),
    prev: () => step(-1),
    setVolume: (value) => {
      setVolumeState(value);
      setMuted(value === 0);
    },
    toggleMute: () => {
      if (muted && volume === 0) setVolumeState(DEFAULT_VOLUME);
      setMuted((m) => !m);
    },
    toggleFavorite: () =>
      setFavorites((list) =>
        list.some((f) => f.id === station.id) ? list.filter((f) => f.id !== station.id) : [...list, station],
      ),
  };

  // OS media keys / lock screen
  const latest = useRef(radio);
  useEffect(() => {
    latest.current = radio;
  });
  useEffect(() => {
    if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined") return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: station.name, artist: `lofi desk radio · ${moodId}` });
    navigator.mediaSession.playbackState = wantPlay ? "playing" : "paused";
    const actions: [MediaSessionAction, () => void][] = [
      ["play", () => !wantPlay && latest.current.togglePlay()],
      ["pause", () => wantPlay && latest.current.togglePlay()],
      ["nexttrack", () => latest.current.next()],
      ["previoustrack", () => latest.current.prev()],
    ];
    for (const [action, handler] of actions) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // unsupported action
      }
    }
  }, [station.name, moodId, wantPlay]);

  return <RadioContext value={radio}>{children}</RadioContext>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRadio() {
  const ctx = use(RadioContext);
  if (!ctx) throw new Error("useRadio must be used inside RadioProvider");
  return ctx;
}
