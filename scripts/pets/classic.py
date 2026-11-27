"""The current dog, bunny and capybara, kept as they are, plus hand-drawn poses, auto shading and coats."""
import json
import os

cur = json.load(open(os.path.join(os.path.dirname(__file__), "classic_base.json")))

DOG_SIT = [
    "........................",
    "........................",
    "................oooo....",
    "...............okktko...",
    "..............okkkehko..",
    "...........oooookggkttno",
    "..........okkkkkggkttto.",
    ".........okkkkkkggkkto..",
    "........okkkkkkkggooo...",
    ".......okkkkkkkkko......",
    "......okkkkkkkkttko.....",
    ".....okkkkkkkkkttko.....",
    ".o..okkkkkkkkkkotko.....",
    "okoookkkkkkkkkkotko.....",
    ".okkkkkkkkkkkkoototo....",
    "..ooooooooooooo..o.o....",
    "........................",
]
DOG_SLEEP = [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "................oooo....",
    "...............okktko...",
    "..............okkkehko..",
    ".o...ooooooooookggkttno.",
    "oko.okkkkkkkkkkkggkttto.",
    ".okokkkkkkkkkkkkggkkto..",
    "..okkkkkkkkkkkkkggooo...",
    "..okkkkkkkkkkktttktto...",
    "...oooooooooooooooooo...",
    "........................",
]
DOG_EAT = [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    ".o......................",
    "oko..ooooooooooo........",
    "oko.okkkkkkkkkkkoooo....",
    ".okokkkkkkkkkkkokktko...",
    "..okkkkkkkkkkkokkkehko..",
    "..okkkkkkkkkkkokggkttno.",
    "..okkkkkkkkkkttkggkttto.",
    "...ookkkkkkkkttkggkkto..",
    "....okokoooookokggooo...",
    "....ototo...ototooo.....",
    ".....o.o.....o.o........",
    "........................",
]
BUNNY_SIT = [
    "........................",
    ".............o..oo......",
    "............owoowwo.....",
    "............opwopwo.....",
    "............opwopwo.....",
    "............owwowwo.....",
    "............owowwoo.....",
    "............owwwehwo....",
    "...........owwwwewwo....",
    "..........owwwwwwwpo....",
    ".........owwwwwwwwo.....",
    "...oo...owwwwwwwwo......",
    "..owwo.owwwwwwwwwo......",
    "..owwoowwwwwwswwwo......",
    "...oowwwwwwwwsswwo......",
    "....oooooooooooooo......",
    "........................",
]
BUNNY_SLEEP = [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "...........ooooooo......",
    "..........owwppwwwoo....",
    "...oo.oooooooowwwehwo...",
    "..owwowwwwwwwwwwwwewwo..",
    ".owwwwwwwwwwwwwwwwwwpo..",
    ".owwwwwwwwwwwwwwwwwwo...",
    "..owssssssssssssswwo....",
    "...ooooooooooooooooo....",
    "........................",
    "........................",
]
BUNNY_EAT = [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "...oo.oooooooo..........",
    "..owwowwwwwwwwoooooo....",
    ".owwwwwwwwwwwwwwppwwo...",
    "..owwwwwwwwwwwwwwwwwwo..",
    "...owwwwwwwwwwwwwwehwo..",
    "...owssssssssswwwwewwo..",
    "....ossssssswwowwwwwpo..",
    "....osssssoowwooooooo...",
    ".....ooooo..oo..........",
    "........................",
    "........................",
]
CAPY_SIT = [
    "........................",
    "........................",
    "........................",
    "........................",
    "..............oo..oo....",
    ".............oddooddo...",
    ".......ooooooccccccccoo.",
    ".....oocccccccccccccccco",
    "....occcccccccccccecccdo",
    "...occcccccccccccceccddo",
    "...occcccccccccccccccdno",
    "...occcccccccccccccccddo",
    "...occcccccccccccccddoo.",
    "...occcccccccccccccco...",
    "...oocdccccccccccdcoo...",
    "....oooooooooooooooo....",
    "........................",
]
CAPY_EAT = [
    "........................",
    "........................",
    "........................",
    "........................",
    ".......ooooooooo........",
    ".....oocccccccccoo.oo...",
    "....occcccccccccccoddo..",
    "...occcccccccccccccccoo.",
    "...occcccccccccccccccco.",
    "...occcccccccccccccecdo.",
    "...occcccccccccccccecddo",
    "...occcccccccccccccccdno",
    "....occcccccccccccccddo.",
    "....ocdcoccccccocdcddo..",
    "....odo.ooooooo.odooo...",
    "....oo..........oo......",
    "........................",
]


