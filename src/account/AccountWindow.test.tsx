import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import AccountWindow from "./AccountWindow";
import type { AuthApi, User } from "./authApi";

const ANA: User = { name: "Ana", email: "ana@example.com" };

/** In-memory stand-in for Neon Auth (the network boundary). */
function fakeAuth(start: User | null = null) {
  let user = start;
  const api: AuthApi = {
    getUser: vi.fn(async () => user),
    signInGoogle: vi.fn(async () => null),
    signInEmail: vi.fn(async (email: string, password: string) => {
      if (password !== "correct-horse") return "Invalid email or password";
      user = { name: "Ana", email };
      return null;
    }),
    signUpEmail: vi.fn(async () => null),
    requestReset: vi.fn(async () => null),
    resetPassword: vi.fn(async () => null),
    signOut: vi.fn(async () => {
      user = null;
    }),
  };
  return api;
}

afterEach(() => window.history.replaceState(null, "", "/"));

describe("<AccountWindow />", () => {
  it("signs in with email and shows who is signed in", async () => {
    const api = fakeAuth();
    render(<AccountWindow api={api} />);
    await userEvent.type(await screen.findByLabelText("Email"), "ana@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "correct-horse");
    await userEvent.click(screen.getByRole("button", { name: "sign in" }));
    expect(await screen.findByText("Ana")).toBeInTheDocument();
    expect(screen.getByText("ana@example.com")).toBeInTheDocument();
  });

  it("shows the error when the password is wrong", async () => {
    render(<AccountWindow api={fakeAuth()} />);
    await userEvent.type(await screen.findByLabelText("Email"), "ana@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "wrong-password");
    await userEvent.click(screen.getByRole("button", { name: "sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password");
  });

  it("creating an account asks you to confirm your email", async () => {
    const api = fakeAuth();
    render(<AccountWindow api={api} />);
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
    render(<AccountWindow api={api} />);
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
    render(<AccountWindow api={api} />);
    await userEvent.type(await screen.findByLabelText("New password"), "new-password-1");
    await userEvent.click(screen.getByRole("button", { name: "save password" }));
    expect(api.resetPassword).toHaveBeenCalledWith("abc123", "new-password-1");
    expect(await screen.findByRole("alert")).toHaveTextContent("Password saved");
    expect(window.location.search).toBe("");
  });

  it("Google button starts Google sign-in", async () => {
    const api = fakeAuth();
    render(<AccountWindow api={api} />);
    await userEvent.click(await screen.findByRole("button", { name: "sign in with Google" }));
    expect(api.signInGoogle).toHaveBeenCalled();
  });

  it("signs out", async () => {
    render(<AccountWindow api={fakeAuth(ANA)} />);
    await userEvent.click(await screen.findByRole("button", { name: "sign out" }));
    expect(await screen.findByRole("button", { name: "sign in with Google" })).toBeInTheDocument();
  });

  it("says so when the account service can't be reached", async () => {
    const api = fakeAuth();
    api.getUser = vi.fn(async () => {
      throw new Error("offline");
    });
    render(<AccountWindow api={api} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Can't reach");
  });
});
