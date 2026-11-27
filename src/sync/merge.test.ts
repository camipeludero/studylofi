import { describe, expect, it } from "vitest";
import { merge } from "./merge";

describe("merge", () => {
  it("takes the newer change for each key", () => {
    const local = { a: { v: "laptop", t: 200 }, b: { v: 1, t: 100 } };
    const remote = { a: { v: "phone", t: 100 }, b: { v: 2, t: 300 } };
    const r = merge(local, remote);
    expect(r.merged).toEqual({ a: { v: "laptop", t: 200 }, b: { v: 2, t: 300 } });
    expect(r.toApply).toEqual(["b"]);
    expect(r.pushNeeded).toBe(true);
  });

  it("keeps keys that only one side has", () => {
    const r = merge({ mine: { v: true, t: 5 } }, { theirs: { v: false, t: 5 } });
    expect(r.merged).toEqual({ mine: { v: true, t: 5 }, theirs: { v: false, t: 5 } });
    expect(r.toApply).toEqual(["theirs"]);
    expect(r.pushNeeded).toBe(true);
  });

  it("on a tie the account wins, and identical values need nothing", () => {
    expect(merge({ a: { v: 1, t: 9 } }, { a: { v: 2, t: 9 } }).toApply).toEqual(["a"]);
    const same = merge({ a: { v: [1, 2], t: 9 } }, { a: { v: [1, 2], t: 9 } });
    expect(same.toApply).toEqual([]);
    expect(same.pushNeeded).toBe(false);
  });

  it("values of unknown age (t = 0) lose to anything the account has", () => {
    const r = merge({ a: { v: "old", t: 0 } }, { a: { v: "saved", t: 1 } });
    expect(r.merged.a).toEqual({ v: "saved", t: 1 });
    expect(r.pushNeeded).toBe(false);
  });

  it("an empty account takes everything from this device", () => {
    const r = merge({ a: { v: 1, t: 0 } }, {});
    expect(r.merged).toEqual({ a: { v: 1, t: 0 } });
    expect(r.pushNeeded).toBe(true);
    expect(r.toApply).toEqual([]);
  });
});
