#!/usr/bin/env python3
"""Regrade a Higgsfield clip and export WebP frame sequences for the canvas scrubber.

Usage: python3 scripts/extract_sequence.py assets/raw/v1_hero_harbor_to_marsh.mp4 hero
Writes public/seq/<name>/desktop/0000.webp … and public/seq/<name>/mobile/0000.webp …
"""
import sys, subprocess, tempfile, pathlib, json
import numpy as np
from PIL import Image

src, name = sys.argv[1], sys.argv[2]
root = pathlib.Path(__file__).resolve().parent.parent
out = root / "public" / "seq" / name
DESK_W, MOB_W, MOB_AR, MOB_CX = 1280, 600, 3 / 4, 0.42   # mobile: 3:4 crop centred at 42% of width
L_TARGET, S_TARGET, KEEP = 56.0, 20.0, 0.35              # pull exposure/saturation drift 65% toward targets

with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(["ffmpeg", "-v", "error", "-i", src, f"{tmp}/%04d.png"], check=True)
    frames = sorted(pathlib.Path(tmp).glob("*.png"))
    for d in ("desktop", "mobile"):
        (out / d).mkdir(parents=True, exist_ok=True)
        for old in (out / d).glob("*.webp"):
            old.unlink()
    for i, f in enumerate(frames):
        rgb = np.asarray(Image.open(f).convert("RGB")).astype(np.float32)
        hsv = np.asarray(Image.open(f).convert("HSV")).astype(np.float32)
        y = (0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]).mean()
        s = hsv[..., 1].mean() / 255 * 100
        # exposure: scale toward target
        rgb *= (L_TARGET + KEEP * (y - L_TARGET)) / y
        # saturation: blend toward luma
        luma = (0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2])[..., None]
        k = (S_TARGET + KEEP * (s - S_TARGET)) / max(s, 1)
        rgb = luma + (rgb - luma) * k
        # split-tone: teal-navy shadows, brass highlights
        t = np.clip(luma / 255, 0, 1)
        rgb += (1 - t) * np.array([-6, 2, 8]) + t * np.array([10, 4, -8])
        img = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
        w, h = img.size
        img.resize((DESK_W, round(h * DESK_W / w)), Image.LANCZOS).save(out / "desktop" / f"{i:04d}.webp", quality=72, method=6)
        mw = round(h * MOB_AR); x0 = int(min(max(w * MOB_CX - mw / 2, 0), w - mw))
        img.crop((x0, 0, x0 + mw, h)).resize((MOB_W, round(h * MOB_W / mw)), Image.LANCZOS).save(out / "mobile" / f"{i:04d}.webp", quality=68, method=6)
    meta = {"frames": len(frames), "desktop": [DESK_W, round(h * DESK_W / w)], "mobile": [MOB_W, round(h * MOB_W / mw)]}
    (out / "meta.json").write_text(json.dumps(meta))
    (root / "src" / "data" / f"seq-{name}.json").write_text(json.dumps(meta))
    print(name, meta)
