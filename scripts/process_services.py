#!/usr/bin/env python3
"""Export the per-service stills (assets/raw/v3/svc_*.png) to public/img/bh-svc-*-{1920,960}.{webp,avif}."""
import pathlib
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent
raw, out = root / "assets/raw/v3", root / "public/img"
for src in sorted(raw.glob("svc_*.png")):
    name = "bh-svc-" + src.stem.removeprefix("svc_").replace("_", "-")
    im = Image.open(src).convert("RGB")
    for w in (1920, 960):
        r = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(out / f"{name}-{w}.webp", quality=76, method=6)
        r.save(out / f"{name}-{w}.avif", quality=56)
    print(name, im.size)
