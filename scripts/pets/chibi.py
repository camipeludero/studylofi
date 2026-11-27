"""The cat: chibi style (big head, 3/4 face, blush), built from shaded shapes, with coat colors."""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from shapes import Canvas, ellipse, rect, tri, outline, rows, W, H, GROUND, frog, PALETTES as FROG_PAL

MAIN = ("l", "b", "d")
WHITE = ("u", "t", "s")
FAR = ("k", "k", "k")
POSES = ["idle", "walk", "sit", "sleep", "eat", "happy"]


def face(cv, hx, hy, closed=False, two=True, blush=True, mouth=True):
    """3/4 face looking right: far eye, near eye, blush under each, tiny nose + mouth."""
    ex = [int(hx) + 1, int(hx) + 4] if two else [int(hx) + 3]
    for x in ex:
        if closed:
            cv.put(x, int(hy) + 1, "e")
        else:
            cv.put(x, int(hy), "e")
            cv.put(x, int(hy) + 1, "e")
    if not closed and two:
        cv.put(ex[1], int(hy), "h")  # glint on the near eye
    if blush:
        cv.put(ex[0] - 1, int(hy) + 2, "r")
        cv.put(ex[-1] + 1, int(hy) + 2, "r")
    if mouth:
        cv.put(int(hx) + 3, int(hy) + 2, "p")



def quad(sp, pose, frame):
    cv = Canvas()
    hop = -2 if pose == "happy" else 0
    bob = -1 if pose == "walk" and frame == 1 else 0
    dy = hop + bob
    P = SPECS[sp]
    bx, by, brx, bry = P["body"]
    hx, hy, hr = P["head"]
    lying, sitting = pose == "sleep", pose == "sit"
    hdx, hdy = {"eat": (1, 4), "sit": (-3, -1), "sleep": (-1, 4), "happy": (0, -1)}.get(pose, (0, 0))
    hx2, hy2 = hx + hdx, hy + hdy + dy
    by2 = by + dy + (2 if lying else 0)
    phase = (1 if frame == 0 else -1) if pose == "walk" else 0
    leg_top = by + bry - 2 + dy
    leg_bottom = GROUND + dy + (1 if pose == "happy" else 0)
    lx = P["legs"]  # back, front x

    P.get("tail", lambda *a: None)(cv, bx, by2 + (2 if sitting else 0), pose, frame)
    if sitting:
        # rear down, chest up: one tilted body, front legs straight
        ellipse(cv, bx + 1, by + 1.5, brx * 0.85, bry * 1.1, MAIN, angle=-0.55)
        ellipse(cv, bx - 2, GROUND - 1, brx * 0.55, 2, MAIN)  # haunch + foot
        rect(cv, lx[1] - 2, by + 1, lx[1] - 1, GROUND, P.get("socks", MAIN))
        ellipse(cv, bx + 3, by + 2, 2.6, 2.4, P.get("chest", MAIN), flat=True)
    else:
        if not lying:
            for x in (lx[0] - phase, lx[1] + phase):  # far legs
                rect(cv, x + 1, leg_top, x + 2, leg_bottom, FAR)
        ellipse(cv, bx, by2, brx, bry * (0.8 if lying else 1), MAIN)
        P.get("marks", lambda *a: None)(cv, bx, by2)
        if P.get("chest"):
            ellipse(cv, bx + brx - 2.5, by2 + 1, 2.4, bry - 1.5, P["chest"], flat=True)
        if not lying:
            for x in (lx[0] + phase, lx[1] - phase):  # near legs with socks/paws
                rect(cv, x, leg_top, x + 1, leg_bottom - 1, MAIN)
                rect(cv, x, leg_bottom, x + 1, leg_bottom, P.get("socks", MAIN))
        else:
            ellipse(cv, lx[1] + 2, GROUND - 0.5, 2.6, 1.1, P.get("socks", MAIN), flat=True)
    P["ears"](cv, hx2, hy2, hr, pose)
    ellipse(cv, hx2, hy2, hr, hr * 0.9, MAIN)
    P.get("head_marks", lambda *a: None)(cv, hx2, hy2, hr)
    if P.get("muzzle"):
        ellipse(cv, hx2 + 1.8, hy2 + hr * 0.45, 2.6, 1.6, P["muzzle"], flat=True)
    face(cv, hx2 - 1, hy2 - 0.5, closed=lying and pose == "sleep")
    outline(cv)
    return rows(cv)


# ------------------------------------------------------------- cat
def cat_ears(cv, hx, hy, r, pose):
    for x0 in (-r + 0.6, r - 4.4):
        tri(cv, [(hx + x0, hy - 1), (hx + x0 + 1.2, hy - r - 3.2), (hx + x0 + 3.6, hy - r + 0.2)], "b")
        cv.put(int(hx + x0 + 1.4), int(hy - r - 1), "p")


def cat_tail(cv, bx, by, pose, frame):
    if pose == "sleep":
        pts = [(bx - 7 + i * 1.5, by + 3.2) for i in range(6)]
    else:
        sway = (1 if frame else 0) if pose == "walk" else 0
        pts = [(bx - 7 - i * 0.5 + (sway if i > 3 else 0), by - 1 - i * 1.25) for i in range(7)]
    for x, y in pts:
        ellipse(cv, x, y, 1.3, 1.3, MAIN)


def cat_marks(cv, bx, by):
    for sx in (-4, -1, 2):
        for k in range(2):
            cv.put(int(bx) + sx, int(by) - 3 + k, "x")


def cat_head_marks(cv, hx, hy, r):
    for k in (-1, 1):
        cv.put(int(hx) + k, int(hy - r) + 1, "x")


