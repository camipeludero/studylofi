import type { Doc } from "./merge";
import type { NeonClient } from "./neon";

export type Snapshot = { doc: Doc; version: number };

/** The signed-in user's desk_state row, via the Data API (row-level security picks the row). */
export type Remote = {
  pull(): Promise<Snapshot | null>;
  /** null when a row already exists (another device created it first) */
  create(doc: Doc): Promise<number | null>;
  /** new version, or null when someone else wrote first */
  push(doc: Doc, version: number): Promise<number | null>;
};

const TABLE = "desk_state";

export function neonRemote(client: NeonClient): Remote {
  return {
    async pull() {
      const { data, error } = await client.from(TABLE).select("data, version").maybeSingle();
      if (error) throw error;
      return data ? { doc: (data.data ?? {}) as Doc, version: data.version as number } : null;
    },
    async create(doc) {
      const { data, error } = await client.from(TABLE).insert({ data: doc }).select("version").single();
      if (error?.code === "23505") return null; // unique violation: row exists
      if (error) throw error;
      return data.version as number;
    },
    async push(doc, version) {
      const { data, error } = await client
        .from(TABLE)
        .update({ data: doc, version: version + 1 })
        .eq("version", version)
        .select("version");
      if (error) throw error;
      return data.length ? (data[0]!.version as number) : null;
    },
  };
}
