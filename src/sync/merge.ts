import { COMBINERS } from "./combine";

/** One synced value and when it last changed (ms since epoch; 0 = unknown age). */
export type Entry = { v: unknown; t: number };
/** Synced keys → entries. Stored as the `data` column of desk_state. */
export type Doc = Record<string, Entry>;

export type MergeResult = {
  merged: Doc;
  /** keys whose value this device must take from the account */
  toApply: string[];
  /** whether the account copy is missing something newer from this device */
  pushNeeded: boolean;
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Per key, the newer change wins (on a tie the account's copy), unless the key has a combiner. */
export function merge(local: Doc, remote: Doc, combiners = COMBINERS): MergeResult {
  const merged: Doc = { ...remote };
  const toApply: string[] = [];
  let pushNeeded = false;
  for (const key of new Set([...Object.keys(local), ...Object.keys(remote)])) {
    const l = local[key];
    const r = remote[key];
    const combine = combiners[key];
    if (l && r && combine) {
      const v = combine(l.v, r.v);
      merged[key] = { v, t: Math.max(l.t, r.t) };
      if (!same(v, r.v)) pushNeeded = true;
      if (!same(v, l.v)) toApply.push(key);
    } else if (l && (!r || l.t > r.t)) {
      merged[key] = l;
      pushNeeded = true;
    } else if (r && (!l || !same(l.v, r.v))) {
      toApply.push(key);
    }
  }
  return { merged, toApply, pushNeeded };
}