# ------------------------------------------------------------- cat
def cat_ears(cv, hx, hy, r, pose):
    for x0 in (-r + 0.6, r - 4.4):
        tri(cv, [(hx + x0, hy - 1), (hx + x0 + 1.2, hy - r - 3.2), (hx + x0 + 3.6, hy - r + 0.2)], "b")
        cv.put(int(hx + x0 + 1.4), int(hy - r - 1), "p")


def cat_tail(cv, bx, by, pose, frame):
    if pose == "sleep":
        pts = [(bx - 7 + i * 1.5, by + 3.2) for i in range(6)]
    else:
        sway = (1 if frame else 0) if pose == "walk" else 0
        pts = [(bx - 7 - i * 0.5 + (sway if i > 3 else 0), by - 1 - i * 1.25) for i in range(7)]
    for x, y in pts:
        ellipse(cv, x, y, 1.3, 1.3, MAIN)


def cat_marks(cv, bx, by):
    for sx in (-4, -1, 2):
        for k in range(2):
            cv.put(int(bx) + sx, int(by) - 3 + k, "x")


def cat_head_marks(cv, hx, hy, r):
    for k in (-1, 1):
        cv.put(int(hx) + k, int(hy - r) + 1, "x")


# ------------------------------------------------------------- dog (shiba-style)
def dog_ears(cv, hx, hy, r, pose):
    for x0 in (-r + 1.0, r - 4.0):
        tri(cv, [(hx + x0, hy - 2), (hx + x0 + 1.5, hy - r - 2.4), (hx + x0 + 3.2, hy - r + 0.4)], "b")
        cv.put(int(hx + x0 + 1.6), int(hy - r - 0.4), "p")


def dog_tail(cv, bx, by, pose, frame):
    if pose == "sleep":
        ellipse(cv, bx - 6, by + 1.5, 2.4, 1.6, MAIN)
        return
    wag = (1 if frame else 0) if pose in ("walk", "happy") else 0
    ellipse(cv, bx - 6 + wag, by - 4, 2.6, 2.6, MAIN)  # curled tail over the back
    ellipse(cv, bx - 5.6 + wag, by - 3.6, 1.1, 1.1, WHITE, flat=True)


def dog_extra(cv, hx, hy, pose):
    for x in range(int(hx) - 3, int(hx) + 3):  # collar
        cv.put(x, int(hy) + 5, "q")
    cv.put(int(hx) + 1, int(hy) + 6, "c")  # tag


def dog_head_marks(cv, hx, hy, r):
    cv.put(int(hx), int(hy) - 2, "x")  # eyebrow dots (black & tan coats)
    cv.put(int(hx) + 3, int(hy) - 2, "x")


# ------------------------------------------------------------- bunny
def bunny_ears(cv, hx, hy, r, pose):
    if pose in ("sleep", "eat"):
        ellipse(cv, hx - 4, hy - 2, 4.4, 1.5, MAIN)
        ellipse(cv, hx - 4, hy - 2, 3, 0.55, ("p", "p", "p"), flat=True)
        return
    up = 1 if pose == "happy" else 0
    for ex in (hx - 2, hx + 1.6):
        ellipse(cv, ex, hy - r - 2.5 - up * 0.5, 1.6, 3.6 + up * 0.5, MAIN)
        ellipse(cv, ex + 0.1, hy - r - 2.3 - up * 0.5, 0.6, 2.6, ("p", "p", "p"), flat=True)


def bunny_tail(cv, bx, by, pose, frame):
    ellipse(cv, bx - 6.5, by - 1, 2, 2, WHITE)


# ------------------------------------------------------------- capybara
def capy_ears(cv, hx, hy, r, pose):
    for ex in (hx - 2.5, hx + 1):
        ellipse(cv, ex, hy - r + 0.2, 1.3, 1.3, ("d", "d", "d"), flat=True)


def capy_extra(cv, hx, hy, pose):
    ellipse(cv, hx + 4.8, hy + 1.6, 1.8, 2.2, ("x", "x", "x"))  # big dark snout
    cv.put(int(hx) + 6, int(hy) + 1, "e")  # nostril


SPECS = {
    "cat": dict(body=(13, 16, 7, 4.2), head=(21, 11, 5.6), legs=(9, 16), ears=cat_ears, tail=cat_tail,
                marks=cat_marks, head_marks=cat_head_marks, muzzle=WHITE, chest=WHITE, socks=WHITE),
}

COATS = {
    "cat": {
        "orange": {"o": "#8a4a1f", "b": "#f0a35e", "l": "#f8c58e", "d": "#d7803d", "k": "#c46f33", "x": "#d7803d"},
        "grey": {"o": "#3c3a40", "b": "#8e8a93", "l": "#b3afb8", "d": "#6e6a73", "k": "#5f5b64", "x": "#6e6a73"},
        "black": {"o": "#121014", "b": "#3a363d", "l": "#58535d", "d": "#26232a", "k": "#1f1c22", "x": "#26232a"},
        "white": {"o": "#6b6460", "b": "#f4f0eb", "l": "#ffffff", "d": "#d9d2cb", "k": "#c9c1ba", "x": "#e6dfd8"},
        "brown": {"o": "#3d2416", "b": "#8a5636", "l": "#a8714c", "d": "#6b4026", "k": "#5b361f", "x": "#5b361f"},
        "calico": {"o": "#5a4030", "b": "#fbf3e6", "l": "#ffffff", "d": "#e6d9c6", "k": "#d9c9b3", "x": "#e8964e"},
    },
}
COMMON = {"t": "#fff8ee", "u": "#ffffff", "s": "#eadfd0", "p": "#f29bb0", "r": "#f6a3b4", "e": "#2a1a14", "h": "#ffffff"}


