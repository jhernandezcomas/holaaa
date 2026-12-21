#!/usr/bin/env python3
"""v3 video clips: Kling 3.0 Omni (kling_o3_image_reference), 1080p pro, 5 s, image → video.
Usage: gen_videos_v3.py <clip> [...]   Logs prompts to assets/raw/v3/videos/prompts.md"""
import json, subprocess, sys, urllib.request, pathlib, datetime
ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "assets/raw/v3"; OUT = RAW / "videos"; OUT.mkdir(exist_ok=True)
COMMON = " Real documentary footage on a tripod, natural light, realistic motion, no cuts, no text changes; any logo on the van stays perfectly sharp and unchanged; people keep their faces turned away from the camera."
CLIPS = {
 "hero": ("k1_harbor", "Very slow, smooth dolly forward along the Battery seawall. The harbor water ripples and glints, the sailboat drifts slowly to the right, palm fronds move gently in the sea breeze, soft clouds drift. Calm and peaceful."),
 "crew": ("k3_crew", "The two technicians keep working on the outdoor AC unit: one adjusts the gauge hoses, the other checks the service panel. Spanish moss sways gently, leaf shadows move slightly on the white siding. The van stays parked."),
 "storm": ("k6_storm", "Heavy rain keeps falling and splashing on the wet driveway, the amber roof beacon on the van flashes and rotates, the technicians keep working under the work light, a distant lightning bolt flickers once in the clouds. Locked-off camera."),
 "p1": ("p1_call", "The dispatcher talks on the headset and types on the keyboard, then clicks to book a time slot on the calendar on screen. The palmetto outside the window moves in the breeze. Locked-off camera."),
 "p2": ("k9_van_house", "The service van is parked at the curb. Very slow camera push-in toward the van. Palm fronds and the picket-fence shadows move gently in the breeze, a light breeze moves the leaves. The van does not move."),
 "p3": ("p3_diagnose", "The technician reads the digital gauge manifold and slightly adjusts the blue hose valve, then looks at the unit's service valves. Palmettos sway behind him. The van in the background stays parked. Locked-off camera."),
 "p4": ("p4_clean", "The technician sweeps the garden-hose spray slowly across the condenser coil, water sparkling in the sunlight and dripping down the fins. Palmettos move in the breeze. The van in the background stays parked. Locked-off camera."),
 "p5": ("p5_test", "The technician taps the smart thermostat on the wall twice to set the temperature, keeping his back to the camera. The sheer curtains sway very slightly. No visible mist, vapor or smoke from the vent. Locked-off camera, the room stays still."),
}
log = OUT / "prompts.md"
if not log.exists(): log.write_text("# v3 video clips (Kling 3.0 Omni, 1080p pro, 5 s, image-to-video)\n")
for name in sys.argv[1:]:
    src, motion = CLIPS[name]
    prompt = motion + COMMON
    up = subprocess.run(["higgsfield", "upload", "create", str(RAW / f"{src}.png"), "--json"], capture_output=True, text=True)
    if up.returncode: print(name, "UPLOAD FAILED", up.stderr[-200:]); continue
    uid = json.loads(up.stdout)["id"]
    r = subprocess.run(["higgsfield", "generate", "create", "kling_o3_image_reference", "--prompt", prompt, "--image", uid,
                        "--duration", "5", "--mode", "pro", "--sound", "off", "--aspect_ratio", "16:9", "--wait", "--wait-timeout", "25m", "--json"],
                       capture_output=True, text=True)
    if r.returncode: print(name, "FAILED", (r.stderr or r.stdout)[-300:]); continue
    job = json.loads(r.stdout)[0]
    urllib.request.urlretrieve(job["result_url"], OUT / f"{name}.mp4")
    with log.open("a") as f:
        f.write(f"\n## {name}\n- Start image: {src}.png · Job: {job['id']} · {datetime.date.today()}\n\n```\n{prompt}\n```\n")
    print(name, "OK")
