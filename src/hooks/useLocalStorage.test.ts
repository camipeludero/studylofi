import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useLocalStorage } from "./useLocalStorage";

describe("useLocalStorage", () => {
  it("uses the fallback when nothing is stored", () => {
    const { result } = renderHook(() => useLocalStorage("k", ["demo"]));
    expect(result.current[0]).toEqual(["demo"]);
  });

  it("reads stored value instead of fallback, even an empty one", () => {
    localStorage.setItem("k", "[]");
    const { result } = renderHook(() => useLocalStorage("k", ["demo"]));
    expect(result.current[0]).toEqual([]);
  });

  it("does not overwrite stored data on mount", () => {
    localStorage.setItem("k", '["saved"]');
    renderHook(() => useLocalStorage("k", ["demo"]));
    expect(localStorage.getItem("k")).toBe('["saved"]');
  });

  it("persists updates", () => {
    const { result } = renderHook(() => useLocalStorage("k", 1));
    act(() => result.current[1](2));
    expect(localStorage.getItem("k")).toBe("2");
  });

  it("falls back on corrupt JSON", () => {
    localStorage.setItem("k", "{nope");
    const { result } = renderHook(() => useLocalStorage("k", 5));
    expect(result.current[0]).toBe(5);
  });
});

describe("useLocalStorage sync", () => {
  it("keeps two instances with the same key in sync", () => {
    const a = renderHook(() => useLocalStorage("shared", 1));
    const b = renderHook(() => useLocalStorage("shared", 1));
    act(() => a.result.current[1](5));
    expect(b.result.current[0]).toBe(5);
    act(() => b.result.current[1](7));
    expect(a.result.current[0]).toBe(7);
  });

  it("ignores other keys", () => {
    const a = renderHook(() => useLocalStorage("one", "x"));
    const b = renderHook(() => useLocalStorage("two", "y"));
    act(() => a.result.current[1]("z"));
    expect(b.result.current[0]).toBe("y");
  });

  it("follows changes from other tabs", () => {
    const a = renderHook(() => useLocalStorage("tabbed", 1));
    act(() => {
      localStorage.setItem("tabbed", "9");
      window.dispatchEvent(new StorageEvent("storage", { key: "tabbed" }));
    });
    expect(a.result.current[0]).toBe(9);
  });
});
