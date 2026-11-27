/**
 * Pure desktop life. Positions are px from the left edge of the floor (the top of the taskbar).
 * Pets idle, stroll, sit, chase a kicked ball, eat from a filled bowl and go home to sleep.
 * Clicks on toys set goals; finished goals come back as events that change the pet's needs.
 */
export type Action = "idle" | "walk" | "chase" | "sit" | "eat" | "home" | "nap";
export type Goal = "bowl" | "ball" | "cushion";

export type Roamer = {
  x: number;
  dir: 1 | -1;
  action: Action;
  /** where a walk/chase is heading */
  target: number;
  /** ms left in the current idle / sit / eat */
  wait: number;
  /** a toy someone clicked for this pet */
  goal?: Goal;
  /** the meal (pet.fedAt) already walked to */
  ate?: number;
};

export type World = {
  pets: Record<string, Roamer>;
  ball: { x: number; vx: number };
  bowlFull: boolean;
};

export type PetView = { id: string; asleep: boolean; full: number; w: number; fedAt?: number };
export type Floor = {
  width: number;
  pets: PetView[];
  /** left edge of owned items; the pet's own width is centred on them */
  house?: { x: number; w: number };
  cushion?: { x: number; w: number };
  bowl?: { x: number; w: number };
  ball: boolean;
};
export type Event = { id: string; kind: "ate" | "played" | "rested" };

const SPEED = 45; // px per second
const CHASE = 90;
const ARRIVED = 2;
const BALL_W = 28;

export const startWorld = (width: number): World => ({ pets: {}, ball: { x: width * 0.5, vx: 0 }, bowlFull: false });
const newRoamer = (width: number, i: number, fedAt?: number): Roamer => ({
  x: width * (0.3 + 0.15 * i),
  dir: i % 2 ? -1 : 1,
  action: "idle",
  target: 0,
  wait: 800 + i * 700,
  ate: fedAt,
});

const clampX = (x: number, w: number, f: Floor) => Math.max(0, Math.min(f.width - w, x));
const centre = (item: { x: number; w: number }, w: number) => item.x + (item.w - w) / 2;

function moveTo(r: Roamer, target: number, speed: number, dt: number) {
  const dx = target - r.x;
  const step = Math.min(Math.abs(dx), (speed * dt) / 1000);
  return { x: r.x + Math.sign(dx) * step, dir: (dx === 0 ? r.dir : dx > 0 ? 1 : -1) as 1 | -1, arrived: Math.abs(dx) - step <= ARRIVED };
}

/** Clicking a toy: the closest awake pet (hungriest for food) takes it on. */
export function clickToy(world: World, f: Floor, toy: Goal, random = Math.random): World {
  let next = world;
  if (toy === "bowl") next = { ...world, bowlFull: true };
  if (toy === "ball") {
    const dir = world.ball.x < f.width / 2 ? 1 : -1;
    next = { ...world, ball: { ...world.ball, vx: dir * (220 + random() * 160) } };
  }
  const awake = f.pets.filter((p) => !p.asleep && next.pets[p.id]);
  if (!awake.length) return next;
  const spot = toy === "ball" ? next.ball.x : toy === "bowl" ? f.bowl?.x : f.cushion?.x;
  const pick =
    toy === "bowl"
      ? [...awake].sort((a, b) => a.full - b.full)[0]!
      : [...awake].sort((a, b) => Math.abs(next.pets[a.id]!.x - (spot ?? 0)) - Math.abs(next.pets[b.id]!.x - (spot ?? 0)))[0]!;
  return { ...next, pets: { ...next.pets, [pick.id]: { ...next.pets[pick.id]!, goal: toy, action: "idle", wait: 0 } } };
}

function stepBall(ball: World["ball"], f: Floor, dt: number) {
  if (ball.vx === 0) return ball;
  let x = ball.x + (ball.vx * dt) / 1000;
  let vx = ball.vx * Math.pow(0.35, dt / 1000);
  if (x < 0) [x, vx] = [0, -vx];
  if (x > f.width - BALL_W) [x, vx] = [f.width - BALL_W, -vx];
  return { x, vx: Math.abs(vx) < 8 ? 0 : vx };
}

/** Something new to do after idling. */
function wander(r: Roamer, p: PetView, f: Floor, world: World, random: () => number): Roamer {
  const roll = random();
  if (f.ball && roll < 0.2) return { ...r, action: "chase", target: clampX(world.ball.x + BALL_W / 2 - p.w / 2, p.w, f) };
  if (f.cushion && roll < 0.35) return { ...r, action: "walk", target: clampX(centre(f.cushion, p.w), p.w, f), wait: -1 };
  if (roll < 0.8) return { ...r, action: "walk", target: clampX(random() * f.width, p.w, f) };
  return { ...r, action: "idle", wait: 1500 + random() * 3000 };
}

