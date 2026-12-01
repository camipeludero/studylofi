import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { applyLocal, readLocal, readMeta, watchLocal, writeMeta } from "@/sync/localDoc";
import { disconnectGoogle, GOOGLE_KEY, type GoogleLink } from "@/components/Calendar/googleCalendar";
import { readStorage } from "@/hooks/useLocalStorage";
import { SYNCED_KEYS } from "@/sync/keys";
import { getClient, neonConfigured } from "@/sync/neon";
import { neonRemote, type Remote } from "@/sync/remote";
import { createSyncEngine, type SyncEngine } from "@/sync/syncEngine";
import { AccountContext, type Account } from "./account.context";
import { neonAuth, type AuthApi, type User } from "./authApi";

const neonRemoteFactory = async () => neonRemote(await getClient());
const reload = () => window.location.reload();

type Props = {
  children: ReactNode;
  api?: AuthApi;
  makeRemote?: () => Promise<Remote>;
  /** after taking the account's desk; reloads so every widget starts from it */
  onReplaced?: () => void;
};

/** Signed-in user + desk sync. Loads the Neon SDK only if this device has signed in before. */
export function AccountProvider({ children, api = neonAuth, makeRemote = neonRemoteFactory, onReplaced = reload }: Props) {
  // only a device that signed in before (or is back from Google) checks the session
  const [shouldCheck] = useState(() => (neonConfigured || api !== neonAuth) && Boolean(readMeta().userId || readMeta().pending));
  const [user, setUser] = useState<User | null | undefined>(shouldCheck ? undefined : null);
  const [sync, setSync] = useState<Account["sync"]>({ status: null, at: null });
  const engine = useRef<SyncEngine | null>(null);
  const cleanup = useRef<(() => void) | null>(null);

  const startSync = useCallback(
    async (u: User) => {
      if (engine.current) return;
      const meta = readMeta();
      const firstTime = meta.userId !== u.id;
      const e = createSyncEngine({
        remote: await makeRemote(),
        local: { read: readLocal, apply: applyLocal },
        onStatus: (status, at) => {
          setSync((s) => ({ status, at: at ?? s.at }));
          if (status === "synced") writeMeta({ ...readMeta(), userId: u.id, pending: false });
        },
      });
      engine.current = e;
      const stopWatch = watchLocal(() => e.changed());
      const onVisible = () => (document.visibilityState === "hidden" ? e.flush() : e.wake());
      const onOnline = () => e.syncNow();
      document.addEventListener("visibilitychange", onVisible);
      window.addEventListener("pagehide", e.flush);
      window.addEventListener("online", onOnline);
      cleanup.current = () => {
        stopWatch();
        document.removeEventListener("visibilitychange", onVisible);
        window.removeEventListener("pagehide", e.flush);
        window.removeEventListener("online", onOnline);
        e.stop();
        engine.current = null;
      };
      await e.start(firstTime);
    },
    [makeRemote],
  );

  const gotUser = useCallback(
    async (u: User | null) => {
      setUser(u);
      if (u) await startSync(u);
      else writeMeta({ userId: null, times: {} }); // session ended: back to a local-only desk
    },
    [startSync],
  );

  const signedIn = useCallback(
    () => api.getUser().then(gotUser, () => setUser(null)),
    [api, gotUser],
  );

  useEffect(() => {
    if (shouldCheck) api.getUser().then(gotUser, () => setUser(null));
    return () => cleanup.current?.();
  }, [shouldCheck, api, gotUser]);

  /** Back to a local-only desk, optionally emptied (shared computers). */
  const signedOutHere = (clearDevice: boolean) => {
    writeMeta({ userId: null, times: {} });
    setUser(null);
    setSync({ status: null, at: null });
    if (clearDevice) {
      for (const key of SYNCED_KEYS) localStorage.removeItem(key);
      // a shared computer shouldn't keep access to the last person's Google Calendar either
      disconnectGoogle(readStorage<GoogleLink | null>(GOOGLE_KEY, null));
      localStorage.removeItem(GOOGLE_KEY);
      onReplaced();
    }
  };

  const value: Account = {
    api,
    user,
    sync,
    signedIn,
    async signInGoogle() {
      writeMeta({ ...readMeta(), pending: true });
      return api.signInGoogle();
    },
    async signOut(clearDevice) {
      await engine.current?.flush();
      cleanup.current?.();
      await api.signOut();
      signedOutHere(clearDevice);
    },
    async deleteAccount(clearDevice) {
      // no flush: nothing should upload while the account is going away
      cleanup.current?.();
      const err = await api.deleteAccount();
      if (err) {
        if (user) void startSync(user); // still signed in: keep syncing
        return err;
      }
      signedOutHere(clearDevice);
      return null;
    },
    async choose(which) {
      await engine.current?.choose(which);
      if (which === "account") onReplaced();
    },
    syncNow: () => void engine.current?.syncNow(),
  };

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}
