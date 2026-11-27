/**
 * Pure desktop wandering. Positions are px from the left edge of the floor (the top of the taskbar).
 * The pet idles, strolls, chases the ball, naps on the cushion and goes home to sleep.
 */
export type Action = "idle" | "walk" | "chase" | "sit" | "eat" | "home" | "nap";
export type Roam = {
  x: number;
  dir: 1 | -1;
  action: Action;
  /** where a walk/chase is heading */
  target: number;
  /** ms left in the current idle / sit / eat */
  wait: number;
  ballX: number;
  /** the meal (fedAt) already eaten */
  ate?: number;
};

export type Floor = {
  width: number;
  /** pet width in px */
  petW: number;
  asleep: boolean;
  /** x of owned items (left edge of where the pet should stand) */
  house?: number;
  cushion?: number;
  bowl?: number;
  ball: boolean;
  /** when the pet was last fed; a new meal sends it to its bowl */
  fedAt?: number;
};

const SPEED = 45; // px per second
const CHASE = 80;
const ARRIVED = 2;

export const startRoam = (width: number): Roam => ({ x: width * 0.4, dir: 1, action: "idle", target: 0, wait: 1500, ballX: width * 0.5 });

const clampX = (x: number, f: Floor) => Math.max(0, Math.min(f.width - f.petW, x));

function moveTo(r: Roam, target: number, speed: number, dt: number) {
  const dx = target - r.x;
  const step = Math.min(Math.abs(dx), (speed * dt) / 1000);
  return { x: r.x + Math.sign(dx) * step, dir: (dx === 0 ? r.dir : dx > 0 ? 1 : -1) as 1 | -1, arrived: Math.abs(dx) - step <= ARRIVED };
}

/** Something new to do after idling. */
function choose(r: Roam, f: Floor, random: () => number): Roam {
  const roll = random();
  if (f.ball && roll < 0.25) return { ...r, action: "chase", target: clampX(r.ballX - f.petW / 2, f) };
  if (f.cushion !== undefined && roll < 0.45) return { ...r, action: "walk", target: clampX(f.cushion, f), wait: -1 };
  if (roll < 0.8) return { ...r, action: "walk", target: clampX(random() * f.width, f) };
  return { ...r, action: "idle", wait: 1500 + random() * 3000 };
}

export function stepRoam(r: Roam, f: Floor, dt: number, random = Math.random): Roam {
  const x = clampX(r.x, f);
  const ballX = Math.max(0, Math.min(f.width - 20, r.ballX));
  r = { ...r, x, ballX };

  // bedtime: walk home if there is one, otherwise nap where you are
  if (f.asleep) {
    if (f.house === undefined) return { ...r, action: "nap" };
    if (r.action === "home") return r;
    const m = moveTo(r, clampX(f.house, f), SPEED, dt);
    return { ...r, x: m.x, dir: m.dir, action: m.arrived ? "home" : "walk", target: f.house };
  }
  if (r.action === "home" || r.action === "nap") return { ...r, action: "idle", wait: 1200 };

  // dinner time
  if (f.fedAt !== undefined && f.fedAt !== r.ate && f.bowl !== undefined) {
    const m = moveTo(r, clampX(f.bowl, f), SPEED * 1.4, dt);
    return m.arrived
      ? { ...r, x: m.x, dir: m.dir, action: "eat", wait: 2500, ate: f.fedAt }
      : { ...r, x: m.x, dir: m.dir, action: "walk", target: f.bowl };
  }

  switch (r.action) {
    case "walk":
    case "chase": {
      const m = moveTo(r, r.target, r.action === "chase" ? CHASE : SPEED, dt);
      const next = { ...r, x: m.x, dir: m.dir };
      if (!m.arrived) return next;
      if (r.action === "chase") {
        // kick the ball the way we were going
        return { ...next, action: "idle", wait: 800, ballX: Math.max(0, Math.min(f.width - 20, r.ballX + m.dir * (60 + random() * 120))) };
      }
      // walks with wait -1 end on the cushion
      if (r.wait === -1) return { ...next, action: "sit", wait: 5000 + random() * 4000 };
      return { ...next, action: "idle", wait: 1000 + random() * 3000 };
    }
    case "idle":
    case "sit":
    case "eat": {
      const wait = r.wait - dt;
      return wait > 0 ? { ...r, wait } : choose({ ...r, wait: 0 }, f, random);
    }
    default:
      return r;
  }
}
