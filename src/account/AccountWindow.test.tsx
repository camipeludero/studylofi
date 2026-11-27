import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { META_KEY, readMeta } from "@/sync/localDoc";
import type { Remote, Snapshot } from "@/sync/remote";
import { AccountProvider } from "./AccountContext";
import AccountWindow from "./AccountWindow";
import type { AuthApi, User } from "./authApi";

const ANA: User = { id: "u-ana", name: "Ana", email: "ana@example.com" };

/** In-memory stand-in for Neon Auth (the network boundary). */
function fakeAuth(start: User | null = null) {
  let user = start;
  const api: AuthApi = {
    getUser: vi.fn(async () => user),
    signInGoogle: vi.fn(async () => null),
    signInEmail: vi.fn(async (email: string, password: string) => {
      if (password !== "correct-horse") return "Invalid email or password";
      user = { ...ANA, email };
      return null;
    }),
    signUpEmail: vi.fn(async () => null),
    requestReset: vi.fn(async () => null),
    resetPassword: vi.fn(async () => null),
    signOut: vi.fn(async () => {
      user = null;
    }),
    deleteAccount: vi.fn(async () => {
      user = null;
      return null;
    }),
  };
  return api;
}

/** In-memory desk_state row. */
function memoryRemote(start: Snapshot | null = null) {
  let row = start;
  const remote: Remote = {
    pull: async () => row,
    create: async (doc) => (row ? null : ((row = { doc, version: 1 }), 1)),
    push: async (doc, version) => (row?.version === version ? ((row = { doc, version: version + 1 }), row.version) : null),
  };
  return { remote, row: () => row };
}

function renderWindow(api: AuthApi, remote = memoryRemote().remote, onReplaced = vi.fn()) {
  render(
    <AccountProvider api={api} makeRemote={async () => remote} onReplaced={onReplaced}>
      <AccountWindow />
    </AccountProvider>,
  );
  return { onReplaced };
}

const signedInBefore = (userId = ANA.id) => localStorage.setItem(META_KEY, JSON.stringify({ userId, times: {} }));

afterEach(() => {
  localStorage.clear();
  window.history.replaceState(null, "", "/");
});

