#!/usr/bin/env python3
"""v2 keyframes with GPT Image 2.6. Usage: gen_v2.py <shot> [<shot>...]  (logs to assets/raw/v2/prompts.md)"""
import json, subprocess, sys, urllib.request, pathlib, datetime
ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "assets" / "raw" / "v2"
STYLE = (RAW / "style_token.txt").read_text().strip()
LOGO = str(ROOT / "assets" / "brand" / "logo-source.jpg")
LOGO_NOTE = " The van's side carries the reference image's logo as a large, flat, perfectly reproduced vinyl decal: same circular harbor emblem and the words BLUE HARBOR / COMFORT SOLUTIONS spelled exactly, undistorted, facing the camera."
L, M = ("16:9", "high"), ("9:16", "medium")
SHOTS = {
 "k2_house": (L, False, "Bright late morning: a classic Charleston single house painted soft white with sky-blue shutters and a two-level side piazza porch, sabal palms and pink crape myrtle, a small manicured front garden, a modern outdoor AC condenser on a raised concrete pad beside the house with correct proportions, clear blue sky, warm sunlight, no people, wide 16:9 composition with calm sky on the left."),
 "k3_crew": (L, True, "Two HVAC technicians in navy polo shirts and navy caps, seen from behind and three-quarter back, servicing an outdoor AC condenser beside a bright white Lowcountry home with blue shutters; a clean white high-roof service van parked side-on in the driveway behind them; palm trees, clear blue sky, golden morning light, wide 16:9."),
 "k4_water_heater": (L, False, "Bright, tidy garage utility corner in a Charleston home: a new white 50-gallon tank water heater with a small blue thermal expansion tank, copper supply lines with ball valves, a T&P relief discharge pipe running down to a drain pan, sunlight streaming through a side window, clean light-grey floor, no people, wide 16:9 with open wall space on the left."),
 "k5_comfort": (L, False, "Bright airy Lowcountry living room with white shiplap walls and coastal blue accents, a slim modern smart thermostat on the wall in sharp focus in the right third, a ceiling supply vent, large windows showing palm trees and blue sky, linen sofa, calm, cool and comfortable, no people, wide 16:9."),
 "k6_storm": (L, True, "Dusk summer thunderstorm in a Charleston neighborhood, heavy rain: a white high-roof service van parked side-on in a wet driveway with an amber roof beacon glowing, two technicians in navy rain jackets seen from behind working at an outdoor AC condenser with a bright work light, dramatic deep-blue storm sky with a white lightning bolt in the distance, warm orange reflections on wet pavement, vivid colors, wide 16:9."),
 "k7_small_business": (L, False, "A small café on a historic Charleston street with pastel facades and a striped awning, bright morning sun; in the side alley a technician in a navy polo seen from behind checks a small outdoor condenser unit mounted on a pad; potted palms, no readable signage, wide 16:9."),
 "k8_sunset": (L, False, "Charleston Harbor at sunset seen from a weathered wooden pier, a black-and-white striped lighthouse on a far point with its lamp lit, sky glowing orange and pink fading to deep blue, calm reflective water, palm silhouettes on the right, wide 16:9 with open sky for a headline."),
 "k9_van_house": (L, True, "A clean white high-roof service van parked at the curb, seen exactly side-on, in front of a bright Charleston home with palm trees and a white picket fence, blue sky, morning sun, the whole van visible, wide 16:9."),
 "p1_call": (L, False, "Bright small dispatch office: a dispatcher wearing a headset seen from behind at a clean desk with a large monitor showing a generic colorful calendar grid with no readable text, a window behind with palm trees and blue sky, warm natural light, navy and white decor, wide 16:9."),
 "p3_diagnose": (L, False, "Medium shot from the side and slightly behind: an HVAC technician in a navy polo kneeling beside an outdoor AC condenser, a digital refrigerant gauge manifold connected by blue and red hoses to the unit's service valves, the face turned away from camera, sunny Lowcountry backyard, palm fronds, wide 16:9."),
 "p4_clean": (L, False, "An HVAC technician seen from behind gently rinsing an outdoor condenser coil with a garden hose, sparkling water spray catching golden sunlight, the top fan grille lifted and set aside neatly on the grass, bright backyard with palms, wide 16:9."),
 "p5_test": (L, False, "Inside a bright coastal living room, an HVAC technician in a navy polo seen from behind adjusting a smart thermostat on the white wall, sheer curtains gently moving near a ceiling vent, sunlight, a homeowner far in the background out of focus, wide 16:9."),
 "k1m_harbor": (M, False, "Golden-hour Charleston Harbor in a tall vertical frame: a black-and-white striped lighthouse on a rocky point lower left, a cable-stayed bridge with diamond towers across the middle distance, a sabal palm on the right edge, sparkling blue water at the bottom, orange sunset glow low in a clear blue sky, the top third calm sky for a headline."),
 "k2m_house": (M, False, "Tall vertical frame: a classic Charleston single house painted soft white with sky-blue shutters and a two-level piazza porch, sabal palms, a modern AC condenser on a raised pad at the side, clear blue sky above, bright late-morning sun, no people."),
 "k6m_storm": (M, True, "Tall vertical frame, dusk thunderstorm with heavy rain: the rear three-quarter of a white service van with an amber roof beacon glowing in a wet driveway, a technician in a navy rain jacket seen from behind at an AC condenser with a work light, a white lightning bolt in the deep-blue sky above."),
 "k8m_sunset": (M, False, "Tall vertical frame: Charleston Harbor at sunset from a wooden pier, a black-and-white striped lighthouse with its lamp lit on a far point, orange-pink sky fading to deep blue at the top, calm reflective water, a palm silhouette on the right."),
}
log = RAW / "prompts.md"
if not log.exists():
    log.write_text("# Higgsfield prompts — v2 redesign (bright, logo-based)\n\nStyle token appended to every prompt: see style_token.txt\n")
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
