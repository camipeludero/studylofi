import { useContext } from "react";
import cloudOffIcon from "@/assets/icons/cloud-off.svg";
import cloudIcon from "@/assets/icons/cloud.svg";
import MaskIcon from "@/components/Basic/MaskIcon";
import { useWindowManager } from "@/desktop/WindowManager";
import { AccountContext } from "./account.context";

const LABEL = {
  syncing: "Syncing your desk",
  synced: "Desk saved to your account",
  offline: "Can't reach your account; changes sync later",
  choose: "Choose which desk to keep",
} as const;

/** Taskbar cloud while signed in: saved, syncing (pulsing) or offline (crossed out). Opens account.exe. */
export default function SyncIcon() {
  const account = useContext(AccountContext);
  const { dispatch } = useWindowManager();
  const status = account?.sync.status;
  if (!account?.user || !status) return null;
  const label = LABEL[status];
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => dispatch({ type: "open", id: "account" })}
      className="grid size-8 shrink-0 place-items-center text-ink hover:bg-highlight focus-visible:bg-highlight focus-visible:outline-none"
    >
      <MaskIcon
        src={status === "offline" ? cloudOffIcon : cloudIcon}
        className={`size-5 ${status === "syncing" ? "animate-pulse" : ""} ${status === "choose" ? "text-primary" : ""}`}
      />
    </button>
  );
}
