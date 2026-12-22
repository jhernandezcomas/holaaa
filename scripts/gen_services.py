#!/usr/bin/env python3
"""One dedicated still per service (GPT Image 2.6, 2k, high). Usage: gen_services.py <shot> [...]
Logs exact prompts to assets/raw/v3/prompts.md. Web export: scripts/process_services.py"""
import json, subprocess, sys, urllib.request, pathlib, datetime
ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "assets" / "raw" / "v3"
STYLE = (RAW / "style_token.txt").read_text().strip()
LOGO = str(ROOT / "assets" / "brand" / "logo-source.jpg")
LOGO_NOTE = " The van's side carries the reference image's logo as a large, flat, perfectly reproduced vinyl decal: same circular harbor emblem and the words BLUE HARBOR / COMFORT SOLUTIONS spelled exactly, undistorted, facing the camera."
NOV = " No cars, vans or trucks anywhere in the frame."
SAFE = " Clothing is plain with no logos, names or printed text. Hands, if visible, are small in the frame and anatomically correct; equipment is technically accurate for a real residential HVAC job."
SHOTS = {
 "svc_ac_repair": (False, "Medium-wide shot from the side and slightly behind: an HVAC technician in a navy polo and cap crouching at a residential outdoor AC condenser beside a white clapboard Lowcountry house; the condenser's electrical service panel cover is removed and leaning against the unit, exposing the round run capacitor and the contactor; a digital multimeter with test leads rests on top of the unit; a toolbag on the mulch; palmettos, sunny." + NOV),
 "svc_ac_installation": (True, "Two HVAC technicians in navy polos seen from behind and the side carefully setting a brand-new, clean outdoor AC condenser onto a new composite equipment pad beside a Lowcountry home with dark green shutters; a new copper line set with black foam insulation runs along the wall to the unit, a cut-open cardboard shipping box and foam corners lie on the grass; the company's white high-roof service van is parked side-on in the driveway behind them."),
 "svc_heat_pumps": (False, "A modern residential heat pump outdoor unit mounted on a raised galvanized steel platform about six feet above the ground beside a raised Lowcountry beach-style house on pilings (typical flood-zone installation), insulated refrigerant lines running up into the house, a small set of wooden stairs, sea oats and palmettos, sandy ground, bright coastal light, no people." + NOV),
 "svc_mini_splits": (False, "Inside a bright converted bonus room with white walls: a white wall-mounted ductless mini-split indoor unit installed high on the wall above a window, a neat white plastic line-hide cover running down the wall; an HVAC technician in a navy polo seen from behind standing on a short step ladder, gently cleaning the unit's front panel with a soft cloth; a desk and a plant, palmettos visible through the window, natural daylight." + NOV),
 "svc_ductwork": (False, "Inside a residential attic lit by a bright LED work light (indoor scene, not sunny): wooden rafters, fluffy pink fiberglass insulation between the joists, several silver insulated flexible ducts connected to a sheet-metal supply plenum box; an HVAC technician in a navy polo seen from behind kneeling on a plywood walk board sealing a duct joint with grey mastic using a brush, a headlamp on his cap; dusty, real attic conditions." + NOV),
 "svc_smart_thermostats": (False, "Medium shot in a hallway of a Lowcountry home with white shiplap: an HVAC technician in a navy polo seen from behind and slightly to the side mounting a slim black smart thermostat onto a white wall plate at eye level, the old beige thermostat lying on a small step stool next to an open toolbag; the new thermostat screen glows with a simple round temperature dial and no readable text; natural daylight from a nearby window." + NOV),
 "svc_water_heaters": (False, "A real Charleston garage wall: a white gas tankless water heater mounted on the wall with its stainless concentric vent pipe going up through the wall, a yellow gas line and copper hot and cold lines with service valves below it; a technician in a plain navy polo shirt with no logo, print or text on any clothing, seen from directly behind, has connected a descaling kit: a small submersible pump in a five-gallon bucket with two clear hoses attached to the service valves; shelves and a bicycle nearby, daylight from a side window, concrete floor." + NOV),
 "svc_small_business": (True, "On the flat roof of a single-story strip of small shops in North Charleston: one compact packaged rooftop AC unit on a metal curb with its side access panel open; an HVAC technician in a navy polo seen from behind kneeling with a digital gauge manifold connected; low flat roofs, a few palms and the low city skyline in the distance; below the roof edge in the parking lot the company's white high-roof service van is parked side-on, the decal visible."),
 "svc_maintenance_plans": (False, "Inside a laundry-room utility closet of a home: a residential indoor air handler with its filter slot open at the bottom; an HVAC technician in a navy polo seen from behind and the side sliding a clean new white pleated air filter into the slot, a dirty grey used filter leaning against the wall, a clipboard with a checklist on the washer; bright natural daylight from a nearby doorway." + NOV),
 "svc_emergency": (True, "Night scene (not sunny): a Lowcountry home with its porch light on and warm light in the windows; the company's white high-roof service van parked side-on in the driveway with headlights and the amber roof beacon on; an HVAC technician in a navy jacket seen from behind walking toward the side of the house carrying a toolbag, a headlamp beam lighting the outdoor AC condenser; clear night sky, realistic low-light photo with natural noise."),
}
log = RAW / "prompts.md"
for name in sys.argv[1:]:
    use_logo, body = SHOTS[name]
    prompt = f"{body}{SAFE}{LOGO_NOTE if use_logo else ''} {STYLE}"
    cmd = ["higgsfield","generate","create","gpt_image_2_6","--prompt",prompt,"--aspect_ratio","16:9","--resolution","2k","--quality","high","--wait","--json"]
    if use_logo: cmd[4:4] = ["--image", LOGO]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        print(name, "FAILED", (r.stderr or r.stdout).strip()[:300]); continue
    job = json.loads(r.stdout)[0]
    urllib.request.urlretrieve(job["result_url"], RAW / f"{name}.png")
    with log.open("a") as f:
        f.write(f"\n## {name}\n- Model: gpt_image_2_6, 2k, 16:9, quality high{', logo reference' if use_logo else ''}\n- Job: {job['id']}\n- Date: {datetime.date.today()}\n- Prompt:\n\n```\n{prompt}\n```\n")
    print(name, "OK")
