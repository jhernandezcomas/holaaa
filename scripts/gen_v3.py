#!/usr/bin/env python3
"""v2 keyframes with GPT Image 2.6. Usage: gen_v2.py <shot> [<shot>...]  (logs to assets/raw/v2/prompts.md)"""
import json, subprocess, sys, urllib.request, pathlib, datetime
ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "assets" / "raw" / "v3"
STYLE = (RAW / "style_token.txt").read_text().strip()
LOGO = str(ROOT / "assets" / "brand" / "logo-source.jpg")
LOGO_NOTE = " The van's side carries the reference image's logo as a large, flat, perfectly reproduced vinyl decal: same circular harbor emblem and the words BLUE HARBOR / COMFORT SOLUTIONS spelled exactly, undistorted, facing the camera."
L, M = ("16:9", "high"), ("9:16", "medium")
SHOTS = {
 "k1_harbor": (L, False, "Charleston Harbor seen from the Battery seawall on a clear late afternoon: calm blue water with small wavelets, a few sailboats, the white cable-stayed Ravenel bridge with its two diamond-shaped towers in the distance, a sabal palm and the iron railing in the right foreground, warm low sun from the left, open sky on the left half for a headline. No cars, vans or trucks anywhere in the frame."),
 "k2_house": (L, False, "A real Charleston single house on a quiet residential street: white clapboard with dark green shutters, two-level side piazza, a little peeling paint on the porch rail, palmettos and an azalea hedge, a modern outdoor AC condenser on a concrete pad beside the house, brick sidewalk, clear blue sky, late morning sun, no people."),
 "k3_crew": (L, True, "Two HVAC technicians in navy polo shirts and caps, seen from behind, kneeling at a slightly weathered outdoor AC condenser beside a white Lowcountry house with dark green shutters, gauge hoses connected; a white high-roof service van parked side-on in the driveway behind them; a live oak with Spanish moss, clear blue sky, late-morning sun."),
 "k4_water_heater": (L, False, "A real residential garage corner in Charleston: a new white 50-gallon tank water heater on a drain pan, a small blue thermal expansion tank, copper supply lines with ball valves, a T&P relief pipe, a bicycle and storage shelves nearby, sunlight through a side window, concrete floor with a few stains, no people. No cars, vans or trucks anywhere in the frame."),
 "k5_comfort": (L, False, "A lived-in bright living room in a Lowcountry home: white shiplap walls, a linen sofa with a throw, a slim smart thermostat on the wall reading a cool setting, a ceiling supply vent, windows showing palmettos and blue sky, a book and a coffee mug on the table, natural daylight, no people."),
 "k6_storm": (L, True, "Evening summer thunderstorm in a Charleston neighborhood, heavy rain: a white high-roof service van parked side-on in a wet driveway with its amber roof beacon on, two technicians in navy rain jackets seen from behind working at an outdoor AC condenser under a work light, dark blue-grey storm clouds with a white lightning bolt far away, wet reflective pavement, realistic low light and rain streaks."),
 "k7_small_business": (L, False, "A small café on a historic Charleston street with pastel facades and a striped awning on a sunny morning; in the side alley a technician in a navy polo seen from behind checks a small outdoor condenser unit on a pad, a coiled hose and a toolbag beside him, no readable signage. No cars, vans or trucks anywhere in the frame."),
 "k8_sunset": (L, False, "Sunset over Charleston Harbor from a weathered wooden pier: orange and pink sky over calm water, the distant city skyline with church steeples, a striped lighthouse far off on a point, realistic color, wide composition with open sky. No cars, vans or trucks anywhere in the frame."),
 "k9_van_house": (L, True, "A clean white high-roof service van parked at the curb, seen exactly side-on, in front of a Charleston home with a picket fence and palmettos on a sunny morning, the whole van visible."),
 "a_team": (L, True, "Early morning in a gravel service yard behind a small shop building: three identical white high-roof service vans parked in a row, a group of four technicians in navy polos and caps seen from behind and far away walking toward the vans carrying tool bags and a ladder, low warm sun, long shadows, clear sky."),
 "a_street": (L, True, "A white high-roof service van driving slowly down an oak-lined Lowcountry street under live oaks with Spanish moss, sunlight dappling the road, seen side-on from the sidewalk so the decal is readable, historic homes behind."),
 "p1_call": (L, False, "A small, real dispatch office: a dispatcher wearing a headset seen from behind at a desk with a monitor showing a colorful calendar grid without readable text, a printed map of the Charleston area pinned on the wall, a window with a palmetto and blue sky, coffee cup, natural light. No cars, vans or trucks anywhere in the frame."),
 "p3_diagnose": (L, True, "Medium shot from the side and slightly behind: an HVAC technician in a navy polo kneeling beside a weathered outdoor AC condenser, a digital refrigerant gauge manifold connected by blue and red hoses to the service valves, the face turned away from camera, a Lowcountry backyard with palmettos, sunny. In the far background, partly out of focus, the company's white high-roof service van is parked by the street."),
 "p4_clean": (L, True, "An HVAC technician seen from behind rinsing an outdoor condenser coil with a garden hose, water spray sparkling in the sun, the top fan grille lifted off and leaning against the unit, a toolbag on the grass, backyard with palmettos and a wooden fence, sunny. In the background beyond the fence, the company's white high-roof service van is parked by the street."),
 "p5_test": (L, False, "Inside a bright Lowcountry living room, an HVAC technician in a navy polo seen from behind adjusting a smart thermostat on the white wall, a ceiling vent and sheer curtains near a window, natural daylight, no other people. No cars, vans or trucks anywhere in the frame."),
 "k1m_harbor": (M, False, "Tall vertical frame: Charleston Harbor from the Battery seawall on a clear late afternoon, a sabal palm in the foreground right, calm blue water with sailboats, the Ravenel bridge towers in the distance, the top third open blue sky. No cars, vans or trucks anywhere in the frame."),
 "k2m_house": (M, False, "Tall vertical frame: a real Charleston single house in white clapboard with dark green shutters and a two-level piazza, palmettos, a modern AC condenser on a pad at the side, brick sidewalk, clear blue sky, no people."),
 "k6m_storm": (M, True, "Tall vertical frame, evening thunderstorm with heavy rain: the rear three-quarter of a white service van with its amber roof beacon on in a wet driveway, a technician in a navy rain jacket seen from behind at an AC condenser under a work light, a distant white lightning bolt in dark blue-grey clouds."),
 "k8m_sunset": (M, False, "Tall vertical frame: sunset over Charleston Harbor from a weathered wooden pier, orange and pink sky over calm water, distant skyline with steeples, realistic color. No cars, vans or trucks anywhere in the frame."),
}
log = RAW / "prompts.md"
if not log.exists():
    log.write_text("# Higgsfield prompts — v3 (realistic, sunny, logo-based)\n\nStyle token appended to every prompt: see style_token.txt\n")
for name in sys.argv[1:]:
    (ar, q), use_logo, body = SHOTS[name]
    prompt = f"{body}{LOGO_NOTE if use_logo else ''} {STYLE}"
    cmd = ["higgsfield","generate","create","gpt_image_2_6","--prompt",prompt,"--aspect_ratio",ar,"--resolution","2k","--quality",q,"--wait","--json"]
    if use_logo: cmd[4:4] = ["--image", LOGO]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        print(name, "FAILED", (r.stderr or r.stdout).strip()[:300]); continue
    job = json.loads(r.stdout)[0]
    urllib.request.urlretrieve(job["result_url"], RAW / f"{name}.png")
    with log.open("a") as f:
        f.write(f"\n## {name}\n- Model: gpt_image_2_6, 2k, {ar}, quality {q}{', logo reference' if use_logo else ''}\n- Job: {job['id']}\n- Date: {datetime.date.today()}\n- Prompt:\n\n```\n{prompt}\n```\n")
    print(name, "OK")
