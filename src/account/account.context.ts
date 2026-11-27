import { createContext, useContext } from "react";
import type { SyncStatus } from "@/sync/syncEngine";
import type { AuthApi, User } from "./authApi";

export type Account = {
  api: AuthApi;
  /** undefined while checking */
  user: User | null | undefined;
  sync: { status: SyncStatus | null; at: number | null };
  signedIn(): Promise<void>;
  signInGoogle(): Promise<string | null>;
  signOut(clearDevice: boolean): Promise<void>;
  /** null on success, else an error message */
  deleteAccount(clearDevice: boolean): Promise<string | null>;
  choose(which: "device" | "account"): Promise<void>;
  syncNow(): void;
};

// own module so dev hot reloads of the provider keep the same context object
export const AccountContext = createContext<Account | null>(null);

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used inside <AccountProvider>");
  return ctx;
}
