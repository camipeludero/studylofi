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

/** Per key, the newer change wins; on a tie the account's copy wins. */
export function merge(local: Doc, remote: Doc): MergeResult {
  const merged: Doc = { ...remote };
  const toApply: string[] = [];
  let pushNeeded = false;
  for (const key of new Set([...Object.keys(local), ...Object.keys(remote)])) {
    const l = local[key];
    const r = remote[key];
    if (l && (!r || l.t > r.t)) {
      merged[key] = l;
      pushNeeded = true;
    } else if (r && (!l || JSON.stringify(l.v) !== JSON.stringify(r.v))) {
      toApply.push(key);
    }
  }
  return { merged, toApply, pushNeeded };
}
