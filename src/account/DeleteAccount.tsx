import { useState } from "react";
import Checkbox from "@/components/Basic/Checkbox";
import { useAccount } from "./account.context";
import { BTN, LINK } from "./ui";

/** "delete my account": a link, then a confirm step. */
export default function DeleteAccount() {
  const { deleteAccount } = useAccount();
  const [asking, setAsking] = useState(false);
  const [clear, setClear] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!asking)
    return (
      <button type="button" className={`${LINK} text-xs`} onClick={() => setAsking(true)}>
        delete my account
      </button>
    );

  const confirm = async () => {
    setBusy(true);
    setError(await deleteAccount(clear));
    setBusy(false);
  };

  return (
    <div className="space-y-2 border-2 border-primary p-2 text-xs" role="group" aria-label="Delete account">
      <p>
        This deletes your account and the desk saved in it, right away. It can't be undone. This device keeps its desk
        unless you clear it.
      </p>
      <Checkbox checked={clear} onChange={setClear}>
        also clear this device
      </Checkbox>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={BTN} onClick={confirm} disabled={busy}>
          {busy ? "deleting…" : "yes, delete my account"}
        </button>
        <button type="button" className={BTN} onClick={() => setAsking(false)} disabled={busy}>
          cancel
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
