"""Builds studylofi's icons: Streamline Pixel where it has one, the rest drawn here on the same grid.

usage: python3 scripts/icons/build.py

Streamline Pixel (CC BY 4.0) draws on a 21x21 pixel grid inside a 32x32 box, with 1px lines.
The glyphs it lacks (play, pause, close, chevron...) are drawn below on that grid so they match.
Writes src/assets/icons/**.svg (used as masks) and src/components/Basic/iconPaths.ts (inline icons).
"""
import json
import math
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ICONS = ROOT / "src/assets/icons"
SOURCE = "https://cdn.jsdelivr.net/npm/@iconify-json/streamline-pixel@1.2.0/icons.json"
N = 21
U = 32 / N


class Art:
    """A 21x21 pixel drawing."""

    def __init__(self):
        self.px = set()

    def dot(self, x, y):
        self.px.add((round(x), round(y)))
        return self

    def line(self, x0, y0, x1, y1):
        steps = max(abs(x1 - x0), abs(y1 - y0)) or 1
        for i in range(steps + 1):
            self.dot(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps)
        return self

    def path(self, *points):
        for a, b in zip(points, points[1:]):
            self.line(*a, *b)
        return self

    def fill(self, x0, y0, x1, y1):
        self.px |= {(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)}
        return self

    def box(self, x0, y0, x1, y1):
        return self.path((x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0))

    def disc(self, cx, cy, rx, ry=None):
        ry = ry or rx
        self.px |= {(x, y) for x in range(N) for y in range(N) if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1}
        return self

    def outline(self):
        """Keeps only the edge of the shape drawn so far."""
        self.px = {(x, y) for x, y in self.px if any((x + dx, y + dy) not in self.px for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
        return self

    def mirror(self):
        self.px = {(N - 1 - x, y) for x, y in self.px}
        return self

    def d(self):
        runs = []
        for y in range(N):
            xs = sorted(x for x, yy in self.px if yy == y)
            while xs:
                end = 0
                while end + 1 < len(xs) and xs[end + 1] == xs[end] + 1:
                    end += 1
                # a hair wider and taller than the cell, so neighbouring runs leave no seams
                runs.append(f"M{xs[0] * U:.3f} {y * U:.3f}h{(end + 1) * U + 0.04:.3f}v{U + 0.04:.3f}h-{(end + 1) * U + 0.04:.3f}z")
                xs = xs[end + 1 :]
        return "".join(runs)


def triangle(art, x, tip):
    """A filled play triangle from column x, `tip` pixels long at its middle row."""
    for y in range(4, 17):
        art.fill(x, y, x + round((6 - abs(y - 10)) * tip / 6), y)
    return art


def speaker():
    return Art().box(3, 8, 6, 12).path((6, 8), (10, 4), (10, 16), (6, 12))


def arrow_back():
    return Art().path((8, 4), (5, 7), (8, 10)).path((5, 7), (13, 7), (15, 8), (16, 10), (16, 13), (15, 15), (13, 16), (8, 16))


def cloud():
    return Art().disc(6.5, 12.5, 3.6).disc(11, 9.5, 5.2).disc(15.5, 12.5, 3.6).fill(6, 12, 16, 16).outline()


def sun():
    art = Art().disc(10, 10, 4.4).outline()
    for k in range(8):
        a = k * math.pi / 4
        art.line(round(10 + 7 * math.cos(a)), round(10 + 7 * math.sin(a)), round(10 + 9 * math.cos(a)), round(10 + 9 * math.sin(a)))
    return art


def snake():
    body = Art()
    for (x0, y0), (x1, y1) in zip([(15, 5), (6, 5), (6, 10), (14, 10), (14, 15)], [(6, 5), (6, 10), (14, 10), (14, 15), (4, 15)]):
        body.fill(min(x0, x1) - 1, min(y0, y1) - 1, max(x0, x1) + 1, max(y0, y1) + 1)
    return body.outline().dot(14, 5).path((17, 5), (18, 5)).dot(19, 4).dot(19, 6)


def smile():
    return Art().disc(10, 10, 8.4).outline().fill(7, 7, 7, 9).fill(13, 7, 13, 9).path((6, 12), (8, 14), (12, 14), (14, 12))


DRAWN = {
    "close": lambda: Art().line(4, 4, 16, 16).line(16, 4, 4, 16),
    "min": lambda: Art().fill(4, 15, 16, 15),
    "max": lambda: Art().box(4, 4, 16, 16).fill(4, 5, 16, 5),
    "grid": lambda: Art().box(3, 3, 9, 9).box(11, 3, 17, 9).box(3, 11, 9, 17).box(11, 11, 17, 17),
    "play": lambda: triangle(Art(), 7, 10),
    "pause": lambda: Art().fill(5, 4, 8, 16).fill(12, 4, 15, 16),
    "stop": lambda: Art().fill(5, 5, 15, 15),
    "next": lambda: triangle(Art(), 4, 9).fill(15, 4, 16, 16),
    "prev": lambda: triangle(Art(), 4, 9).fill(15, 4, 16, 16).mirror(),
    "plus": lambda: Art().line(4, 10, 16, 10).line(10, 4, 10, 16),
    "volume": lambda: speaker().path((13, 8), (14, 9), (14, 11), (13, 12)).path((15, 5), (17, 7), (17, 13), (15, 15)),
    "muted": lambda: speaker().line(13, 8, 17, 12).line(17, 8, 13, 12),
    "undo": arrow_back,
    "redo": lambda: arrow_back().mirror(),
    "chevron": lambda: Art().path((8, 4), (14, 10), (8, 16)),
    "more": lambda: Art().fill(3, 9, 5, 11).fill(9, 9, 11, 11).fill(15, 9, 17, 11),
    "line": lambda: Art().line(4, 16, 16, 4),
    "rect": lambda: Art().box(3, 5, 17, 15),
    "ellipse": lambda: Art().disc(10, 10, 8.4, 5.4).outline(),
    "cloud": cloud,
    "sun": sun,
    "snake": snake,
    "smile": smile,
}

# icon files (masks): path under src/assets/icons -> a Streamline icon name, or "=name" for one drawn above
FILES = {
    "chevron.svg": "=chevron", "more.svg": "=more", "cloud.svg": "=cloud",
    "cloud-off.svg": "internet-network-cloud-off", "edit.svg": "interface-essential-pencil-edit-1", "expand.svg": "interface-essential-expand-1",
    "heart.svg": "interface-essential-heart-favorite", "music.svg": "music-notes-music-1", "refresh.svg": "interface-essential-refresh",
    "game/bug.svg": "coding-apps-websites-programming-bug", "game/flag.svg": "interface-essential-flag", "game/skull.svg": "interface-essential-skull-1",
    "game/smile.svg": "=smile", "game/snake.svg": "=snake",
    "moods/album.svg": "music-album-cd-disk-playlist", "moods/book-open.svg": "content-files-open-book", "moods/cloud.svg": "=cloud",
    "moods/coffee.svg": "food-drink-coffee", "moods/drum.svg": "music-speaker", "moods/headphone.svg": "music-headphones-human",
    "moods/sparkles.svg": "photography-retouch-wand-star", "moods/sunglasses.svg": "email-emoji-smile-smart", "moods/zap.svg": "interface-essential-flash",
    "sketch/brush.svg": "design-color-brush-paint", "sketch/eraser.svg": "interface-essential-eraser", "sketch/fill.svg": "design-color-bucket",
    "sketch/pencil.svg": "design-pencil", "sketch/picker.svg": "design-dropper-1",
    "sketch/ellipse.svg": "=ellipse", "sketch/line.svg": "=line", "sketch/rect.svg": "=rect", "sketch/redo.svg": "=redo", "sketch/undo.svg": "=undo",
    "weather/cloud-moon.svg": "weather-cresent-moon-stars", "weather/cloud-rain.svg": "weather-umbrella", "weather/cloud-sun.svg": "weather-cloud-sun-fine",
    "weather/cloud.svg": "=cloud", "weather/moon.svg": "weather-moon", "weather/snowflake.svg": "weather-snowman", "weather/sun.svg": "=sun",
    "weather/wind.svg": "weather-wind-flag", "weather/zap.svg": "interface-essential-flash",
}

# inline icons (CustomIcon): name -> (default size in px, source)
INLINE = {
    "close": (16, "=close"), "min": (16, "=min"), "max": (16, "=max"), "gear": (16, "interface-essential-setting-cog"), "grid": (16, "=grid"),
    "expand": (24, "interface-essential-expand-1"), "muted": (24, "=muted"), "volume": (24, "=volume"),
    "next": (24, "=next"), "prev": (24, "=prev"), "pause": (24, "=pause"), "play": (24, "=play"), "stop": (24, "=stop"),
    "plus": (24, "=plus"), "trash": (24, "interface-essential-bin"), "undo": (24, "=undo"),
}


def main():
    # curl: the system Python often has no CA certificates set up
    streamline = json.loads(subprocess.run(["curl", "-sfL", "--max-time", "60", SOURCE], check=True, capture_output=True).stdout)["icons"]

    def d_of(source):
        if source.startswith("="):
            return DRAWN[source[1:]]().d()
        return "".join(re.findall(r' d="([^"]+)"', streamline[source]["body"]))

    for file, source in FILES.items():
        (ICONS / file).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="{d_of(source)}"/></svg>\n')
    lines = ["// Generated by scripts/icons/build.py. Don't edit by hand.", "export const ICON_PATHS = {"]
    lines += [f'  {name}: {{ size: {size}, d: "{d_of(source)}" }},' for name, (size, source) in sorted(INLINE.items())]
    (ROOT / "src/components/Basic/iconPaths.ts").write_text("\n".join(lines + ["} as const;", ""]))
    print(f"{len(FILES)} files, {len(INLINE)} inline icons")


if __name__ == "__main__":
    main()
