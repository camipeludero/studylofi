import { useAccount } from "./account.context";
import type { User } from "./authApi";
import DeleteAccount from "./DeleteAccount";
import { BTN, LINK } from "./ui";

const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

function SyncLine() {
  const { sync, syncNow } = useAccount();
  const text =
    sync.status === "syncing"
      ? "syncing…"
      : sync.status === "offline"
        ? "can't reach your account; changes are kept here and sync later"
        : sync.at
          ? `desk saved to your account · ${time(sync.at)}`
          : "connecting…";
  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      <p role="status">{text}</p>
      <button type="button" className={`${LINK} shrink-0`} onClick={syncNow} disabled={sync.status === "syncing"}>
        sync now
      </button>
    </div>
  );
}

/** First sign-in on a device that already has a desk, for an account that has one too. */
function Choose() {
  const { choose } = useAccount();
  return (
    <div className="space-y-2 border-2 border-primary p-2 text-xs">
      <p>This device and your account both have a desk. Which one do you want to keep? The other one is replaced.</p>
      <button type="button" className={`${BTN} w-full`} onClick={() => choose("account")}>
        use my account's desk
      </button>
      <button type="button" className={`${BTN} w-full`} onClick={() => choose("device")}>
        keep this device's desk
      </button>
    </div>
  );
}

export default function SignedIn({ user }: { user: User }) {
  const { sync, signOut } = useAccount();
  return (
    <>
      <p>
        Signed in as <span className="font-bold">{user.name}</span>
      </p>
      <p className="text-xs opacity-70">{user.email}</p>
      {sync.status === "choose" ? <Choose /> : <SyncLine />}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={BTN} onClick={() => signOut(false)}>
          sign out
        </button>
        <button type="button" className={BTN} onClick={() => signOut(true)}>
          sign out and clear this device
        </button>
      </div>
      <DeleteAccount />
    </>
  );
}
