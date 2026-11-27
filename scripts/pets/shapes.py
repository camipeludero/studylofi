"""
Pet sprite generator: each pet is built from simple shaded shapes, posed, rasterized to 32x24,
then outlined. Shared shape tools + the frog. See build.py.

Palette keys (per species): b base, l light, d dark (main fur/skin); t/u/s the second color
(belly, tan, white), p pink, n nose, e eye, h eye glint, o outline, k far legs.
"""
import math

W, H = 32, 24
GROUND = 21  # lowest row a foot can use (outline goes under it)


class Canvas:
    def __init__(self):
        self.g = [[None] * W for _ in range(H)]

    def put(self, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < W and 0 <= y < H:
            self.g[y][x] = c

    def get(self, x, y):
        return self.g[y][x] if 0 <= x < W and 0 <= y < H else None


def shade(nx, ny, tones):
    """tones = (light, base, dark); light comes from the top left."""
    light, base, dark = tones
    dot = -0.55 * nx - 0.85 * ny
    if dot > 0.42:
        return light
    if dot < -0.38:
        return dark
    return base


def ellipse(cv, cx, cy, rx, ry, tones, flat=False, angle=0.0):
    ca, sa = math.cos(angle), math.sin(angle)
    for y in range(H):
        for x in range(W):
            px, py = x + 0.5 - cx, y + 0.5 - cy
            nx = (px * ca + py * sa) / rx
            ny = (-px * sa + py * ca) / ry
            if nx * nx + ny * ny <= 1.0:
                cv.put(x, y, tones[1] if flat else shade(nx, ny, tones))


def rect(cv, x0, y0, x1, y1, tones):
    """inclusive; left column lit, right column shaded (legs)."""
    for y in range(int(y0), int(y1) + 1):
        for x in range(int(x0), int(x1) + 1):
            c = tones[1]
            if x == int(x1) and x1 > x0:
                c = tones[2]
            cv.put(x, y, c)


def tri(cv, pts, c):
    (x0, y0), (x1, y1), (x2, y2) = pts
    for y in range(H):
        for x in range(W):
            px, py = x + 0.5, y + 0.5
            d1 = (px - x1) * (y0 - y1) - (x0 - x1) * (py - y1)
            d2 = (px - x2) * (y1 - y2) - (x1 - x2) * (py - y2)
            d3 = (px - x0) * (y2 - y0) - (x2 - x0) * (py - y0)
            neg = d1 < 0 or d2 < 0 or d3 < 0
            pos = d1 > 0 or d2 > 0 or d3 > 0
            if not (neg and pos):
                cv.put(x, y, c)


def eye(cv, x, y):
    cv.put(x, y, "e")
    cv.put(x + 1, y, "h")
    cv.put(x, y + 1, "e")
    cv.put(x + 1, y + 1, "e")


def outline(cv):
    out = [row[:] for row in cv.g]
    for y in range(H):
        for x in range(W):
            if cv.g[y][x] is None and any(
                cv.get(x + dx, y + dy) not in (None, "o")
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
            ):
                out[y][x] = "o"
    cv.g = out


def rows(cv):
    return ["".join(c or "." for c in row) for row in cv.g]


MAIN = ("l", "b", "d")
SECOND = ("u", "t", "s")
FAR = ("k", "k", "k")

# ---------------------------------------------------------------- frog (sits by default)


def frog(pose, frame):
    cv = Canvas()
    dy = {"happy": -4, "walk": -2 if frame == 1 else 0}.get(pose, 0)
    flat = pose == "sleep"
    by = 16 + dy + (1 if flat else 0)
    # far hind leg, body, near hind leg
    if pose in ("walk", "happy") and (frame == 1 or pose == "happy"):
        ellipse(cv, 7, by + 4, 4.5, 1.4, FAR)  # legs stretched back in the air
    ellipse(cv, 15, by, 8, 5 if not flat else 4, MAIN)
    ellipse(cv, 16, by + 3, 5, 1.8, SECOND, flat=True)  # pale belly
    if not (pose in ("walk", "happy") and (frame == 1 or pose == "happy")):
        ellipse(cv, 10, by + 3, 4, 2.6, MAIN)  # folded hind leg
        ellipse(cv, 8, GROUND - 0.4, 3.2, 1, MAIN, flat=True)
    else:
        ellipse(cv, 6, by + 3, 4.5, 1.3, MAIN)
    rect(cv, 20, by + 2, 21, GROUND + dy if pose != "happy" else by + 5, MAIN)  # front leg
    # head + eye bump
    head_y = by - 2 + (1 if pose == "eat" else 0)
    ellipse(cv, 21, head_y, 6, 4, MAIN)
    ellipse(cv, 22, head_y - 4, 2.6, 2.4, MAIN)
    cv.put(25, head_y + 1, "m")
    cv.put(24, head_y + 1, "m")
    cv.put(23, head_y + 1, "m")
    for x in range(3):
        cv.put(16 + x * 3, by - 3, "d")  # spots
    cv.put(13, by - 1, "d")
    eye(cv, 22, head_y - 5)
    cv.put(25, head_y - 1, "p")  # cheek
    if pose == "eat":
        for x in range(26, 31):
            cv.put(x, head_y + 2, "p")  # tongue catching a fly
        cv.put(31, head_y + 1, "n")
    outline(cv)
    return rows(cv)


PALETTES = {
    "frog": {"o": "#26331f", "b": "#8cc063", "l": "#b4dc84", "d": "#5f9443", "k": "#4f7e38",
             "t": "#e3eba4", "u": "#f0f4c6", "s": "#c8d48a", "p": "#f2a7b0", "e": "#1d2418", "h": "#ffffff",
             "m": "#3f5f2c", "n": "#3a3a3a"},
}
