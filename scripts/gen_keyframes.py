#!/usr/bin/env python3
"""Generate Blue Harbor keyframes with Higgsfield Soul Cinema and log prompts to assets/raw/prompts.md."""
import json, subprocess, sys, urllib.request, pathlib, datetime
RAW = pathlib.Path(__file__).resolve().parent.parent / "assets" / "raw"
STYLE = (RAW / "style_token.txt").read_text().strip()
SHOTS = {
 "k2_lowcountry_house": ("16:9", "Early morning, a two-storey Lowcountry coastal house raised on brick piers with a deep wraparound porch, louvered shutters, standing-seam metal roof, live oaks with Spanish moss framing the left edge, thin marsh mist drifting across the lawn toward the house, a modern outdoor air-conditioning condenser unit on a concrete pad beside the house with correct proportions, no people, wide 16:9 composition."),
 "k3_rooftop_rtu": ("16:9", "Elevated aerial view at golden hour over the flat white roof of a low-rise commercial building near Charleston, a row of four packaged rooftop HVAC units on curbs with round condenser fans on top and service panels, galvanized ductwork, a small crew of three technicians in navy work uniforms seen from far away and from behind working at one unit, a cable-stayed bridge softly out of focus on the hazy horizon, long warm shadows, wide 16:9 composition."),
 "k4_storm_callout": ("16:9", "Night, heavy rain, a dark navy service van with no lettering parked in a residential driveway, amber work lights on, two technicians in rain jackets seen from behind as dark silhouettes kneeling beside an outdoor air-conditioning condenser lit by a headlamp beam, wet reflective pavement, a distant lightning flash lighting low clouds over palmetto trees, cool teal shadows with warm work-light highlights, wide 16:9 composition."),
 "k5_harbor_night": ("16:9", "Night over Charleston Harbor, the same still water and weathered wooden pier leading from the left foreground, a small lighthouse on a far point with its warm beam sweeping through light mist, calm reflections, a few distant harbor lights, deep navy sky with soft clouds, quiet and safe, wide 16:9 composition with the upper-right third open for a headline."),
 "k6_after_storm": ("16:9", "Morning after a storm in the Lowcountry: low sun breaking through clearing clouds over a tidal salt marsh, wet spartina grass glistening, a narrow wooden boardwalk crossing the marsh, a single egret far away, puddles reflecting the sky, total calm, wide 16:9 composition with large open sky."),
 "k7_crew_trucks": ("16:9", "Early morning in a quiet service yard, three dark navy service vans with no lettering parked in a row, rear doors open revealing organized shelves of copper line sets, gauges and parts, a group of four technicians in navy uniforms seen from behind and from a distance loading equipment, soft fog, long shadows, wide 16:9 composition, no faces visible."),
 "k8_marsh_air": ("16:9", "Low wide shot over a Lowcountry tidal marsh at dawn, soft streams of blue morning mist moving inland in long gentle ribbons toward a distant row of coastal houses among live oaks, still tidal creek reflecting brass sunrise light, wide 16:9 composition."),
 "k1m_harbor_dawn_mobile": ("9:16", "Blue-hour dawn over Charleston Harbor: still glassy water, a weathered wooden pier entering from the lower left, low blue fog drifting just above the water, faint silhouettes of distant moored sailboats, warm brass light glowing in the upper sky behind the fog, empty and quiet, tall vertical composition with the top third calm and open for a headline."),
 "k5m_harbor_night_mobile": ("9:16", "Night over Charleston Harbor, still water and a weathered wooden pier entering from the lower left, a small lighthouse on a far point with its warm beam sweeping through light mist, calm reflections, deep navy sky, tall vertical composition with the top third open for a headline."),
}

SHOTS.update({
 "k3_rooftop_rtu_v2": ("16:9", "High aerial view at golden hour over the flat white membrane roof of a low-rise commercial building near Charleston, a neat row of four large packaged rooftop HVAC units on curbs, each with two round condenser fans facing up on the top surface, plain metal panels with no labels, galvanized ductwork running across the roof, a crew of three tiny distant figures in plain dark navy work clothes with no lettering standing on the roof beside one unit, hazy coastal city and water on the horizon, long warm shadows, wide 16:9 composition."),
 "k4_storm_callout_v2": ("16:9", "Night, heavy rain, a dark navy cargo van with no lettering and a plain amber rotating beacon on the roof, parked in a residential driveway, its headlights on, two technicians in dark rain jackets seen from behind as silhouettes kneeling beside an outdoor air-conditioning condenser lit by a single warm headlamp beam, wet reflective pavement, a bright white lightning bolt far away lighting low clouds over palmetto trees, cool teal shadows, warm amber highlights, no purple, no red, wide 16:9 composition."),
 "k7_crew_trucks_v2": ("16:9", "Early morning in a quiet gravel service yard, three identical clean dark navy cargo vans with no lettering parked in a neat row with doors closed, ladders on roof racks, a group of four technicians in plain dark navy uniforms seen from behind and far away walking toward the vans carrying tool bags, soft low fog, long shadows, warm brass sunrise behind the vans, wide 16:9 composition, no faces visible."),
})

SHOTS.update({
 "k2m_lowcountry_house_mobile": ("9:16", "Early morning, a two-storey Lowcountry coastal house raised on brick piers with a deep two-level porch and louvered shutters, seen from the lawn, live oak branches with Spanish moss across the top of the frame, thin marsh mist drifting toward the house, an outdoor air-conditioning condenser on a pad beside the piers, no people, tall vertical composition with open sky at the top."),
 "k3m_rooftop_rtu_mobile": ("9:16", "High aerial view at golden hour looking down on the flat white membrane roof of a commercial building, a line of packaged rooftop HVAC units on curbs with round condenser fans facing up, plain metal panels with no labels, galvanized ductwork, long warm shadows, hazy coastal horizon at the top, tall vertical composition, no people."),
 "k4m_storm_callout_mobile": ("9:16", "Night, heavy rain, the rear of a dark navy cargo van with no lettering and a plain amber beacon on the roof parked in a driveway, one technician in a dark rain jacket seen from behind kneeling at an outdoor AC condenser lit by a warm headlamp beam, wet reflective pavement, a distant bright white lightning bolt over palmetto trees, no purple, no red, tall vertical composition."),
 "k6m_after_storm_mobile": ("9:16", "Morning after a storm over a Lowcountry tidal salt marsh, low sun breaking through clearing clouds, wet spartina grass glistening, a narrow wooden boardwalk leading into the marsh, puddles reflecting the sky, total calm, tall vertical composition with large open sky."),
})
only = sys.argv[1:] or list(SHOTS)
log = RAW / "prompts.md"
for name in only:
    ar, body = SHOTS[name]
    prompt = f"{body} {STYLE}"
    r = subprocess.run(["higgsfield","generate","create","soul_cinematic","--prompt",prompt,"--aspect_ratio",ar,"--quality","2k","--wait","--json"],capture_output=True,text=True)
    if r.returncode:
        print(name, "FAILED", r.stderr.strip()[:300]); continue
    job = json.loads(r.stdout)[0]
    url = job["result_url"]
    urllib.request.urlretrieve(url, RAW / f"{name}.png")
    with log.open("a") as f:
        f.write(f"\n## {name}\n- Model: soul_cinematic (Soul Cinema), quality 2k, aspect {ar}, 0.12 credits\n- Job: {job['id']} · seed {job['params'].get('seed')}\n- Date: {datetime.date.today()}\n- Prompt:\n\n```\n{prompt}\n```\n")
    print(name, "OK")
