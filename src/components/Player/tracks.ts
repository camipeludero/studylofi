export type Track = { videoId: string; start?: number };

export const TRACKS: Track[] = [
  { videoId: "5wRWniH7rt8", start: 92 },
  { videoId: "gnZImHvA0ME" },
  { videoId: "_tV5LEBDs7w" },
  { videoId: "BTYAsjAVa3I" },
];

export const nextIndex = (i: number, length: number) => (i + 1) % length;
export const prevIndex = (i: number, length: number) => (i - 1 + length) % length;
