#!/usr/bin/env python3
"""Retouch Higgsfield keyframes and export web-ready stills to public/img.

Fixes applied (documented in assets/raw/prompts.md QA notes):
- every frame: crop 3% to remove the baked film-gate corners
- storm frames: purple lightning desaturated to white-blue (brand palette, no purple)
- k3 rooftop: crop out three figures at the far left
- k7 crew: blur the gibberish licence plates
"""
import pathlib
import numpy as np
from PIL import Image, ImageFilter

root = pathlib.Path(__file__).resolve().parent.parent
raw, out = root / "assets" / "raw", root / "public" / "img"
out.mkdir(parents=True, exist_ok=True)

def gate(im, f=0.03):
    w, h = im.size; dx, dy = int(w * f), int(h * f)
    return im.crop((dx, dy, w - dx, h - dy))

def no_purple(im):
    hsv = np.asarray(im.convert("HSV")).astype(np.int16)
    h, s = hsv[..., 0], hsv[..., 1]
    mask = (h > 175) & (h < 235) & (s > 40)
    hsv[..., 0] = np.where(mask, 150, h)          # shift to cool blue
    hsv[..., 1] = np.where(mask, s // 4, s)       # and nearly white
    return Image.fromarray(hsv.astype(np.uint8), "HSV").convert("RGB")

def blur_boxes(im, boxes):
    for b in boxes:
        im.paste(im.crop(b).filter(ImageFilter.GaussianBlur(9)), b[:2])
    return im

# name -> (source file, extra fix, widths)
JOBS = {
    "harbor-dawn":        ("k1_harbor_dawn", None, (1920, 960)),
    "lowcountry-house":   ("k2_lowcountry_house", None, (1920, 960)),
    "rooftop-rtu":        ("k3_rooftop_rtu_v2", lambda im: im.crop((int(im.width * .10), 0, im.width, im.height)), (1920, 960)),
    "storm-callout":      ("k4_storm_callout_v2", no_purple, (1920, 960)),
    "harbor-night":       ("k5_harbor_night", None, (1920, 960)),
    "after-storm":        ("k6_after_storm", None, (1920, 960)),
    "crew-vans":          ("k7_crew_trucks_v2", lambda im: blur_boxes(im, [(1040, 535, 1150, 580), (1560, 535, 1670, 580)]), (1920, 960)),
    "marsh-air":          ("k8_marsh_air", None, (1920, 960)),
    "harbor-dawn-m":      ("k1m_harbor_dawn_mobile", None, (800,)),
    "harbor-night-m":     ("k5m_harbor_night_mobile", None, (800,)),
    "lowcountry-house-m": ("k2m_lowcountry_house_mobile", None, (800,)),
    "storm-callout-m":    ("k4m_storm_callout_mobile", no_purple, (800,)),
    "after-storm-m":      ("k6m_after_storm_mobile", None, (800,)),
}

for name, (src, fix, widths) in JOBS.items():
    im = Image.open(raw / f"{src}.png").convert("RGB")
    if fix: im = fix(im)
    im = gate(im)
    if name == "rooftop-rtu":                       # restore 16:9 after the side crop
        h = round(im.width * 9 / 16); y0 = (im.height - h) // 2
        im = im.crop((0, y0, im.width, y0 + h))
    for w in widths:
        r = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(out / f"{name}-{w}.webp", quality=74, method=6)
        r.save(out / f"{name}-{w}.avif", quality=55)
    print(name, im.size)

# rooftop has no usable vertical: derive one from the landscape frame, centred on the units
im = Image.open(out / "rooftop-rtu-1920.webp"); w, h = im.size; cw = round(h * 9 / 16); x0 = int(w * .52 - cw / 2)
im.crop((x0, 0, x0 + cw, h)).resize((800, round(h * 800 / cw)), Image.LANCZOS).save(out / "rooftop-rtu-m-800.webp", quality=74, method=6)
Image.open(out / "rooftop-rtu-m-800.webp").save(out / "rooftop-rtu-m-800.avif", quality=55)
