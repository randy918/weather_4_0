#!/usr/bin/env python3
"""
=============================================================================
🤖 SKY ROBOT - Backend Automation Script
Version: 20l
Last Updated: 2026-12-05 02:24 pm
=============================================================================
Description:
Fetches weather, UV, and solar flare data to maintain the db.json database.

Changelog / Metadata:
- 2026-12-03 02:54 pm: Routed OpenWeather UV fetch through shared GoDaddy onecall-proxy.php (288/day cap) with hourly UV fallback and try/except guard so HTTP 429 never interrupts NOAA solar peak logging.
- 2026-11-08 11:25 am: Added division-based peak duration tracking (pk_flr_dur_mins, pk_r_dur_mins, pk_g_dur_mins, pk_s_dur_mins, pk_bz_dur_mins, pk_w_dur_mins) for the 4th peak line ("for 1hr 13m").
- 2026-11-08 09:33 am: Added peak timestamp tracking (pk_flr_time, pk_r_time, pk_g_time, pk_s_time, pk_bz_time, pk_w_time) for all 6 sun gauges.
- 2026-10-15: Added NOAA GOES >=10 MeV Proton Flux integration for Solar Radiation Storms (S-Scale: S0-S5).
- 2026-10-09: Added 30-day passive auto-backup feature for db.json.
- [Prior]: Initial script creation; OpenWeather & NOAA API integrations.
=============================================================================
"""

import json
import os
import urllib.request
from datetime import datetime, timezone, timedelta
try:
    import zoneinfo
except ImportError:
    zoneinfo = None

def get_central_now():
    try:
        if zoneinfo:
            return datetime.now(zoneinfo.ZoneInfo("America/Chicago"))
    except Exception:
        pass
    # Fallback for old servers or servers missing tzdata: UTC minus 5 hours
    return datetime.now(timezone.utc) - timedelta(hours=5)

current_time_str = get_central_now().strftime('%Y-%m-%d %I:%M:%S %p')
print(f"\\n--- RUN TIMESTAMP: {current_time_str} Central ---")
print("🤖 SKY ROBOT: Waking up...")

API_KEY = "d1a7fcdb2d6f38c6b216b37322444de9"
LAT = 36.10336
LON = -95.92734
PROXY_URL = f"https://randymillerportfolio.com/api/onecall-proxy.php?lat={LAT}&lon={LON}&units=imperial"
WEATHER_URL = f"https://api.openweathermap.org/data/3.0/onecall?lat={LAT}&lon={LON}&appid={API_KEY}&exclude=minutely,hourly,alerts&units=imperial"

# 1. Fetch REAL UV data via shared GoDaddy Sub-API cache first (0 extra OneCall calls when cache is warm)
live_data = {}
real_uv = 0.0
print("🤖 SKY ROBOT: Reaching out to shared GoDaddy Weather Sub-API...")
try:
    proxy_req = urllib.request.Request(PROXY_URL, headers={"User-Agent": "SkyRobot/2.0"})
    with urllib.request.urlopen(proxy_req, timeout=10) as resp:
        live_data = json.loads(resp.read())
    proxy_meta = live_data.get("_proxy", {})
    print(f"🤖 SKY ROBOT: Sub-API status={proxy_meta.get('cache_status', 'OK')} (calls today: {proxy_meta.get('calls_today', '?')})")
except Exception as proxy_err:
    print(f"⚠️ SKY ROBOT: Sub-API unreachable ({proxy_err}), trying direct OpenWeather...")
    try:
        direct_req = urllib.request.Request(WEATHER_URL, headers={"User-Agent": "SkyRobot/2.0"})
        with urllib.request.urlopen(direct_req, timeout=10) as resp:
            live_data = json.loads(resp.read())
    except Exception as owm_err:
        print(f"⚠️ SKY ROBOT: Direct OpenWeather also unavailable ({owm_err}); continuing with NOAA solar feeds.")

