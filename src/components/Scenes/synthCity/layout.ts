/** Scene size (art pixels), 16:9. */
export const W = 320;
export const H = 180;
/** Screen row of the horizon (vanishing point), and the camera's focal length in pixels. */
export const HORIZON = 97;
export const F = 150;
/** Camera height above the street, and how fast it flies forward (world units/s). */
export const CAM_H = 62;
export const SPEED = 20;
/** City block size; buildings sit inside their block leaving streets between. */
export const CELL = 16;
/** Draw distance: closest and farthest building rows. */
export const NEAR = 3;
export const FAR = 600;

/** Screen x of world x at depth dz (camera on the x = 0 street). */
export const sx = (x: number, dz: number) => Math.round(W / 2 + (x * F) / dz);
/** Screen y of world height y at depth dz. */
export const sy = (y: number, dz: number) => Math.round(HORIZON + ((CAM_H - y) * F) / dz);

/** Sky, zenith to horizon: deep blue to violet. */
export const SKY = ["#1a02a6", "#2c01aa", "#4400ae", "#5a00c0", "#7000d0", "#8000dc", "#9010e0"] as const;
/** Sun, top to bottom: magenta to pale peach. */
export const SUN = ["#ff14ae", "#ff3cac", "#ff5eaa", "#ff7ea6", "#ff9ca4", "#ffbaa4", "#ffd2a8", "#fee4b0", "#ffeebe"] as const;
export const SUN_C = { x: 160, y: 80, r: 61 } as const;

/** Building faces by distance (near to far): navy fading into the blue haze. */
export const FRONT = ["#0a0c20", "#0d1027", "#11152f", "#151a3c", "#1a1f4c", "#20285e", "#262f74", "#2e388c", "#3640a2"] as const;
/** Lit sides and roofs, a step lighter than the front at the same distance. */
export const SIDE = ["#10132c", "#141838", "#191e46", "#1e2554", "#242c66", "#2b347a", "#323c90", "#3a46a6", "#4250b8"] as const;
/** Ground haze, horizon to bottom. */
export const GROUND = ["#3640a2", "#262f74", "#1a1f4c", "#11152f", "#0a0c20"] as const;

/** Window colours: near (bright) and far (dimmed by haze). */
export const WINDOWS = ["#ff6ad6", "#d4a8f6", "#a8eeff", "#ffd2b0", "#f6f0ff", "#ff4fa8"] as const;
export const WINDOWS_FAR = ["#b052c4", "#9a80d8", "#6ab0d8", "#b49ab8", "#a8a0e0", "#a04ab0"] as const;

export const C = { star: "#e8e0ff", starDim: "#8a70e0", glow: "#9a7ae0", glowHi: "#c4a0f0" } as const;

/** Skyline towers far beyond the city: silhouettes against the sun, with lit floor stripes. */
export const TOWER = { front: "#262a7e", side: "#3a42a8", rim: "#5a5cd0", stripe: "#8c6ad8", stripeHi: "#c8a0f4", dot: "#a8b4f0", sunFront: "#2c1a4c", sunSide: "#3c2260", sunRim: "#a03c8c", sunStripe: "#c04a9c" } as const;
