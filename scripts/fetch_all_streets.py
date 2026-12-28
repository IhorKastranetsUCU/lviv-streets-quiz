import json
import math
import os
import re
import urllib.request
import urllib.parse
from collections import defaultdict

with open("/Users/ihor/lviv-streets-quiz/data/districts.json", encoding="utf-8") as f:
    districts = json.load(f)

def point_in_ring(lat, lon, ring):
    inside = False
    n = len(ring)
    j = n - 1
    for i in range(n):
        yi, xi = ring[i]
        yj, xj = ring[j]
        if ((yi > lat) != (yj > lat)) and (lon < (xj - xi) * (lat - yi) / (yj - yi + 1e-15) + xi):
            inside = not inside
        j = i
    return inside

def detect_district(lat, lon):
    for d in districts:
        for ring in d["rings"]:
            if point_in_ring(lat, lon, ring):
                return d["shortName"]
    # Fallback: nearest district center
    best = min(districts, key=lambda d: math.hypot(lat - d["center"][0], lon - d["center"][1]))
    return best["shortName"]

def haversine_m(p1, p2):
    R = 6371000
    lat1, lon1 = math.radians(p1[0]), math.radians(p1[1])
    lat2, lon2 = math.radians(p2[0]), math.radians(p2[1])
    dlat, dlon = lat2 - lat1, lon2 - lon1
    a = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))

def perp_dist(pt, start, end):
    x, y = pt
    x1, y1 = start
    x2, y2 = end
    dx, dy = x2 - x1, y2 - y1
    if dx == 0 and dy == 0:
        return math.hypot(x - x1, y - y1)
    t = max(0.0, min(1.0, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)))
    return math.hypot(x - (x1 + t * dx), y - (y1 + t * dy))

def simplify_dp(pts, eps=0.00005):
    if len(pts) <= 2:
        return pts
    max_d = 0.0
    idx = 0
    for i in range(1, len(pts) - 1):
        d = perp_dist(pts[i], pts[0], pts[-1])
        if d > max_d:
            max_d = d
            idx = i
    if max_d > eps:
        left = simplify_dp(pts[:idx + 1], eps)
        right = simplify_dp(pts[idx:], eps)
        return left[:-1] + right
    return [pts[0], pts[-1]]

def merge_segments(segments):
    if not segments:
        return []
    remaining = [list(s) for s in segments]
    merged = []
    while remaining:
        chain = remaining.pop(0)
        changed = True
        while changed:
            changed = False
            for i in range(len(remaining) - 1, -1, -1):
                seg = remaining[i]
                if chain[-1] == seg[0]:
                    chain.extend(seg[1:])
                    remaining.pop(i)
                    changed = True
                elif chain[-1] == seg[-1]:
                    chain.extend(reversed(seg[:-1]))
                    remaining.pop(i)
                    changed = True
                elif chain[0] == seg[-1]:
                    chain = seg[:-1] + chain
                    remaining.pop(i)
                    changed = True
                elif chain[0] == seg[0]:
                    chain = list(reversed(seg[1:])) + chain
                    remaining.pop(i)
                    changed = True
        merged.append(simplify_dp(chain))
    return merged

def seg_len(s):
    return sum(haversine_m(s[i], s[i + 1]) for i in range(len(s) - 1))

