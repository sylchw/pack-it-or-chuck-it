"""Draws the source sprite grids. Run: python3 tools/draw_sprites.py > src/art/sprites.ts"""
import math

HEX = "0123456789abcdef"

class G:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.p = [["." for _ in range(w)] for _ in range(h)]
    def px(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h: self.p[y][x] = c
    def rect(self, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w): self.px(i, j, c)
    def ell(self, cx, cy, rx, ry, c, ring=False):
        for j in range(self.h):
            for i in range(self.w):
                d = ((i + .5 - cx) / rx) ** 2 + ((j + .5 - cy) / ry) ** 2
                if (d <= 1 and not ring) or (ring and .55 <= d <= 1.05): self.px(i, j, c)
    def line(self, x0, y0, x1, y1, c):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for k in range(n + 1):
            self.px(round(x0 + (x1 - x0) * k / n), round(y0 + (y1 - y0) * k / n), c)
    def outline(self, c="0"):
        add = []
        for y in range(self.h):
            for x in range(self.w):
                if self.p[y][x] != ".": continue
                for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    X, Y = x + dx, y + dy
                    if 0 <= X < self.w and 0 <= Y < self.h and self.p[Y][X] not in (".", c):
                        add.append((x, y)); break
        for x, y in add: self.p[y][x] = c
    def rows(self): return ["".join(r) for r in self.p]

S = {}

g = G(16, 16)  # documents: folder with papers and a red seal
g.rect(3, 2, 9, 10, "7"); g.rect(5, 1, 8, 9, "7")
for y in (3, 5, 7): g.line(6, y, 11, y, "6")
g.rect(1, 6, 14, 9, "9"); g.rect(1, 5, 5, 1, "9"); g.rect(1, 6, 14, 1, "a")
g.ell(11, 11, 2.2, 2.2, "8"); g.px(10, 10, "e")
g.outline(); S["l1_documents"] = g

g = G(16, 16)  # sheets: folded stack
for k, (c, s) in enumerate((("c", "7"), ("7", "6"), ("c", "7"))):
    y = 3 + k * 4
    g.rect(1, y, 14, 4, c)
    g.line(1, y + 3, 14, y + 3, "1" if c == "c" else "6")
    for x in range(2, 14, 3): g.px(x, y + 1, s)
g.rect(1, 3, 3, 12, "6")
g.outline(); S["l1_sheets"] = g

g = G(16, 16)  # pillows: three stacked, different colours
for k, (c, d) in enumerate((("d", "2"), ("a", "9"), ("e", "8"))):
    y = 1 + k * 5
    g.ell(8, y + 2.5, 7, 2.6, c)
    g.px(1, y + 1, d); g.px(14, y + 1, d); g.px(1, y + 4, d); g.px(14, y + 4, d)
    g.px(8, y + 2, d)
g.outline(); S["l1_pillows"] = g

g = G(16, 16)  # gaming PC tower with RGB fans
g.rect(3, 1, 10, 14, "5"); g.rect(4, 2, 8, 12, "0")
g.ell(8, 5, 2.6, 2.6, "c", ring=True); g.ell(8, 10.5, 2.6, 2.6, "e", ring=True)
g.px(7, 4, "c"); g.px(8, 5, "7"); g.px(8, 10, "7")
g.line(4, 13, 11, 13, "b"); g.rect(4, 2, 1, 12, "8")
g.rect(3, 15, 2, 1, "5"); g.rect(11, 15, 2, 1, "5")
g.outline(); S["gamingpc"] = g

g = G(16, 16)  # cables: tangle with a plug
g.ell(6, 8, 4.5, 3.5, "5", ring=True); g.ell(9, 9, 4, 4.5, "6", ring=True); g.ell(7, 10, 3, 2.5, "0", ring=True)
g.line(12, 6, 14, 2, "5")
g.rect(12, 0, 3, 3, "6"); g.px(12, 0, "a"); g.px(14, 0, "a")
g.line(3, 12, 1, 15, "6")
g.outline("1"); S["cables"] = g

g = G(16, 16)  # mattress in perspective
for k in range(4): g.line(3 - k, 5 + k, 15 - k, 5 + k, "7")
g.rect(0, 9, 13, 4, "6"); g.rect(13, 5, 3, 1, "7")
for k in range(4): g.px(13 + min(k, 2), 9 - k, "6")
g.rect(13, 6, 2, 7, "6")
for x in range(1, 13, 3): g.px(x, 10, "c"); g.px(x + 1, 11, "c")
g.line(0, 9, 12, 9, "5")
g.outline(); S["l1_mattress"] = g

g = G(16, 16)  # empty phone box with lid
g.rect(2, 4, 12, 11, "7"); g.rect(2, 4, 12, 2, "6"); g.rect(1, 2, 14, 3, "7"); g.line(1, 4, 14, 4, "6")
g.rect(6, 7, 4, 7, "5"); g.rect(7, 8, 2, 4, "c"); g.px(7, 13, "6"); g.px(8, 13, "6")
g.outline(); S["l1_phonebox"] = g

g = G(16, 16)  # teddy bear
g.ell(3.5, 3, 2, 2, "4"); g.ell(12.5, 3, 2, 2, "4")
g.ell(8, 6, 5, 4.2, "4"); g.ell(8, 12.5, 5.5, 3.6, "4")
g.ell(3.5, 3, 1, 1, "f"); g.ell(12.5, 3, 1, 1, "f")
g.ell(8, 8, 2, 1.4, "f"); g.ell(8, 12.5, 3, 2.4, "f")
g.px(6, 6, "0"); g.px(10, 6, "0"); g.px(7, 7, "0"); g.px(8, 7, "0")
g.px(14, 10, "8"); g.px(13, 9, "8"); g.px(13, 11, "8")
g.outline(); S["teddy"] = g

g = G(16, 16)  # army uniform: folded green camo shirt
g.rect(1, 4, 14, 10, "3"); g.rect(5, 2, 6, 3, "3")
g.line(5, 2, 8, 5, "5"); g.line(10, 2, 8, 5, "5")
for (x, y) in ((3, 6), (11, 7), (6, 10), (12, 11), (2, 11), (9, 8)): g.rect(x, y, 2, 2, "5")
for (x, y) in ((4, 8), (10, 10), (7, 12), (13, 5)): g.px(x, y, "0")
g.rect(9, 6, 3, 1, "a")
g.line(1, 13, 14, 13, "0")
g.outline(); S["l1_armyuniform"] = g

g = G(16, 16)  # ang bao: two red packets with gold
for (ox, oy) in ((4, 1), (1, 4)):
    g.rect(ox, oy, 11, 11, "8"); g.rect(ox, oy, 11, 3, "2")
    g.ell(ox + 5.5, oy + 6.5, 2.4, 2.4, "a")
    g.px(ox + 5, oy + 6, "9"); g.px(ox + 6, oy + 7, "9")
g.outline(); S["l1_angbao"] = g

g = G(16, 16)  # standing fan
g.ell(8, 5.5, 5.5, 5.5, "6", ring=True)
g.ell(8, 5.5, 4.5, 4.5, "c")
g.line(8, 5, 4, 2, "7"); g.line(8, 5, 12, 3, "7"); g.line(8, 5, 8, 10, "7")
g.ell(8, 5.5, 1.2, 1.2, "5")
g.rect(7, 11, 2, 3, "5"); g.rect(3, 14, 10, 2, "5"); g.rect(4, 14, 8, 1, "6")
g.outline(); S["l1_fan"] = g

g = G(16, 16)  # bolster: long pillow lying diagonally
for k in range(14):
    g.ell(2 + k * 0.85, 13 - k * 0.8, 2.6, 2.6, "7")
for k in range(0, 14, 3):
    g.px(round(2 + k * 0.85), round(13 - k * 0.8), "e")
g.ell(2, 13, 1.6, 1.6, "c"); g.ell(13.2, 2.6, 1.6, 1.6, "c")
g.outline(); S["l1_bolster"] = g


def judge(her, face):
    g = G(32, 32)
    skin, shirt = "f", ("e" if her else "c")
    if her:
        g.ell(16, 15, 12, 12, "4"); g.rect(4, 15, 24, 13, "4")
    g.rect(6, 26, 20, 6, shirt); g.ell(16, 30, 13, 5, shirt)
    g.rect(13, 22, 6, 5, skin)
    g.ell(16, 14, 9.5, 10.5, skin)
    g.ell(6.5, 15, 1.6, 2.2, skin); g.ell(25.5, 15, 1.6, 2.2, skin)
    if her:
        g.ell(16, 6, 10, 4.5, "4"); g.rect(6, 6, 3, 14, "4"); g.rect(23, 6, 3, 14, "4")
        g.rect(19, 3, 3, 2, "e"); g.rect(22, 3, 2, 2, "e")
    else:
        g.ell(16, 6, 9.5, 4.2, "0"); g.rect(7, 6, 2, 5, "0"); g.rect(23, 6, 2, 5, "0")
        g.rect(14, 8, 6, 1, "0")
    ey = 14
    if face == "pleased":
        for x in (11, 20): g.line(x - 1, ey, x, ey - 1, "0"); g.line(x, ey - 1, x + 1, ey, "0")
        g.line(12, 19, 14, 21, "0"); g.line(14, 21, 18, 21, "0"); g.line(18, 21, 20, 19, "0")
        g.rect(14, 20, 4, 1, "8")
        g.px(9, 17, "e"); g.px(22, 17, "e")
    elif face == "shocked":
        for x in (11, 20):
            g.rect(x - 1, ey - 2, 3, 4, "7"); g.rect(x, ey - 1, 1, 2, "0")
            g.line(x - 2, ey - 4, x + 2, ey - 5, "0")
        g.ell(16, 20.5, 2, 2.5, "0"); g.ell(16, 20.8, 1, 1.4, "8")
    else:
        g.line(9, ey, 12, ey, "0"); g.line(19, ey, 22, ey, "0")
        g.line(9, ey - 3, 12, ey - 2, "0"); g.line(19, ey - 2, 22, ey - 4, "0")
        g.line(12, 20, 14, 19, "0"); g.line(14, 19, 16, 20, "0"); g.line(16, 20, 18, 19, "0"); g.line(18, 19, 20, 20, "0")
        g.rect(15, 21, 2, 2, "b")
    g.outline()
    return g

for who in ("him", "her"):
    for face in ("pleased", "shocked", "disgusted"):
        S[f"judge_{who}_{face}"] = judge(who == "her", face)

print("// Generated by tools/draw_sprites.py. Each character is a palette index (0-f), '.' is transparent.")
print("export const SPRITES: Record<string, readonly string[]> = {")
for k, g in S.items():
    print(f"  {k}: [")
    for r in g.rows(): print(f'    "{r}",')
    print("  ],")
print("};")