if isinstance(live_data, dict) and live_data:
    now_hour_sec = int(datetime.now(timezone.utc).timestamp() // 3600) * 3600
    curr_obj = live_data.get("current", {}) or {}
    curr_dt = curr_obj.get("dt", 0) or 0
    # If cached current is >1h old, extract current hour's UV from the 48-hour forecast array
    if (now_hour_sec - curr_dt) >= 3600 and isinstance(live_data.get("hourly"), list):
        upcoming = [h for h in live_data["hourly"] if isinstance(h, dict) and (h.get("dt", 0) or 0) >= now_hour_sec]
        if upcoming and isinstance(upcoming[0].get("uvi"), (int, float)):
            real_uv = float(upcoming[0]["uvi"])
        else:
            real_uv = float(curr_obj.get("uvi", 0.0) or 0.0)
    else:
        real_uv = float(curr_obj.get("uvi", 0.0) or 0.0)

print(f"🤖 SKY ROBOT: Current UV is {real_uv}")

now_utc_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

# Fetch NOAA X-ray Flux for Solar Flares and Radio Blackouts
print("🤖 SKY ROBOT: Reaching out to NOAA SWPC for Solar Flares...")
NOAA_URL = "https://services.swpc.noaa.gov/json/goes/primary/xrays-6-hour.json"
real_flux = 0.0
flare_cls = "A"
real_flare_str = "A1.0"
r_cls = "R0"
r_val = 0.1
xray_time_tag = now_utc_iso
primary_readings = []

try:
    req_noaa = urllib.request.urlopen(NOAA_URL)
    noaa_data = json.loads(req_noaa.read())
    primary_readings = [d for d in noaa_data if d.get("energy") == "0.1-0.8nm" and isinstance(d.get("flux"), float)]
    if primary_readings:
        real_flux = primary_readings[-1]["flux"]
        xray_time_tag = primary_readings[-1].get("time_tag") or now_utc_iso
        
        # Calculate Flare Class
        if real_flux < 1e-7:
            flare_cls, flare_val = "A", real_flux / 1e-8
        elif real_flux < 1e-6:
            flare_cls, flare_val = "B", real_flux / 1e-7
        elif real_flux < 1e-5:
            flare_cls, flare_val = "C", real_flux / 1e-6
        elif real_flux < 1e-4:
            flare_cls, flare_val = "M", real_flux / 1e-5
        else:
            flare_cls, flare_val = "X", real_flux / 1e-4
        real_flare_str = f"{flare_cls}{flare_val:.1f}"
        
        # Calculate Radio Blackout Class
        if real_flux < 1e-5:
            r_cls, r_val = "R0", max(0.1, min(0.9, (real_flux / 1e-5) * 0.8 + 0.1))
        elif real_flux < 5e-5:
            r_cls, r_val = "R1", 1.0 + ((real_flux - 1e-5) / 4e-5) * 1.5
        elif real_flux < 1e-4:
            r_cls, r_val = "R2", 2.5 + ((real_flux - 5e-5) / 5e-5) * 2.5
        elif real_flux < 1e-3:
            r_cls, r_val = "R3", 5.0 + ((real_flux - 1e-4) / 9e-4) * 10.0
        elif real_flux < 2e-3:
            r_cls, r_val = "R4", 15.0 + ((real_flux - 1e-3) / 1e-3) * 10.0
        else:
            r_cls, r_val = "R5", 25.0 + min(15.0, ((real_flux - 2e-3) / 1e-3) * 10.0)
            
        print(f"🤖 SKY ROBOT: Current Flux is {real_flux}. Flare: {real_flare_str}, Radio Blackout: {r_cls} ({r_val:.1f})")
except Exception as e:
    print(f"🤖 SKY ROBOT: Failed to fetch from NOAA (X-ray): {e}")

# Fetch NOAA Planetary K-index for Geomagnetic Storms (G-Scale)
print("🤖 SKY ROBOT: Reaching out to NOAA SWPC for Geomagnetic Storms...")
NOAA_KP_URL = "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json"
real_kp = 0.0
g_cls = "G0"
kp_time_tag = now_utc_iso

try:
    req_kp = urllib.request.urlopen(NOAA_KP_URL)
    kp_data = json.loads(req_kp.read())
    # data is [{"time_tag": "...", "Kp": 2.33, ...}, ...]
    if isinstance(kp_data, list) and len(kp_data) > 0:
        latest = kp_data[-1]
        if "Kp" in latest:
            real_kp = float(latest["Kp"])
            kp_time_tag = latest.get("time_tag") or now_utc_iso
            
            # Calculate Geomagnetic Storm Class
            if real_kp < 5:
                g_cls = "G0"
            elif real_kp < 6:
                g_cls = "G1"
            elif real_kp < 7:
                g_cls = "G2"
            elif real_kp < 8:
                g_cls = "G3"
            elif real_kp < 9:
                g_cls = "G4"
            else:
                g_cls = "G5"
            print(f"🤖 SKY ROBOT: Current Kp Index is {real_kp:.1f}. Geomagnetic Storm: {g_cls}")
except Exception as e:
    print(f"🤖 SKY ROBOT: Failed to fetch from NOAA (Kp-index): {e}")

# Fetch NOAA Solar Radiation Storms (>=10 MeV Protons, S-Scale)
print("🤖 SKY ROBOT: Reaching out to NOAA SWPC for Solar Radiation Storms (Protons)...")
NOAA_PROTON_URL = "https://services.swpc.noaa.gov/json/goes/primary/integral-protons-plot-6-hour.json"
real_proton_flux = 0.0
s_cls = "S0"
s_val = 0.2
proton_time_tag = now_utc_iso
proton_readings = []

try:
    req_proton = urllib.request.urlopen(NOAA_PROTON_URL)
    proton_data = json.loads(req_proton.read())
    proton_readings = [d for d in proton_data if d.get("energy") == ">=10 MeV" and isinstance(d.get("flux"), (int, float))]
    if proton_readings:
        real_proton_flux = float(proton_readings[-1]["flux"])
        proton_time_tag = proton_readings[-1].get("time_tag") or now_utc_iso
        s_val = round(real_proton_flux, 1)

        # Calculate Solar Radiation Storm Class (S0 - S5)
        if real_proton_flux >= 100000:
            s_cls = "S5"
        elif real_proton_flux >= 10000:
            s_cls = "S4"
        elif real_proton_flux >= 1000:
            s_cls = "S3"
        elif real_proton_flux >= 100:
            s_cls = "S2"
        elif real_proton_flux >= 10:
            s_cls = "S1"
        else:
            s_cls = "S0"

        print(f"🤖 SKY ROBOT: Current Proton Flux is {real_proton_flux:.3f} pfu. Solar Radiation Storm: {s_cls} ({s_val:.1f} pfu)")
except Exception as e:
    print(f"🤖 SKY ROBOT: Failed to fetch from NOAA (Protons): {e}")

# Fetch NOAA Solar Wind Bz (IMF Magnetic Gatekeeper)
print("🤖 SKY ROBOT: Reaching out to NOAA SWPC for Solar Wind Bz (IMF)...")
NOAA_BZ_URL = "https://services.swpc.noaa.gov/products/summary/solar-wind-mag-field.json"
real_bz = 1.2
bz_cls = "BZ0"
bz_time_tag = now_utc_iso

try:
    req_bz = urllib.request.urlopen(NOAA_BZ_URL)
    bz_data = json.loads(req_bz.read())
    if isinstance(bz_data, list) and len(bz_data) > 0:
        latest_bz = bz_data[0]
        if "bz_gsm" in latest_bz and latest_bz["bz_gsm"] is not None:
            real_bz = float(latest_bz["bz_gsm"])
            bz_time_tag = latest_bz.get("time_tag") or now_utc_iso
            if real_bz >= 0:
                bz_cls = "BZ0"
            elif real_bz >= -5:
                bz_cls = "BZ1"
            elif real_bz >= -10:
                bz_cls = "BZ2"
            elif real_bz >= -15:
                bz_cls = "BZ3"
            elif real_bz >= -20:
                bz_cls = "BZ4"
            else:
                bz_cls = "BZ5"
            print(f"🤖 SKY ROBOT: Current IMF Bz is {real_bz:+.1f} nT. Magnetic Gatekeeper: {bz_cls}")
except Exception as e:
    print(f"🤖 SKY ROBOT: Failed to fetch from NOAA (Bz): {e}")

# Fetch NOAA Solar Wind Speed (The Energy Level)
print("🤖 SKY ROBOT: Reaching out to NOAA SWPC for Solar Wind Speed...")
NOAA_SPEED_URL = "https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json"
real_speed = 474.0
w_cls = "W1"
speed_time_tag = now_utc_iso

try:
    req_speed = urllib.request.urlopen(NOAA_SPEED_URL)
    speed_data = json.loads(req_speed.read())
    if isinstance(speed_data, list) and len(speed_data) > 0:
        latest_speed = speed_data[0]
        if "proton_speed" in latest_speed and latest_speed["proton_speed"] is not None:
            real_speed = float(latest_speed["proton_speed"])
            speed_time_tag = latest_speed.get("time_tag") or now_utc_iso
            if real_speed < 400:
                w_cls = "W0"
            elif real_speed < 500:
                w_cls = "W1"
            elif real_speed < 600:
                w_cls = "W2"
            elif real_speed < 700:
                w_cls = "W3"
            elif real_speed < 800:
                w_cls = "W4"
            else:
                w_cls = "W5"
            print(f"🤖 SKY ROBOT: Current Solar Wind Speed is {real_speed:.0f} km/s. Energy Level: {w_cls}")
except Exception as e:
    print(f"🤖 SKY ROBOT: Failed to fetch from NOAA (Wind Speed): {e}")

# 2. Open our Database (or create it if it doesn't exist yet!)
script_dir = os.path.dirname(os.path.abspath(__file__))
db_path = os.path.join(script_dir, "data", "db.json")

print(f"🤖 SKY ROBOT: My script directory is {script_dir}")
print(f"🤖 SKY ROBOT: I will try to save the database to {db_path}")

# Make sure the folder exists
os.makedirs(os.path.dirname(db_path), exist_ok=True)

if not os.path.exists(db_path):
    print("🤖 SKY ROBOT: No database found! Creating a brand new one from scratch...")
    database = {"data_records": []}
else:
    with open(db_path, "r") as file:
        database = json.load(file)

# 3. Figure out what "Today" is in Central Time
today_str = get_central_now().strftime("%Y-%m-%d")

# 4. Search for Today's record, or create it if it's a new day
today_record = None
for record in database["data_records"]:
    if record["dt_record"] == today_str:
        today_record = record
        break

if not today_record:
    print(f"🤖 SKY ROBOT: Creating a brand new record for {today_str}!")
    today_record = {
        "dt_record": today_str,
        "last_run_utc": None,
        "pk_uv_val": 0.0,
        "pk_flr_cls": "A1.0",
        "pk_flr_time": xray_time_tag,
        "pk_flr_dur_mins": 0,
        "pk_r_cls": "R0",
        "pk_r_val": 0.1,
        "pk_r_time": xray_time_tag,
        "pk_r_dur_mins": 0,
        "pk_g_cls": "G0",
        "pk_g_val": 0.0,
        "pk_g_time": kp_time_tag,
        "pk_g_dur_mins": 0,
        "pk_s_cls": "S0",
        "pk_s_val": 0.2,
        "pk_s_time": proton_time_tag,
        "pk_s_dur_mins": 0,
        "pk_bz_cls": "BZ0",
        "pk_bz_val": 1.2,
        "pk_bz_time": bz_time_tag,
        "pk_bz_dur_mins": 0,
        "pk_w_cls": "W1",
        "pk_w_val": 474,
        "pk_w_time": speed_time_tag,
        "pk_w_dur_mins": 0,
        "pk_xray_flux": 0.0,
        "pk_kp_index": 0.0,
        "pk_proton_flux": 0.0,
        "av_wnd_mph": 0.0,
        "is_rain_day": False
    }
    database["data_records"].append(today_record)
else:
    # Ensure backward compatibility for today's record if created earlier
    if "pk_s_cls" not in today_record:
        today_record["pk_s_cls"] = "S0"
        today_record["pk_s_val"] = 0.2
        today_record["pk_proton_flux"] = 0.0
    if "pk_bz_cls" not in today_record:
        today_record["pk_bz_cls"] = "BZ0"
        today_record["pk_bz_val"] = 1.2
    if "pk_w_cls" not in today_record:
        today_record["pk_w_cls"] = "W1"
        today_record["pk_w_val"] = 474
    if "pk_flr_time" not in today_record:
        today_record["pk_flr_time"] = xray_time_tag
    if "pk_r_time" not in today_record:
        today_record["pk_r_time"] = xray_time_tag
    if "pk_g_time" not in today_record:
        today_record["pk_g_time"] = kp_time_tag
    if "pk_s_time" not in today_record:
        today_record["pk_s_time"] = proton_time_tag
    if "pk_bz_time" not in today_record:
        today_record["pk_bz_time"] = bz_time_tag
    if "pk_w_time" not in today_record:
        today_record["pk_w_time"] = speed_time_tag
    for dur_key in ("pk_flr_dur_mins", "pk_r_dur_mins", "pk_g_dur_mins", "pk_s_dur_mins", "pk_bz_dur_mins", "pk_w_dur_mins"):
        if dur_key not in today_record:
            today_record[dur_key] = 1

# Calculate elapsed minutes since last run of sky_robot.py today
now_utc_dt = datetime.now(timezone.utc)
elapsed_mins = 1
last_run_str = today_record.get("last_run_utc")
if last_run_str:
    try:
        prev_utc_dt = datetime.strptime(last_run_str, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
        diff_mins = round((now_utc_dt - prev_utc_dt).total_seconds() / 60.0)
        elapsed_mins = max(1, min(60, diff_mins))
    except Exception:
        elapsed_mins = 1
today_record["last_run_utc"] = now_utc_iso

# Snapshot previous peak divisions before checking for new peak records
old_flr_div = str(today_record.get("pk_flr_cls", "A1.0")).strip()[:1].upper()
old_r_div = str(today_record.get("pk_r_cls", "R0")).strip().upper()
old_g_div = str(today_record.get("pk_g_cls", "G0")).strip().upper()
old_s_div = str(today_record.get("pk_s_cls", "S0")).strip().upper()
old_bz_div = str(today_record.get("pk_bz_cls", "BZ0")).strip().upper()
old_w_div = str(today_record.get("pk_w_cls", "W1")).strip().upper()

# 5. Check if the current UV broke the daily record!
if real_uv > today_record.get("pk_uv_val", 0.0):
    print(f"🤖 SKY ROBOT: New UV Peak! {real_uv} is higher than the old peak of {today_record.get('pk_uv_val', 0.0)}")
    today_record["pk_uv_val"] = real_uv
else:
    print(f"🤖 SKY ROBOT: UV Peak remains at {today_record.get('pk_uv_val', 0.0)}")

# 5b. Check if the current X-ray flux broke the daily record!
if real_flux > today_record.get("pk_xray_flux", 0.0):
    print(f"🤖 SKY ROBOT: New Solar Flare Peak! {real_flare_str} broke the old record.")
    today_record["pk_xray_flux"] = real_flux
    today_record["pk_flr_cls"] = real_flare_str
    today_record["pk_flr_time"] = xray_time_tag
    today_record["pk_r_cls"] = r_cls
    today_record["pk_r_val"] = round(r_val, 1)
    today_record["pk_r_time"] = xray_time_tag
else:
    print(f"🤖 SKY ROBOT: Solar Flare Peak remains at {today_record.get('pk_flr_cls', 'Unknown')}")

# 5c. Check if the current Kp index broke the daily record!
if real_kp > today_record.get("pk_kp_index", 0.0):
    print(f"🤖 SKY ROBOT: New Geomagnetic Peak! {g_cls} ({real_kp:.1f} Kp) broke the old record.")
    today_record["pk_kp_index"] = real_kp
    today_record["pk_g_cls"] = g_cls
    today_record["pk_g_val"] = round(real_kp, 1)
    today_record["pk_g_time"] = kp_time_tag
else:
    print(f"🤖 SKY ROBOT: Geomagnetic Peak remains at {today_record.get('pk_g_cls', 'G0')} ({today_record.get('pk_kp_index', 0.0):.1f} Kp)")

# 5d. Check if the current proton flux broke the daily record!
if real_proton_flux > today_record.get("pk_proton_flux", 0.0):
    print(f"🤖 SKY ROBOT: New Solar Radiation Storm Peak! {s_cls} ({s_val:.1f} pfu) broke the old record.")
    today_record["pk_proton_flux"] = real_proton_flux
    today_record["pk_s_cls"] = s_cls
    today_record["pk_s_val"] = s_val
    today_record["pk_s_time"] = proton_time_tag
else:
    print(f"🤖 SKY ROBOT: Solar Radiation Storm Peak remains at {today_record.get('pk_s_cls', 'S0')} ({today_record.get('pk_s_val', 0.2):.1f} pfu)")

# 5e. Check if the current IMF Bz broke the daily peak Southward record!
# In space weather, more negative Bz (Southward) represents the stronger event.
if real_bz < today_record.get("pk_bz_val", 1.2):
    print(f"🤖 SKY ROBOT: New IMF Bz Peak! {bz_cls} ({real_bz:+.1f} nT) is more Southward than old peak.")
    today_record["pk_bz_val"] = round(real_bz, 1)
    today_record["pk_bz_cls"] = bz_cls
    today_record["pk_bz_time"] = bz_time_tag
else:
    print(f"🤖 SKY ROBOT: IMF Bz Peak remains at {today_record.get('pk_bz_cls', 'BZ0')} ({today_record.get('pk_bz_val', 1.2):+.1f} nT)")

# 5f. Check if the current Solar Wind Speed broke the daily record!
if real_speed > today_record.get("pk_w_val", 0):
    print(f"🤖 SKY ROBOT: New Solar Wind Speed Peak! {w_cls} ({real_speed:.0f} km/s) broke the old record.")
    today_record["pk_w_val"] = round(real_speed)
    today_record["pk_w_cls"] = w_cls
    today_record["pk_w_time"] = speed_time_tag
else:
    print(f"🤖 SKY ROBOT: Solar Wind Speed Peak remains at {today_record.get('pk_w_cls', 'W1')} ({today_record.get('pk_w_val', 474):.0f} km/s)")

# 5g. Update division-based peak durations (in minutes) for all 6 sun gauges
def update_division_duration(dur_key, old_div, new_peak_div, curr_div, elapsed):
    prev_dur = int(today_record.get(dur_key, 0) or 0)
    if new_peak_div != old_div:
        # Entered a brand new higher division today; start counting from this interval
        today_record[dur_key] = max(1, elapsed)
    elif curr_div == new_peak_div:
        # Still in (or returned to) the daily peak division; accumulate elapsed minutes
        today_record[dur_key] = max(1, prev_dur + elapsed)
    else:
        # Currently below the daily peak division; preserve accumulated duration
        today_record[dur_key] = max(1, prev_dur)

new_flr_div = str(today_record.get("pk_flr_cls", "A1.0")).strip()[:1].upper()
new_r_div = str(today_record.get("pk_r_cls", "R0")).strip().upper()
new_g_div = str(today_record.get("pk_g_cls", "G0")).strip().upper()
new_s_div = str(today_record.get("pk_s_cls", "S0")).strip().upper()
new_bz_div = str(today_record.get("pk_bz_cls", "BZ0")).strip().upper()
new_w_div = str(today_record.get("pk_w_cls", "W1")).strip().upper()

update_division_duration("pk_flr_dur_mins", old_flr_div, new_flr_div, flare_cls.upper(), elapsed_mins)
update_division_duration("pk_r_dur_mins", old_r_div, new_r_div, r_cls.upper(), elapsed_mins)
update_division_duration("pk_g_dur_mins", old_g_div, new_g_div, g_cls.upper(), elapsed_mins)
update_division_duration("pk_s_dur_mins", old_s_div, new_s_div, s_cls.upper(), elapsed_mins)
update_division_duration("pk_bz_dur_mins", old_bz_div, new_bz_div, bz_cls.upper(), elapsed_mins)
update_division_duration("pk_w_dur_mins", old_w_div, new_w_div, w_cls.upper(), elapsed_mins)

# 6. Update the system timestamp and save it perfectly formatted for Earth
database["sys_last_upd"] = get_central_now().strftime("%Y-%m-%d %I:%M %p")
with open(db_path, "w") as file:
    json.dump(database, file, indent=3)

# 7. Passively create a daily backup and clean up files older than 30 days
backup_dir = os.path.join(os.path.dirname(db_path), "backup-json")
os.makedirs(backup_dir, exist_ok=True)
backup_path = os.path.join(backup_dir, f"db_{today_str}.json")

with open(backup_path, "w") as b_file:
    json.dump(database, b_file, indent=3)

thirty_days_ago = get_central_now() - timedelta(days=30)
for filename in os.listdir(backup_dir):
    if filename.startswith("db_") and filename.endswith(".json"):
        date_str = filename.replace("db_", "").replace(".json", "")
        try:
            file_date = datetime.strptime(date_str, "%Y-%m-%d")
            if file_date.date() < thirty_days_ago.date():
                os.remove(os.path.join(backup_dir, filename))
                print(f"🤖 SKY ROBOT: Erased old backup {filename}")
        except ValueError:
            pass

print("🤖 SKY ROBOT: I have updated db.json and created a daily backup. Going back to sleep!")