def shift(rows, dy):
    """move a whole frame up (dy < 0) or down"""
    blank = "." * len(rows[0])
    if dy < 0:
        return rows[-dy:] + [blank] * (-dy)
    return [blank] * dy + rows[: len(rows) - dy]


def shade(rows, body, light="L", dark="D"):
    """light on the top edge of the coat, dark along the bottom edge (keeps outline + shapes)"""
    g = [list(r) for r in rows]
    H, W = len(g), len(g[0])
    out = [r[:] for r in g]
    for y in range(H):
        for x in range(W):
            if g[y][x] != body:
                continue
            up = g[y - 1][x] if y > 0 else "."
            down = g[y + 1][x] if y < H - 1 else "."
            if up in ".o" and down not in ".o":
                out[y][x] = light
            elif down in ".o" and up not in ".o":
                out[y][x] = dark
    return ["".join(r) for r in out]


def poses(frames, sit, sleep, eat):
    return {"idle": frames[0], "walk": [frames[0], frames[1]], "sit": sit, "sleep": sleep, "eat": eat,
            "happy": shift(frames[1], -2)}


def build():
    out = {}
    dog = poses(cur["dog"]["frames"], DOG_SIT, DOG_SLEEP, DOG_EAT)
    bunny = poses(cur["bunny"]["frames"], BUNNY_SIT, BUNNY_SLEEP, BUNNY_EAT)
    capy = poses(cur["capybara"]["frames"], CAPY_SIT, shift(CAPY_SIT, 1), CAPY_EAT)
    for name, ps, body in (("dog", dog, "k"), ("bunny", bunny, "w"), ("capybara", capy, "c")):
        for k, v in ps.items():
            ps[k] = [shade(f, body) for f in v] if k == "walk" else shade(v, body)
            for f in (ps[k] if k == "walk" else [ps[k]]):
                assert len(f) == 17 and all(len(r) == 24 for r in f), (name, k, [len(r) for r in f])
        out[name] = ps
    return out


DOG_COATS = {
    "black & tan": {"o": "#1a1616", "k": "#3a3640", "L": "#55505c", "D": "#2a262e", "g": "#2a262e", "t": "#c27a45"},
    "red": {"o": "#3a1a0e", "k": "#b0602f", "L": "#c97a45", "D": "#8e4a22", "g": "#8e4a22", "t": "#d99a5e"},
    "chocolate": {"o": "#24140d", "k": "#5e3a26", "L": "#7a5038", "D": "#472a1a", "g": "#472a1a", "t": "#c99164"},
    "cream": {"o": "#6e5236", "k": "#e9d3ac", "L": "#f6e6c8", "D": "#d2b98e", "g": "#d2b98e", "t": "#f6e6c8"},
    "dapple": {"o": "#1e1c22", "k": "#6f6c78", "L": "#8e8b97", "D": "#55525d", "g": "#3d3a44", "t": "#c99a6b"},
}
COMMON = {"e": "#120e0e", "h": "#ffffff", "n": "#120e0e"}
BUNNY = {"o": "#5a4a46", "w": "#f6f1ec", "L": "#ffffff", "D": "#ddd2c8", "s": "#d9cfc8", "p": "#f2a7b0", "e": "#2a1a12", "h": "#ffffff"}
CAPY = {"o": "#2e1d14", "c": "#c08552", "L": "#d6a06d", "D": "#a06c40", "d": "#8a5233", "n": "#4a2c1c", "e": "#120c08", "h": "#ffffff"}


def palettes():
    coats = {k: {**COMMON, **v} for k, v in DOG_COATS.items()}
    return {"dog": (coats["black & tan"], coats), "bunny": (BUNNY, None), "capybara": (CAPY, None)}


if __name__ == "__main__":
    b = build()
    print("ok", list(b))
