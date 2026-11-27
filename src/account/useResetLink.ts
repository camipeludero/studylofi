import { useEffect } from "react";
import { useWindowManager } from "@/desktop/WindowManager";
import { neonConfigured } from "@/sync/neon";
import { resetToken } from "./resetLink";

/** Arriving from a password-reset email opens account.exe. */
export function useResetLink() {
  const { dispatch } = useWindowManager();
  useEffect(() => {
    if (neonConfigured && resetToken()) dispatch({ type: "open", id: "account" });
  }, [dispatch]);
}