describe("<AccountWindow />", () => {
  it("signs in with email, shows who is signed in, and uploads the desk", async () => {
    localStorage.setItem("studylofi.theme", JSON.stringify("pink"));
    const r = memoryRemote();
    renderWindow(fakeAuth(), r.remote);
    await userEvent.type(await screen.findByLabelText("Email"), "ana@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "correct-horse");
    await userEvent.click(screen.getByRole("button", { name: "sign in" }));
    expect(await screen.findByText("Ana")).toBeInTheDocument();
    expect(await screen.findByText(/desk saved to your account/)).toBeInTheDocument();
    expect(r.row()?.doc["studylofi.theme"]?.v).toBe("pink");
    expect(readMeta().userId).toBe(ANA.id);
  });

  it("shows the error when the password is wrong", async () => {
    renderWindow(fakeAuth());
    await userEvent.type(await screen.findByLabelText("Email"), "ana@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "wrong-password");
    await userEvent.click(screen.getByRole("button", { name: "sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password");
  });

  it("creating an account asks you to confirm your email", async () => {
    const api = fakeAuth();
    renderWindow(api);
    await userEvent.click(await screen.findByRole("button", { name: "create an account" }));
    await userEvent.type(screen.getByLabelText("Name"), "Ana");
    await userEvent.type(screen.getByLabelText("Email"), "ana@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "correct-horse");
    await userEvent.click(screen.getByRole("button", { name: "create account" }));
    expect(api.signUpEmail).toHaveBeenCalledWith("Ana", "ana@example.com", "correct-horse");
    expect(await screen.findByRole("status")).toHaveTextContent("Check your inbox");
  });

  it("forgot password sends a reset link", async () => {
    const api = fakeAuth();
    renderWindow(api);
    await userEvent.click(await screen.findByRole("button", { name: "forgot password?" }));
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Email"), "ana@example.com");
    await userEvent.click(screen.getByRole("button", { name: "send reset link" }));
    expect(api.requestReset).toHaveBeenCalledWith("ana@example.com");
    expect(await screen.findByRole("status")).toHaveTextContent("reset link");
  });

  it("the reset link from the email lets you choose a new password", async () => {
    window.history.replaceState(null, "", "/?token=abc123");
    const api = fakeAuth();
    renderWindow(api);
    await userEvent.type(await screen.findByLabelText("New password"), "new-password-1");
    await userEvent.click(screen.getByRole("button", { name: "save password" }));
    expect(api.resetPassword).toHaveBeenCalledWith("abc123", "new-password-1");
    expect(await screen.findByRole("alert")).toHaveTextContent("Password saved");
    expect(window.location.search).toBe("");
  });

  it("Google button remembers a sign-in is on its way, then starts Google sign-in", async () => {
    const api = fakeAuth();
    renderWindow(api);
    await userEvent.click(await screen.findByRole("button", { name: "sign in with Google" }));
    expect(api.signInGoogle).toHaveBeenCalled();
    expect(readMeta().pending).toBe(true);
  });

  it("a device that never signed in doesn't contact the account service", () => {
    const api = fakeAuth(ANA);
    renderWindow(api);
    expect(api.getUser).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "sign in with Google" })).toBeInTheDocument();
  });

  it("first sign-in on a device with its own desk asks which desk to keep", async () => {
    localStorage.setItem("studylofi.theme", JSON.stringify("pink"));
    localStorage.setItem(META_KEY, JSON.stringify({ userId: null, pending: true, times: {} }));
    const r = memoryRemote({ doc: { "studylofi.theme": { v: "midnight", t: 5 } }, version: 1 });
    const { onReplaced } = renderWindow(fakeAuth(ANA), r.remote);
    await userEvent.click(await screen.findByRole("button", { name: "use my account's desk" }));
    expect(JSON.parse(localStorage.getItem("studylofi.theme")!)).toBe("midnight");
    expect(onReplaced).toHaveBeenCalled();
  });

  it("sign out and clear removes the synced desk from this device", async () => {
    signedInBefore();
    localStorage.setItem("studylofi.theme", JSON.stringify("pink"));
    localStorage.setItem("studylofi.windows", JSON.stringify({}));
    const { onReplaced } = renderWindow(fakeAuth(ANA));
    await userEvent.click(await screen.findByRole("button", { name: "sign out and clear this device" }));
    expect(await screen.findByRole("button", { name: "sign in with Google" })).toBeInTheDocument();
    expect(localStorage.getItem("studylofi.theme")).toBeNull();
    expect(localStorage.getItem("studylofi.windows")).not.toBeNull();
    expect(readMeta().userId).toBeNull();
    expect(onReplaced).toHaveBeenCalled();
  });

  it("plain sign out keeps the desk here", async () => {
    signedInBefore();
    localStorage.setItem("studylofi.theme", JSON.stringify("pink"));
    renderWindow(fakeAuth(ANA));
    await userEvent.click(await screen.findByRole("button", { name: "sign out" }));
    expect(await screen.findByRole("button", { name: "sign in with Google" })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("studylofi.theme")!)).toBe("pink");
  });

  it("delete my account asks first, then deletes and leaves a local desk", async () => {
    signedInBefore();
    localStorage.setItem("studylofi.theme", JSON.stringify("pink"));
    const api = fakeAuth(ANA);
    renderWindow(api);
    await userEvent.click(await screen.findByRole("button", { name: "delete my account" }));
    expect(api.deleteAccount).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "yes, delete my account" }));
    expect(api.deleteAccount).toHaveBeenCalled();
    expect(await screen.findByRole("button", { name: "sign in with Google" })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("studylofi.theme")!)).toBe("pink");
    expect(readMeta().userId).toBeNull();
  });

  it("delete can also clear this device; cancel keeps everything", async () => {
    signedInBefore();
    localStorage.setItem("studylofi.theme", JSON.stringify("pink"));
    const api = fakeAuth(ANA);
    const { onReplaced } = renderWindow(api);
    await userEvent.click(await screen.findByRole("button", { name: "delete my account" }));
    await userEvent.click(screen.getByRole("button", { name: "cancel" }));
    expect(api.deleteAccount).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "delete my account" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "also clear this device" }));
    await userEvent.click(screen.getByRole("button", { name: "yes, delete my account" }));
    expect(await screen.findByRole("button", { name: "sign in with Google" })).toBeInTheDocument();
    expect(localStorage.getItem("studylofi.theme")).toBeNull();
    expect(onReplaced).toHaveBeenCalled();
  });

  it("if deleting fails, you stay signed in and see why", async () => {
    signedInBefore();
    const api = fakeAuth(ANA);
    api.deleteAccount = vi.fn(async () => "permission denied for function delete_my_account");
    renderWindow(api);
    await userEvent.click(await screen.findByRole("button", { name: "delete my account" }));
    await userEvent.click(screen.getByRole("button", { name: "yes, delete my account" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("permission denied");
    expect(screen.getByText("Ana")).toBeInTheDocument();
  });

  it("says so when the account can't be reached", async () => {
    signedInBefore();
    const r = memoryRemote();
    r.remote.pull = () => Promise.reject(new Error("offline"));
    renderWindow(fakeAuth(ANA), r.remote);
    expect(await screen.findByText(/can't reach your account/)).toBeInTheDocument();
  });
});
