import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import Taskbar from "@/desktop/Taskbar";
import { WINDOWS_KEY, WindowManagerProvider } from "@/desktop/WindowManager";
import { META_KEY } from "@/sync/localDoc";
import { AppearanceProvider } from "@/settings/AppearanceContext";
import { ANA, fakeAuth, memoryRemote } from "@/test/accountFakes";
import { AccountProvider } from "./AccountContext";
import type { AuthApi } from "./authApi";

function renderTaskbar(api: AuthApi, remote = memoryRemote().remote) {
  render(
    <AccountProvider api={api} makeRemote={async () => remote}>
      <AppearanceProvider>
        <WindowManagerProvider>
          <Taskbar />
        </WindowManagerProvider>
      </AppearanceProvider>
    </AccountProvider>,
  );
}

const signedInBefore = () => localStorage.setItem(META_KEY, JSON.stringify({ userId: ANA.id, times: {} }));

afterEach(() => localStorage.clear());

describe("taskbar sync icon", () => {
  it("hidden when signed out", () => {
    renderTaskbar(fakeAuth());
    expect(screen.queryByRole("button", { name: /your account|syncing/i })).not.toBeInTheDocument();
  });

  it("shows the desk is saved, and opens account.exe", async () => {
    signedInBefore();
    renderTaskbar(fakeAuth(ANA));
    await userEvent.click(await screen.findByRole("button", { name: "Desk saved to your account" }));
    expect(JSON.parse(localStorage.getItem(WINDOWS_KEY)!).windows.account.open).toBe(true);
  });

  it("shows when the account can't be reached", async () => {
    signedInBefore();
    const r = memoryRemote();
    r.remote.pull = () => Promise.reject(new Error("offline"));
    renderTaskbar(fakeAuth(ANA), r.remote);
    expect(await screen.findByRole("button", { name: /Can't reach your account/ })).toBeInTheDocument();
  });
});
