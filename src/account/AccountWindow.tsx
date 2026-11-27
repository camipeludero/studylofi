import { useEffect, useState } from "react";
import { WindowFooter } from "@/components/Basic/Window";
import { neonAuth, type AuthApi, type User } from "./authApi";
import EmailForm from "./EmailForm";
import NewPassword from "./NewPassword";
import { clearResetToken, resetToken } from "./resetLink";
import { BTN } from "./ui";

type State = { status: "loading" } | { status: "out"; note?: string } | { status: "in"; user: User };

/** account.exe: sign in with Google or email to back up your desk. */
export default function AccountWindow({ api = neonAuth }: { api?: AuthApi }) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [token, setToken] = useState(resetToken);

  const refresh = async (note?: string) => {
    try {
      const user = await api.getUser();
      setState(user ? { status: "in", user } : { status: "out", note });
    } catch {
      setState({ status: "out", note: "Can't reach the account service right now." });
    }
  };

  useEffect(() => {
    let live = true;
    api.getUser().then(
      (user) => live && setState(user ? { status: "in", user } : { status: "out" }),
      () => live && setState({ status: "out", note: "Can't reach the account service right now." }),
    );
    return () => {
      live = false;
    };
  }, [api]);

  const google = async () => {
    const err = await api.signInGoogle();
    if (err) setState({ status: "out", note: err });
  };

  const signOut = async () => {
    await api.signOut();
    setState({ status: "out" });
  };

  const passwordSaved = () => {
    clearResetToken();
    setToken(null);
    setState({ status: "out", note: "Password saved. Sign in with your new password." });
  };

  return (
    <>
      <div className="min-h-0 flex-auto space-y-3 overflow-y-auto p-4 text-sm">
        {state.status === "loading" && <p role="status">checking…</p>}

        {state.status === "in" && (
          <>
            <p>
              Signed in as <span className="font-bold">{state.user.name}</span>
            </p>
            <p className="text-xs opacity-70">{state.user.email}</p>
            <p className="text-xs">Backing up your desk is coming soon.</p>
            <button type="button" className={BTN} onClick={signOut}>
              sign out
            </button>
          </>
        )}

        {state.status === "out" && token && <NewPassword api={api} token={token} onDone={passwordSaved} />}

        {state.status === "out" && !token && (
          <>
            <p className="text-xs">Optional: sign in to back up your desk and use it on more than one device.</p>
            {state.note && <p role="alert" className="text-xs">{state.note}</p>}
            <button type="button" className={`${BTN} w-full`} onClick={google}>
              sign in with Google
            </button>
            <p className="text-center text-xs opacity-70">or</p>
            <EmailForm api={api} onSignedIn={() => refresh()} />
          </>
        )}
      </div>
      <WindowFooter>
        <span>No account needed: your desk always saves on this device.</span>
      </WindowFooter>
    </>
  );
}
