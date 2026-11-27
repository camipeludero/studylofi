import { useState } from "react";
import { useAccount } from "./account.context";
import EmailForm from "./EmailForm";
import NewPassword from "./NewPassword";
import { clearResetToken, resetToken } from "./resetLink";
import SignedIn from "./SignedIn";
import { BTN } from "./ui";

/** account.exe: sign in with Google or email to back up your desk. */
export default function AccountWindow() {
  const { api, user, signedIn, signInGoogle } = useAccount();
  const [token, setToken] = useState(resetToken);
  const [note, setNote] = useState<string | null>(null);

  const google = async () => setNote(await signInGoogle());

  const passwordSaved = () => {
    clearResetToken();
    setToken(null);
    setNote("Password saved. Sign in with your new password.");
  };

  return (
    <div className="flex min-h-0 flex-auto flex-col overflow-y-auto p-4 text-sm">
      {/* a centered column: maximized, the form doesn't stretch across the whole screen */}
      <div className="mx-auto my-auto w-full max-w-sm space-y-3">
      {user === undefined && <p role="status">checking…</p>}

      {user && <SignedIn user={user} />}

      {user === null && token && <NewPassword api={api} token={token} onDone={passwordSaved} />}

      {user === null && !token && (
        <>
          <p className="text-xs">Optional: sign in to back up your desk and use it on more than one device.</p>
          {note && <p role="alert" className="text-xs">{note}</p>}
          <button type="button" className={`${BTN} w-full`} onClick={google}>
            sign in with Google
          </button>
          <p className="text-center text-xs opacity-70">or</p>
          <EmailForm api={api} onSignedIn={signedIn} />
        </>
      )}

      <p className="text-[0.625rem] opacity-70">No account needed: your desk always saves on this device.</p>
      </div>
    </div>
  );
}
