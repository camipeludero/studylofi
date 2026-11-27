import { vi } from "vitest";
import type { AuthApi, User } from "@/account/authApi";
import type { Remote, Snapshot } from "@/sync/remote";

export const ANA: User = { id: "u-ana", name: "Ana", email: "ana@example.com" };

/** In-memory stand-in for Neon Auth (the network boundary). */
export function fakeAuth(start: User | null = null) {
  let user = start;
  const api: AuthApi = {
    getUser: vi.fn(async () => user),
    signInGoogle: vi.fn(async () => null),
    signInEmail: vi.fn(async (email: string, password: string) => {
      if (password !== "correct-horse") return "Invalid email or password";
      user = { ...ANA, email };
      return null;
    }),
    signUpEmail: vi.fn(async () => null),
    requestReset: vi.fn(async () => null),
    resetPassword: vi.fn(async () => null),
    signOut: vi.fn(async () => {
      user = null;
    }),
    deleteAccount: vi.fn(async () => {
      user = null;
      return null;
    }),
  };
  return api;
}

/** In-memory desk_state row. */
export function memoryRemote(start: Snapshot | null = null) {
  let row = start;
  const remote: Remote = {
    pull: async () => row,
    create: async (doc) => (row ? null : ((row = { doc, version: 1 }), 1)),
    push: async (doc, version) => (row?.version === version ? ((row = { doc, version: version + 1 }), row.version) : null),
  };
  return { remote, row: () => row };
}

