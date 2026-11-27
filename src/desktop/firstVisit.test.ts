import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.doUnmock("@/sync/neon");
  vi.resetModules();
});

describe("first visit layout", () => {
  it.each([true, false])("opens account.exe on top only when accounts are set up (configured: %s)", async (configured) => {
    vi.resetModules();
    vi.doMock("@/sync/neon", () => ({ neonConfigured: configured, getClient: () => Promise.reject(new Error("off")) }));
    const { DEFAULT_OPEN } = await import("./defaultLayout");
    expect(DEFAULT_OPEN.at(-1) === "account").toBe(configured);
    expect(DEFAULT_OPEN).toEqual(expect.arrayContaining(["video", "music", "todo", "pomodoro"]));
  });
});
