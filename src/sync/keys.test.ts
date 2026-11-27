import { describe, expect, it } from "vitest";
import { DEVICE_KEYS, isSynced, SYNCED_KEYS } from "./keys";

// every source file, as text (tests and this registry excluded below)
const sources = import.meta.glob<string>("/src/**/*.{ts,tsx}", { query: "?raw", import: "default", eager: true });

/** All `studylofi.something` storage keys written in the app's code. */
function keysInCode() {
  const found = new Set<string>();
  for (const [path, text] of Object.entries(sources)) {
    if (/\.test\.tsx?$/.test(path) || path.endsWith("/sync/keys.ts")) continue;
    for (const m of text.matchAll(/["'`](studylofi\.[a-zA-Z][a-zA-Z0-9.]*)["'`]/g)) found.add(m[1]!);
  }
  return found;
}

describe("sync key registry", () => {
  it("every storage key in the code is either synced or device-only", () => {
    const listed = new Set<string>([...SYNCED_KEYS, ...DEVICE_KEYS]);
    const missing = [...keysInCode()].filter((k) => !listed.has(k));
    expect(missing).toEqual([]);
  });

  it("no key is in both lists, and none is stale", () => {
    const both = SYNCED_KEYS.filter((k) => (DEVICE_KEYS as readonly string[]).includes(k));
    expect(both).toEqual([]);
    const code = keysInCode();
    expect([...SYNCED_KEYS, ...DEVICE_KEYS].filter((k) => !code.has(k))).toEqual([]);
  });

  it("todos and pets sync; window layout and weather location stay on the device", () => {
    expect(isSynced("studylofi.todo.lists")).toBe(true);
    expect(isSynced("studylofi.pets")).toBe(true);
    expect(isSynced("studylofi.windows")).toBe(false);
    expect(isSynced("studylofi.weather.place")).toBe(false);
    expect(isSynced("studylofi.anything-else")).toBe(false);
  });
});
