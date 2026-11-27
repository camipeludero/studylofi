import { neonConfigured } from "@/sync/neon";
import type { WidgetId } from "./windowsReducer";

/** Windows open on a first visit (no saved layout); account.exe on top when accounts are set up. */
export const DEFAULT_OPEN: WidgetId[] = ["video", "music", "todo", "pomodoro", ...(neonConfigured ? (["account"] as const) : [])];
