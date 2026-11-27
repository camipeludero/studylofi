import { afterEach, describe, expect, it, vi } from "vitest";
import { writeStorage } from "@/hooks/useLocalStorage";
import { applyLocal, readLocal, readMeta, watchLocal } from "./localDoc";

afterEach(() => localStorage.clear());

describe("local desk", () => {
  it("reads synced keys only, with their change times", () => {
    localStorage.setItem("studylofi.theme", JSON.stringify("pink"));
    localStorage.setItem("studylofi.windows", JSON.stringify({}));
    expect(readLocal()).toEqual({ "studylofi.theme": { v: "pink", t: 0 } });
  });

  it("stamps the time when a synced key changes, and ignores device-only keys", () => {
    vi.spyOn(Date, "now").mockReturnValue(1234);
    const onChange = vi.fn();
    const stop = watchLocal(onChange);
    writeStorage("studylofi.theme", "moss");
    writeStorage("studylofi.windows", {});
    stop();
    vi.restoreAllMocks();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(readMeta().times).toEqual({ "studylofi.theme": 1234 });
  });

  it("applying the account's values doesn't count as a local change", () => {
    const onChange = vi.fn();
    const stop = watchLocal(onChange);
    applyLocal({ "studylofi.theme": { v: "midnight", t: 50 } }, ["studylofi.theme"]);
    stop();
    expect(onChange).not.toHaveBeenCalled();
    expect(readLocal()).toEqual({ "studylofi.theme": { v: "midnight", t: 50 } });
  });
});
