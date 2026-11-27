import { describe, expect, it } from "vitest";
import { adopt, catchUp, cuddle, daysOld, feed, isPet, moodOf, play, rest, stageOf, toggleSleep, type Pet } from "./petLogic";
import { PET_ART } from "./petArt";
import { SPECIES } from "./sprites";

const HOUR = 3_600_000;
const T0 = 1_000_000;
const pet = (over: Partial<Pet> = {}): Pet => ({ ...adopt("frog", "pickle", T0), ...over });
const withStats = (full: number, happy: number, energy: number, over: Partial<Pet> = {}) => pet({ stats: { full, happy, energy }, ...over });

describe("pet logic", () => {
  it("adopts with a trimmed name, falling back to the species", () => {
    expect(adopt("cat", "  pumpkin  ", T0).name).toBe("pumpkin");
    expect(adopt("dog", "   ", T0).name).toBe("dog");
  });

  it("needs drift with time while awake; sleep restores energy and wakes when rested", () => {
    const later = catchUp(pet(), T0 + 2 * HOUR);
    expect(later.stats.full).toBeLessThan(80);
    expect(later.stats.energy).toBeLessThan(80);
    const sleeper = catchUp(withStats(80, 80, 50, { asleep: true }), T0 + HOUR);
    expect(sleeper.stats.energy).toBeGreaterThan(50);
    expect(sleeper.asleep).toBe(true);
    expect(catchUp(withStats(80, 80, 50, { asleep: true }), T0 + 3 * HOUR).asleep).toBe(false);
  });

  it("caps time away so a long absence doesn't empty everything", () => {
    const week = catchUp(pet(), T0 + 24 * 7 * HOUR);
    expect(week.stats).toEqual(catchUp(pet(), T0 + 24 * HOUR).stats);
  });

  it("ignores time going backwards", () => {
    const p = pet();
    expect(catchUp(p, T0 - HOUR)).toBe(p);
  });

  it("moods follow the lowest need", () => {
    expect(moodOf(withStats(20, 90, 90))).toBe("hungry");
    expect(moodOf(withStats(90, 90, 10))).toBe("sleepy");
    expect(moodOf(withStats(90, 20, 90))).toBe("sad");
    expect(moodOf(withStats(90, 90, 90))).toBe("happy");
    expect(moodOf(withStats(60, 60, 60))).toBe("ok");
    expect(moodOf(withStats(20, 20, 20, { asleep: true }))).toBe("sleeping");
  });

  it("feeding, playing and petting change the needs; full or tired pets say no", () => {
    expect(feed(withStats(40, 50, 50)).pet.stats.full).toBe(65);
    expect(feed(withStats(98, 50, 50)).say).toMatch(/full/);
    const played = play(withStats(50, 50, 50)).pet.stats;
    expect(played).toEqual({ full: 46, happy: 68, energy: 40 });
    expect(play(withStats(50, 50, 10)).say).toMatch(/too tired/);
    expect(cuddle(withStats(50, 50, 50)).pet.stats.happy).toBe(56);
    expect(feed(withStats(98, 100, 100)).pet.stats.full).toBe(98);
  });

  it("sleeping pets can't eat or play", () => {
    const asleep = toggleSleep(pet()).pet;
    expect(asleep.asleep).toBe(true);
    expect(feed(asleep).pet).toBe(asleep);
    expect(play(asleep).pet).toBe(asleep);
    expect(toggleSleep(asleep).pet.asleep).toBe(false);
  });

  it("validates saved pets", () => {
    expect(isPet(pet())).toBe(true);
    expect(isPet({ ...pet(), species: "dragon" })).toBe(false);
    expect(isPet({ ...pet(), stats: { full: 1 } })).toBe(false);
    expect(isPet(null)).toBe(false);
  });

  it("counts days since adoption", () => {
    expect(daysOld(pet(), T0 + 25 * HOUR)).toBe(1);
  });

  it("every pet has every pose at one size, using only its palette (and each coat), with eyes", () => {
    for (const s of SPECIES) {
      const art = PET_ART[s];
      const frames = [art.poses.idle, ...art.poses.walk, art.poses.sit, art.poses.sleep, art.poses.eat, art.poses.happy];
      expect(art.poses.walk).toHaveLength(2);
      const [w, h] = [art.poses.idle[0]!.length, art.poses.idle.length];
      for (const pal of [art.palette, ...Object.values(art.coats ?? {})])
        for (const rows of frames) {
          expect(rows).toHaveLength(h);
          for (const r of rows) {
            expect(r).toHaveLength(w);
            for (const ch of r) if (ch !== ".") expect(pal[ch], `${s} "${ch}"`).toBeDefined();
          }
          expect(rows.join("")).toContain("e");
        }
    }
  });

  it("adopting can pick a coat", () => {
    expect(adopt("cat", "pumpkin", T0, "calico").coat).toBe("calico");
    expect(adopt("frog", "pickle", T0)).not.toHaveProperty("coat");
  });

  it("a rest on the cushion restores energy", () => {
    expect(rest(withStats(50, 50, 40)).pet.stats.energy).toBe(50);
  });

  it("care earns xp; pets grow from baby to kid to grown", () => {
    let p = withStats(10, 50, 100);
    expect(stageOf(p)).toMatchObject({ stage: "baby", next: 40 });
    for (let i = 0; i < 10; i++) p = feed({ ...p, stats: { ...p.stats, full: 10 } }).pet;
    expect(p.xp).toBe(40);
    expect(stageOf(p).stage).toBe("kid");
    expect(stageOf({ ...p, xp: 500 })).toMatchObject({ stage: "grown", next: null });
  });

  it("cuddles stop giving xp once happiness is full", () => {
    expect(cuddle(withStats(50, 100, 50)).pet.xp ?? 0).toBe(0);
    expect(cuddle(withStats(50, 50, 50)).pet.xp).toBe(1);
  });

  it("feeding records the meal time", () => {
    expect(feed(withStats(40, 50, 50)).pet.fedAt).toBe(T0);
  });
});