function stepPet(r: Roamer, p: PetView, f: Floor, world: World, dt: number, random: () => number, events: Event[], ball: { kick?: number }): Roamer {
  r = { ...r, x: clampX(r.x, p.w, f) };
  const walk = (target: number, speed: number) => {
    const m = moveTo(r, clampX(target, p.w, f), speed, dt);
    return { m, r: { ...r, x: m.x, dir: m.dir } };
  };

  // bedtime: walk home if there is one, otherwise nap where you are
  if (p.asleep) {
    if (!f.house) return { ...r, action: "nap", goal: undefined };
    if (r.action === "home") return r;
    const { m, r: moved } = walk(centre(f.house, p.w), SPEED);
    return { ...moved, action: m.arrived ? "home" : "walk", goal: undefined };
  }
  if (r.action === "home" || r.action === "nap") return { ...r, action: "idle", wait: 1200 };

  // food: a filled bowl (for the pet sent there) or a meal given from the window
  const meal = p.fedAt !== undefined && p.fedAt !== r.ate;
  if (f.bowl && r.action !== "eat" && ((r.goal === "bowl" && world.bowlFull) || meal)) {
    const { m, r: moved } = walk(centre(f.bowl, p.w), SPEED * 1.4);
    if (!m.arrived) return { ...moved, action: "walk" };
    return { ...moved, action: "eat", wait: 2500, ate: p.fedAt };
  }
  if (r.action === "eat") {
    const wait = r.wait - dt;
    if (wait > 0) return { ...r, wait };
    if (r.goal === "bowl") events.push({ id: p.id, kind: "ate" });
    return { ...r, action: "idle", wait: 1000, goal: undefined };
  }

  // a kicked ball: run after it, and kick it again on arrival
  if (r.goal === "ball" || r.action === "chase") {
    const target = world.ball.x + BALL_W / 2 - p.w / 2;
    const { m, r: moved } = walk(target, CHASE);
    if (r.goal === "ball") moved.target = target;
    if (!m.arrived || Math.abs(world.ball.vx) > 40) return { ...moved, action: "chase" };
    if (r.goal === "ball") events.push({ id: p.id, kind: "played" });
    ball.kick = m.dir * (60 + random() * 120);
    return { ...moved, action: "idle", wait: 900, goal: undefined };
  }

  // the cushion: go sit on it
  if (r.goal === "cushion" && f.cushion) {
    const { m, r: moved } = walk(centre(f.cushion, p.w), SPEED);
    if (!m.arrived) return { ...moved, action: "walk" };
    return { ...moved, action: "sit", wait: 6000, goal: undefined, target: -2 };
  }

  switch (r.action) {
    case "walk": {
      const { m, r: moved } = walk(r.target, SPEED);
      if (!m.arrived) return moved;
      // walks with wait -1 end on the cushion
      if (r.wait === -1) return { ...moved, action: "sit", wait: 5000 + random() * 4000 };
      return { ...moved, action: "idle", wait: 1000 + random() * 3000 };
    }
    case "idle":
    case "sit": {
      const wait = r.wait - dt;
      if (wait > 0) return { ...r, wait };
      // a sit someone asked for (target -2) counts as a rest
      if (r.action === "sit" && r.target === -2) events.push({ id: p.id, kind: "rested" });
      return wander({ ...r, wait: 0, target: 0 }, p, f, world, random);
    }
    default:
      return r;
  }
}

export function stepWorld(world: World, f: Floor, dt: number, random = Math.random): { world: World; events: Event[] } {
  const events: Event[] = [];
  const kick: { kick?: number } = {};
  const pets: Record<string, Roamer> = {};
  f.pets.forEach((p, i) => {
    pets[p.id] = stepPet(world.pets[p.id] ?? newRoamer(f.width, i, p.fedAt), p, f, world, dt, random, events, kick);
  });
  let ball = stepBall({ ...world.ball, x: Math.max(0, Math.min(f.width - BALL_W, world.ball.x)) }, f, dt);
  if (kick.kick) ball = { ...ball, vx: kick.kick * 2 };
  const bowlFull = world.bowlFull && !events.some((e) => e.kind === "ate");
  return { world: { pets, ball, bowlFull }, events };
}

