import { merge, type Doc } from "./merge";
import type { Remote, Snapshot } from "./remote";

export type SyncStatus = "syncing" | "synced" | "offline" | "choose";

export type Local = { read(): Doc; apply(doc: Doc, keys: string[]): void };

type Options = {
  remote: Remote;
  local: Local;
  onStatus: (status: SyncStatus, at: number | null) => void;
  now?: () => number;
};

export const PUSH_GAP = 60_000; // at most one upload a minute
export const PUSH_DELAY = 3_000; // let a burst of edits settle
export const STALE = 5 * 60_000; // re-check the account after 5 min away

/**
 * Keeps this device and the account row in step with as few requests as possible
 * (each one wakes the free database). Retries on the next trigger when offline.
 */
export function createSyncEngine({ remote, local, onStatus, now = Date.now }: Options) {
  let known: Snapshot | null = null;
  let pending: Snapshot | null = null; // account desk waiting on the first-sign-in choice
  let lastPull = 0;
  let lastPush = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let running: Promise<void> | null = null;
  let stopped = false;

  const status = (s: SyncStatus) => !stopped && onStatus(s, s === "synced" ? now() : null);

  async function pull() {
    lastPull = now();
    return remote.pull();
  }

  /** Merge with the account and upload if needed; up to 3 tries when another device writes in between. */
  async function reconcile(fresh: boolean) {
    let snap = fresh || !known ? await pull() : known;
    for (let i = 0; i < 3; i++) {
      if (!snap) {
        const doc = local.read();
        const version = await remote.create(doc);
        lastPush = now();
        if (version !== null) return void (known = { doc, version });
        snap = await pull();
        continue;
      }
      const m = merge(local.read(), snap.doc);
      local.apply(m.merged, m.toApply);
      if (!m.pushNeeded) return void (known = snap);
      const version = await remote.push(m.merged, snap.version);
      lastPush = now();
      if (version !== null) return void (known = { doc: m.merged, version });
      snap = await pull();
    }
    throw new Error("sync kept conflicting");
  }

  function run(fresh: boolean) {
    if (stopped || pending) return Promise.resolve();
    if (timer) clearTimeout(timer);
    timer = null;
    running ??= (async () => {
      status("syncing");
      try {
        await reconcile(fresh);
        status("synced");
      } catch {
        status("offline");
      } finally {
        running = null;
      }
    })();
    return running;
  }

  return {
    /** First sync for this session. `firstTime` = this device never synced with this account. */
    async start(firstTime: boolean) {
      if (!firstTime) return run(true);
      status("syncing");
      try {
        const snap = await pull();
        const accountHasDesk = snap && Object.keys(snap.doc).length > 0;
        if (accountHasDesk && Object.keys(local.read()).length > 0) {
          pending = snap;
          return status("choose");
        }
        known = snap;
        await run(false);
      } catch {
        status("offline");
      }
    },

    /** Answer to "keep this device's desk or use your account's?" */
    async choose(which: "device" | "account") {
      const snap = pending;
      if (!snap) return;
      pending = null;
      if (which === "account") {
        local.apply(snap.doc, Object.keys(snap.doc));
        known = snap;
        return run(false); // uploads anything only this device had
      }
      // this device wins: stamp its values as newest, then merge (keeps account-only keys)
      const t = now();
      const mine = local.read();
      local.apply(
        Object.fromEntries(Object.entries(mine).map(([k, e]) => [k, { v: e.v, t }])),
        Object.keys(mine),
      );
      known = snap;
      return run(false);
    },

    /** A synced key changed here: upload soon, at most once a minute. */
    changed() {
      if (stopped || pending || timer) return;
      const wait = Math.max(PUSH_DELAY, lastPush + PUSH_GAP - now());
      timer = setTimeout(() => run(false), wait);
    },

    /** Tab hidden / closing: upload now if anything is waiting. */
    flush() {
      if (timer) return run(false);
    },

    /** Back to the tab or online again: re-check the account if it's been a while. */
    wake() {
      if (now() - lastPull > STALE) return run(true);
    },

    syncNow: () => run(true),

    stop() {
      stopped = true;
      if (timer) clearTimeout(timer);
    },
  };
}

export type SyncEngine = ReturnType<typeof createSyncEngine>;
