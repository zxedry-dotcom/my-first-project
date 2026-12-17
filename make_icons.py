# -*- coding: utf-8 -*-
"""បង្កើត PWA icons (192 / 512) សម្រាប់ «រឿងខ្មែរ» — ដំណើរការម្តង: python make_icons.py"""
import math
import os
from PIL import Image, ImageDraw

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "public", "icons")
os.makedirs(OUT, exist_ok=True)

TOP = (140, 47, 57)     # #8c2f39
BOT = (94, 29, 37)      # #5e1d25
GOLD = (200, 150, 62)   # #c8963e
CREAM = (243, 226, 189)


def make(size, path):
    img = Image.new("RGB", (size, size), TOP)
    d = ImageDraw.Draw(img)
    # ជ្រុងពណ៌ជម្រាលពីលើទៅក្រោម
    for y in range(size):
        t = y / (size - 1)
        c = tuple(round(TOP[i] + (BOT[i] - TOP[i]) * t) for i in range(3))
        d.line([(0, y), (size, y)], fill=c)
    cx, cy = size // 2, int(size * 0.44)
    rad = int(size * 0.235)
    d.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=GOLD)
    # ប៊ូតុង Play
    p1 = (cx - int(size * 0.075), cy - int(size * 0.114))
    p2 = (cx + int(size * 0.142), cy)
    p3 = (cx - int(size * 0.075), cy + int(size * 0.114))
    d.polygon([p1, p2, p3], fill=BOT)
    # ខ្សែសៀវភៅនិទាន (ខ្សែកោង)
    pts = []
    x0, x1 = int(size * 0.28), int(size * 0.72)
    cy2 = int(size * 0.79)
    for x in range(x0, x1 + 1):
        t = ((x / size) - 0.5) / 0.22
        y = cy2 - int(math.cos(t * math.pi / 2) * size * 0.045)
        pts.append((x, y))
    d.line(pts, fill=CREAM, width=max(3, size // 46), joint="curve")
    # ចំណុចលំអរ
    r = max(2, size // 96)
    d.ellipse([int(size * 0.33) - r, int(size * 0.235) - r, int(size * 0.33) + r, int(size * 0.235) + r], fill=CREAM)
    d.ellipse([int(size * 0.66) - int(r * 0.7), int(size * 0.26) - int(r * 0.7),
               int(size * 0.66) + int(r * 0.7), int(size * 0.26) + int(r * 0.7)], fill=CREAM)
    img.save(path, "PNG")
    print("written:", path)


make(192, os.path.join(OUT, "icon-192.png"))
make(512, os.path.join(OUT, "icon-512.png"))
