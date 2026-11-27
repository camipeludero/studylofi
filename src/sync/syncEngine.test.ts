import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Doc } from "./merge";
import type { Remote, Snapshot } from "./remote";
import { createSyncEngine, PUSH_GAP, STALE, type SyncStatus } from "./syncEngine";

/** In-memory desk_state row with the same versioning rules as the real table. */
function memoryRemote(start: Snapshot | null = null) {
  let row = start;
  const calls = { pull: 0, create: 0, push: 0 };
  const remote: Remote = {
    async pull() {
      calls.pull++;
      return row && { doc: structuredClone(row.doc), version: row.version };
    },
    async create(doc) {
      calls.create++;
      if (row) return null;
      row = { doc: structuredClone(doc), version: 1 };
      return 1;
    },
    async push(doc, version) {
      calls.push++;
      if (!row || row.version !== version) return null;
      row = { doc: structuredClone(doc), version: version + 1 };
      return row.version;
    },
  };
  return {
    remote,
    calls,
    row: () => row,
    /** another device writes */
    write: (doc: Doc) => (row = { doc, version: (row?.version ?? 0) + 1 }),
  };
}

function memoryLocal(start: Doc = {}) {
  const doc: Doc = structuredClone(start);
  return {
    read: () => structuredClone(doc),
    apply: (from: Doc, keys: string[]) => {
      for (const k of keys) if (from[k]) doc[k] = from[k]!;
    },
    set: (key: string, v: unknown, t: number) => (doc[key] = { v, t }),
    doc: () => doc,
  };
}

let clock = 1_000_000;
const now = () => clock;

function setup(remoteStart: Snapshot | null, localStart: Doc = {}) {
  const r = memoryRemote(remoteStart);
  const local = memoryLocal(localStart);
  const statuses: SyncStatus[] = [];
  const engine = createSyncEngine({ remote: r.remote, local, now, onStatus: (s) => statuses.push(s) });
  return { r, local, engine, statuses };
}

beforeEach(() => {
  vi.useFakeTimers();
  clock = 1_000_000;
});
afterEach(() => vi.useRealTimers());

describe("sync engine", () => {
  it("first sign-in with an empty account uploads this device's desk", async () => {
    const { r, engine, statuses } = setup(null, { theme: { v: "pink", t: 0 } });
    await engine.start(true);
    expect(r.row()?.doc).toEqual({ theme: { v: "pink", t: 0 } });
    expect(statuses.at(-1)).toBe("synced");
  });

  it("first sign-in when both have a desk asks which one to keep", async () => {
    const { r, local, engine, statuses } = setup(
      { doc: { theme: { v: "moss", t: 5 } }, version: 1 },
      { theme: { v: "pink", t: 0 }, pets: { v: [], t: 0 } },
    );
    await engine.start(true);
    expect(statuses.at(-1)).toBe("choose");
    await engine.choose("account");
    expect(local.doc().theme).toEqual({ v: "moss", t: 5 });
    // the key only this device had is uploaded too
    expect(Object.keys(r.row()!.doc).sort()).toEqual(["pets", "theme"]);
  });

  it("choosing this device's desk overwrites the account", async () => {
    const { r, engine } = setup({ doc: { theme: { v: "moss", t: 5 } }, version: 1 }, { theme: { v: "pink", t: 0 } });
    await engine.start(true);
    await engine.choose("device");
    expect(r.row()?.doc.theme).toEqual({ v: "pink", t: clock });
    expect(r.row()?.version).toBe(2);
  });

  it("takes newer changes from the account on start", async () => {
    const { local, engine } = setup({ doc: { theme: { v: "moss", t: 9 } }, version: 3 }, { theme: { v: "pink", t: 2 } });
    await engine.start(false);
    expect(local.doc().theme).toEqual({ v: "moss", t: 9 });
  });

  it("uploads local changes at most once a minute", async () => {
    const { r, local, engine } = setup({ doc: {}, version: 1 });
    await engine.start(false);
    local.set("theme", "pink", clock);
    engine.changed();
    await vi.advanceTimersByTimeAsync(3_000);
    expect(r.calls.push).toBe(1);

    clock += 10_000;
    local.set("theme", "midnight", clock);
    engine.changed();
    engine.changed();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(r.calls.push).toBe(1); // still inside the minute
    await vi.advanceTimersByTimeAsync(PUSH_GAP);
    expect(r.calls.push).toBe(2);
    expect(r.row()?.doc.theme?.v).toBe("midnight");
  });

  it("hiding the tab uploads a waiting change right away", async () => {
    const { r, local, engine } = setup({ doc: {}, version: 1 });
    await engine.start(false);
    local.set("todo", ["a"], clock);
    engine.changed();
    await engine.flush();
    expect(r.calls.push).toBe(1);
  });

  it("when another device wrote first, merges both and retries", async () => {
    const { r, local, engine } = setup({ doc: {}, version: 1 });
    await engine.start(false);
    r.write({ pets: { v: ["frog"], t: clock } }); // phone, version 2
    local.set("theme", "pink", clock + 1);
    engine.changed();
    await vi.advanceTimersByTimeAsync(3_000);
    expect(r.row()?.doc).toEqual({ pets: { v: ["frog"], t: clock }, theme: { v: "pink", t: clock + 1 } });
    expect(local.doc().pets?.v).toEqual(["frog"]);
  });

  it("goes offline on errors and recovers on the next try", async () => {
    const { r, engine, statuses } = setup({ doc: {}, version: 1 });
    const pull = r.remote.pull;
    r.remote.pull = () => Promise.reject(new Error("network"));
    await engine.start(false);
    expect(statuses.at(-1)).toBe("offline");
    r.remote.pull = pull;
    await engine.syncNow();
    expect(statuses.at(-1)).toBe("synced");
  });

  it("re-checks the account on focus only after 5 minutes", async () => {
    const { r, engine } = setup({ doc: {}, version: 1 });
    await engine.start(false);
    await engine.wake();
    expect(r.calls.pull).toBe(1);
    clock += STALE + 1;
    await engine.wake();
    expect(r.calls.pull).toBe(2);
  });
});
