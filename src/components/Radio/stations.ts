import album from "@/assets/icons/moods/album.svg";
import bookOpen from "@/assets/icons/moods/book-open.svg";
import cloud from "@/assets/icons/moods/cloud.svg";
import drum from "@/assets/icons/moods/drum.svg";
import coffee from "@/assets/icons/moods/coffee.svg";
import headphone from "@/assets/icons/moods/headphone.svg";
import sparkles from "@/assets/icons/moods/sparkles.svg";
import sunglasses from "@/assets/icons/moods/sunglasses.svg";
import zap from "@/assets/icons/moods/zap.svg";

export type Station = {
  /** radio-browser.info station uuid (stable even if the stream URL changes) */
  id: string;
  name: string;
};

/**
 * Hand-picked internet radio stations from radio-browser.info. Every stream was fetched and confirmed
 * to return audio over https on 2026-11-26 (0R and SomaFM stations removed: 404 / unreachable).
 * Stream URLs are resolved at play time from the uuid.
 */
export const MOODS = [
  {
    id: "lofi",
    label: "lofi",
    icon: headphone,
    stations: [
      { id: "e44b3091-c21e-435a-aaef-88bbbe2a6ce5", name: "Hunter.FM Lo-Fi" },
      { id: "37404e52-c3de-497d-b528-8a7ea897f266", name: "LITT Live Lofi" },
      { id: "ef52b56c-6830-4346-b4d3-e42e5ae5d928", name: "laut.fm lofi" },
      { id: "b59d8fc7-61c9-40d1-ad2a-764958cedbd7", name: "Emergent.FM Lo-fi Coding" },
      { id: "bad4945f-cd86-42be-8ef4-72e0db167b45", name: "Retro Lofi Chiptune" },
    ],
  },
  {
    id: "chillhop",
    label: "chillhop",
    icon: coffee,
    stations: [
      { id: "c1484aa5-b758-47a1-b098-69db58d6fb78", name: "I Love Chillhop" },
      { id: "251e6b0c-2536-4a15-a948-2f6bbf5fb14b", name: "Radio Record Lo-Fi" },
      { id: "2d966e74-6c29-418e-a2a6-14bc66ba8bba", name: "Emergent.FM Chillhop Coding" },
      { id: "7e11cde5-d406-48f2-8c1e-0d6b468343d9", name: "Radio ACID Everything Chill" },
    ],
  },
  {
    id: "jazz",
    label: "jazz",
    icon: album,
    stations: [
      { id: "766a0b33-3936-458b-ab92-db8500dccaf9", name: "Radio Swiss Jazz" },
      { id: "ef07dbb2-1176-4b09-bb87-9e841300c3cf", name: "Smooth Jazz Lounge" },
      { id: "34a15ee8-a71b-4004-8fce-83650b46af66", name: "100% Acid Jazz" },
      { id: "389011a1-3a96-11e9-9b4e-52543be04c81", name: "0N Smooth Jazz" },
      { id: "42dde628-c031-4090-a586-23c32a73496b", name: "Jazz Radio" },
    ],
  },
  {
    id: "ambient",
    label: "ambient",
    icon: cloud,
    stations: [
      { id: "44b7f191-9478-46b0-a3b5-5a0ea2b2d64e", name: "ambient.fm" },
      { id: "5886456b-6ed3-40c8-a2c4-4167793d225b", name: "Ambient Sleeping Pill" },
      { id: "2f02a25d-9b5d-4c3e-abb7-c43be64ca8d7", name: "Deep in Space" },
      { id: "4dad0ae3-720a-434e-b350-7186e4c5ea6f", name: "MyNoise Pure Nature" },
      { id: "77eaf32d-241f-4f25-b7d6-347783cd4471", name: "Nature Radio Sleep" },
    ],
  },
  {
    id: "synthwave",
    label: "synthwave",
    icon: sparkles,
    stations: [
      { id: "e35e3676-58e2-48ba-94bf-e32cc024b7cb", name: "Nightwave Plaza" },
      { id: "9ca5d25c-f979-48e1-a269-8e71bf74479b", name: "Night Drive Radio" },
      { id: "e50b0b40-c0a2-4953-bf77-689890f60ce1", name: "Nightride FM" },
      { id: "2f76081c-dbf0-4b40-bb30-63987abe744e", name: "High Fi Dream Radio" },
    ],
  },
  {
    id: "afro-house",
    label: "afro house",
    icon: drum,
    stations: [
      { id: "110090bf-0af9-4341-98a4-4947fe5d4b7e", name: "Sunshine Live Afro House" },
      { id: "4ea5195a-7223-4cdd-9e39-5f91206a0681", name: "Ibiza.fm" },
      { id: "f28e2b23-2f1a-4140-a5bf-3ad5f4d62b11", name: "Radio Ibizing" },
      { id: "13acd5a9-d83b-4689-9853-0351c905590f", name: "Afrikana Radio" },
    ],
  },
  {
    id: "bossa-nova",
    label: "bossa nova",
    icon: sunglasses,
    stations: [
      { id: "03636116-d1d3-4ef9-86e8-3ce1ef35b9ab", name: "Radio Monte Carlo Bossa Nova" },
      { id: "710d7b6c-225a-452e-8d2e-1f026386f81f", name: "Ella Radio Bossa" },
      { id: "eda8b900-0ac5-4248-8499-fe23c729ad9c", name: "24/7 Bossa Nova Radio" },
      { id: "4a6ddcd5-71e1-45b7-9d96-c9bacba391f7", name: "Radio Art Smooth Bossa Nova" },
      { id: "32fed2d8-f1b5-42b4-a560-6e746c699b11", name: "Ella Radio Smooth Bossa" },
    ],
  },
  {
    id: "electronic",
    label: "electronic",
    icon: zap,
    stations: [
      { id: "6058ff93-ee55-407e-9221-c6ad07fd2531", name: "TechnoBase.FM" },
      { id: "af6f51b1-0ca9-11ea-a87e-52543be04c81", name: "Intense Radio · We love Dance" },
      { id: "d847db37-5f89-48a5-be32-b10e5406f0e6", name: "Mixadance FM" },
      { id: "68c4dc06-824c-4a00-9f76-a13e181c6f2d", name: "Radio Party" },
    ],
  },
  {
    id: "classical",
    label: "classical",
    icon: bookOpen,
    stations: [
      { id: "8e026737-4219-4681-aba8-77db205024da", name: "Radio Swiss Classic" },
      { id: "29010f42-faef-4a9e-b15c-3ad1613b45cb", name: "BR-Klassik" },
      { id: "ffd351fe-219e-4c6e-b14f-9c2e02fbe45e", name: "Klassik Radio" },
      { id: "8890f793-36f4-4218-8f53-3d34a75db66a", name: "Radio Classique" },
    ],
  },
] as const satisfies readonly { id: string; label: string; icon: string; stations: readonly Station[] }[];

/** "favorites" = saved stations; "spotify" = the user's own Spotify link (embed). */
export type MoodId = (typeof MOODS)[number]["id"] | "favorites" | "spotify";
export const DEFAULT_MOOD: MoodId = "lofi";
export const isMoodId = (v: unknown): v is MoodId => v === "favorites" || v === "spotify" || MOODS.some((m) => m.id === v);
