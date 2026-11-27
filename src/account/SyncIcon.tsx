import { useContext } from "react";
import cloudOffIcon from "@/assets/icons/cloud-off.svg";
import cloudIcon from "@/assets/icons/cloud.svg";
import MaskIcon from "@/components/Basic/MaskIcon";
import { useWindowManager } from "@/desktop/WindowManager";
import { AccountContext } from "./account.context";

const WORD = { syncing: "syncing…", synced: "saved", offline: "offline", choose: "choose desk" } as const;

const LABEL = {
  syncing: "Syncing your desk",
  synced: "Desk saved to your account",
  offline: "Can't reach your account; changes sync later",
  choose: "Choose which desk to keep",
} as const;

/** Taskbar chip while signed in: cloud + "saved" / "syncing…" / "offline". Opens account.exe. */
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
      className="sunken flex shrink-0 items-center gap-1.5 border-2 border-border bg-surface px-2 py-1 text-xs whitespace-nowrap text-ink hover:bg-highlight focus-visible:bg-highlight focus-visible:outline-none"
    >
      <MaskIcon
        src={status === "offline" ? cloudOffIcon : cloudIcon}
        className={`size-4 ${status === "syncing" ? "animate-pulse" : ""}`}
      />
      <span aria-hidden="true">{WORD[status]}</span>
    </button>
  );
}
