#!/usr/bin/env python3
"""Export v3 keyframes (assets/raw/v3) to web stills in public/img (AVIF + WebP).
Fix: storm skies shifted from violet to deep blue (brand palette)."""
import pathlib
import numpy as np
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent
raw, out = root / "assets/raw/v3", root / "public/img"
out.mkdir(parents=True, exist_ok=True)

def violet_to_blue(im):
    hsv = np.asarray(im.convert("HSV")).astype(np.int16)
    h, s = hsv[..., 0], hsv[..., 1]
    m = (h > 170) & (h < 215) & (s > 35)          # violet/purple band
    hsv[..., 0] = np.where(m, 158, h)              # → deep blue
    return Image.fromarray(hsv.astype(np.uint8), "HSV").convert("RGB")

JOBS = {  # web name: (raw file, fix, widths)
  "bh-harbor": ("k1_harbor", None, (1920, 960)), "bh-house": ("k2_house", None, (1920, 960)),
  "bh-crew": ("k3_crew", None, (1920, 960)), "bh-van": ("k9_van_house", None, (1920, 960)),
  "bh-team": ("a_team", None, (1920, 960)), "bh-street": ("a_street", None, (1920, 960)),
  "bh-water-heater": ("k4_water_heater", None, (1920, 960)), "bh-comfort": ("k5_comfort", None, (1920, 960)),
  "bh-storm": ("k6_storm", violet_to_blue, (1920, 960)), "bh-small-business": ("k7_small_business", None, (1920, 960)),
  "bh-sunset": ("k8_sunset", None, (1920, 960)),
  "bh-p1-call": ("p1_call", None, (1920, 960)), "bh-p3-diagnose": ("p3_diagnose", None, (1920, 960)),
  "bh-p4-clean": ("p4_clean", None, (1920, 960)), "bh-p5-test": ("p5_test", None, (1920, 960)),
  "bh-harbor-m": ("k1m_harbor", None, (800,)), "bh-house-m": ("k2m_house", None, (800,)),
  "bh-storm-m": ("k6m_storm", violet_to_blue, (800,)), "bh-sunset-m": ("k8m_sunset", None, (800,)),
}
for name, (src, fix, widths) in JOBS.items():
    im = Image.open(raw / f"{src}.png").convert("RGB")
    if fix: im = fix(im)
    for w in widths:
        r = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        suffix = "" if len(widths) == 1 else f"-{w}"
        base = out / (f"{name}-{w}" if len(widths) > 1 else f"{name.removesuffix('-m')}-m-{w}")
        r.save(f"{base}.webp", quality=76, method=6); r.save(f"{base}.avif", quality=56)
    print(name, im.size)
# Open Graph card
og = Image.open(raw / "k1_harbor.png").convert("RGB"); w, h = og.size; ch = round(w * 630 / 1200); y0 = (h - ch) // 2
og.crop((0, y0, w, y0 + ch)).resize((1200, 630), Image.LANCZOS).save(out / "og.jpg", quality=84)
