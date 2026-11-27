import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.doUnmock("@/sync/neon");
  vi.resetModules();
});

describe("Start menu Account entry", () => {
  it.each([true, false])("is there only when accounts are set up (configured: %s)", async (configured) => {
    vi.resetModules();
    vi.doMock("@/sync/neon", () => ({ neonConfigured: configured, getClient: () => Promise.reject(new Error("off")) }));
    const { WIDGETS } = await import("./widgets");
    const account = WIDGETS.find((w) => w.id === "account");
    expect(Boolean(account)).toBe(configured);
    if (account) expect(account.menu).toBe("top");
  });
});
