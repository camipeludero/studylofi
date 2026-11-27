import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveStream } from "./radioBrowser";

const reply = (body: unknown, ok = true) => Promise.resolve({ ok, json: () => Promise.resolve(body) } as Response);

describe("resolveStream", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns the station's https stream from /json/url/{uuid}", async () => {
    const fetchMock = vi.fn(() => reply({ ok: true, url: "https://ice.example/stream.mp3" }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(resolveStream("abc")).resolves.toBe("https://ice.example/stream.mp3");
    expect(fetchMock).toHaveBeenCalledWith("https://de1.api.radio-browser.info/json/url/abc", expect.anything());
  });

  it("falls back to the next mirror when one fails", async () => {
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() => Promise.reject(new TypeError("network")))
      .mockImplementationOnce(() => reply({}, false))
      .mockImplementationOnce(() => reply({ url: "https://ok.example/s" }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(resolveStream("abc")).resolves.toBe("https://ok.example/s");
    expect(fetchMock.mock.calls.map((c) => c[0])).toEqual([
      "https://de1.api.radio-browser.info/json/url/abc",
      "https://fi1.api.radio-browser.info/json/url/abc",
      "https://nl1.api.radio-browser.info/json/url/abc",
    ]);
  });

  it("rejects http-only streams (blocked on an https site)", async () => {
    vi.stubGlobal("fetch", vi.fn(() => reply({ url: "http://insecure.example/s" })));
    await expect(resolveStream("abc")).rejects.toThrow("only streams over http");
  });

  it("explains when the directory can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new TypeError("offline"))));
    await expect(resolveStream("abc")).rejects.toThrow("Couldn't reach the radio directory");
  });
});