def compute_center(segs):
    longest = max(segs, key=seg_len)
    half = seg_len(longest) / 2.0
    acc = 0.0
    for i in range(len(longest) - 1):
        d = haversine_m(longest[i], longest[i + 1])
        if acc + d >= half and d > 0:
            t = (half - acc) / d
            return [
                round(longest[i][0] + t * (longest[i + 1][0] - longest[i][0]), 5),
                round(longest[i][1] + t * (longest[i + 1][1] - longest[i][1]), 5),
            ]
        acc += d
    return longest[len(longest) // 2]

def clean_display_name(name):
    n = name.strip()
    n = n.replace("ʼ", "'").replace("’", "'")
    return n

# Query ALL named streets strictly inside Lviv city proper (relation 2032280)
query = """
[out:json][timeout:120];
rel(2032280);map_to_area->.lviv;
(
  way["highway"~"^(trunk|primary|secondary|tertiary|pedestrian|residential|living_street|unclassified)$"]["name"](area.lviv);
);
out geom;
"""

print("Fetching ALL Lviv streets from Overpass API...")
req = urllib.request.Request(
    "https://overpass-api.de/api/interpreter",
    data=urllib.parse.urlencode({"data": query}).encode("utf-8"),
    headers={"Accept": "application/json", "User-Agent": "LvivKnowledgeQuiz/1.0"}
)
with urllib.request.urlopen(req, timeout=150) as resp:
    raw = json.loads(resp.read().decode("utf-8"))

elements = raw.get("elements", [])
print(f"Fetched {len(elements)} raw OSM ways")

# Load our curated top 100 hints so popular streets keep rich hints!
with open("/Users/ihor/lviv-streets-quiz/streets_data.json", encoding="utf-8") as f:
    top100 = json.load(f)

top100_by_norm = {}
for s in top100:
    norm = re.sub(r"^(вул\.|вулиця|проспект|площа|проїзд)\s+", "", s["name"].lower().replace("ʼ", "'").replace("’", "'")).strip()
    top100_by_norm[norm] = s

# Group ways by (normalized name, district) so e.g. a street in Bryukhovychi doesn't merge with Center
ways_by_name = defaultdict(list)
for el in elements:
    if el.get("type") != "way":
        continue
    tags = el.get("tags", {})
    name = tags.get("name", "").strip()
    geom = el.get("geometry", [])
    if not name or len(geom) < 2:
        continue
    # Skip non-street names (numbers, pure service/unnamed)
    if len(name) < 3:
        continue
    # Must contain Ukrainian street word or be a known square/avenue/lane
    pts = [[round(p["lat"], 5), round(p["lon"], 5)] for p in geom]
    mid = pts[len(pts) // 2]
    # Check strictly inside one of the 6 districts (excludes Vynnyky/Briukhovychi/Rudne if outside polygon)
    dist = None
    for d in districts:
        for ring in d["rings"]:
            if point_in_ring(mid[0], mid[1], ring):
                dist = d["shortName"]
                break
        if dist:
            break
    if not dist:
        continue
    disp = clean_display_name(name)
    ways_by_name[(disp, dist)].append(pts)

# Merge same-name streets that cross a district border?
# Keep per-district slices for district quizzes AND merge full city streets for "All Lviv"
def slugify(s):
    return re.sub(r"[^a-zA-Z0-9а-яА-ЯіІїЇєЄґҐ]+", "-", s.lower()).strip("-")

# Build per-district lists
by_district = defaultdict(list)
global_ways = defaultdict(list)

for (name, dist), segs in ways_by_name.items():
    # Filter only valid Lviv street names (exclude random paths or duplicate prefixes)
    merged = merge_segments(segs)
    length_m = round(sum(seg_len(s) for s in merged))
    if length_m < 25:
        continue
    all_pts = [p for s in merged for p in s]
    lats = [p[0] for p in all_pts]
    lons = [p[1] for p in all_pts]
    norm = re.sub(r"^(вулиця|проспект|площа|провулок|проїзд|алея|узвіз|набережна|бульвар)\s+", "", name.lower()).strip()
    norm_no_suffix = re.sub(r"\s+(вулиця|проспект|площа|провулок|проїзд)$", "", norm).strip()
    info = top100_by_norm.get(norm_no_suffix)
    center = compute_center(merged)
    item = {
        "id": f"all-{slugify(dist)}-{slugify(name)}"[:64],
        "name": name,
        "district": dist,
        "isCenter": bool(info and info["isCenter"]),
        "isTop25": bool(info and info["isTop25"]),
        "hint": info["hint"] if info else f"{dist} район Львова",
        "lengthM": length_m,
        "center": center,
        "bounds": [[min(lats), min(lons)], [max(lats), max(lons)]],
        "segments": merged,
    }
    by_district[dist].append(item)
    global_ways[name].extend((dist, s) for s in segs)

# Save each district file (super compact!)
os.makedirs("/Users/ihor/lviv-streets-quiz/data", exist_ok=True)
total_dist_count = 0
for d in districts:
    dn = d["shortName"]
    items = sorted(by_district[dn], key=lambda x: x["name"])
    # Deduplicate IDs if any collision
    seen = {}
    for it in items:
        base = it["id"]
        if base in seen:
            seen[base] += 1
            it["id"] = f"{base}-{seen[base]}"
        else:
            seen[base] = 0
    total_dist_count += len(items)
    path_js = f"/Users/ihor/lviv-streets-quiz/data/streets_{slugify(dn)}.js"
    # Store compactly in window.LVIV_DISTRICT_STREETS[districtName]
    payload = json.dumps(items, ensure_ascii=False, separators=(",", ":"))
    with open(path_js, "w", encoding="utf-8") as f:
        f.write(f'window.LVIV_DISTRICT_STREETS = window.LVIV_DISTRICT_STREETS || {{}}; window.LVIV_DISTRICT_STREETS[{json.dumps(dn, ensure_ascii=False)}] = {payload};\n')
    print(f"  {dn:16s}: {len(items):4d} streets ({os.path.getsize(path_js)/1024:.1f} KB)")

# Build unified "All Lviv Streets" list (deduped across borders)
all_streets = []
for name, dist_segs in sorted(global_ways.items()):
    # Primary district = district with most segments
    dist_counts = defaultdict(int)
    segs = []
    for dist, s in dist_segs:
        dist_counts[dist] += 1
        segs.append(s)
    main_dist = max(dist_counts, key=dist_counts.get)
    merged = merge_segments(segs)
    length_m = round(sum(seg_len(s) for s in merged))
    if length_m < 25:
        continue
    all_pts = [p for s in merged for p in s]
    lats = [p[0] for p in all_pts]
    lons = [p[1] for p in all_pts]
    norm = re.sub(r"^(вулиця|проспект|площа|провулок|проїзд|алея|узвіз|набережна|бульвар)\s+", "", name.lower()).strip()
    norm_no_suffix = re.sub(r"\s+(вулиця|проспект|площа|провулок|проїзд)$", "", norm).strip()
    info = top100_by_norm.get(norm_no_suffix)
    all_streets.append({
        "id": f"city-{len(all_streets)}",
        "name": name,
        "district": main_dist,
        "isCenter": bool(info and info["isCenter"]),
        "isTop25": bool(info and info["isTop25"]),
        "hint": info["hint"] if info else f"{main_dist} район Львова",
        "lengthM": length_m,
        "center": compute_center(merged),
        "bounds": [[min(lats), min(lons)], [max(lats), max(lons)]],
        "segments": merged,
    })

all_js_path = "/Users/ihor/lviv-streets-quiz/data/streets_all.js"
with open(all_js_path, "w", encoding="utf-8") as f:
    f.write("window.LVIV_ALL_STREETS = " + json.dumps(all_streets, ensure_ascii=False, separators=(",", ":")) + ";\n")

print(f"TOTAL UNIQUE ALL-LVIV STREETS: {len(all_streets)} ({os.path.getsize(all_js_path)/1024:.1f} KB)")
