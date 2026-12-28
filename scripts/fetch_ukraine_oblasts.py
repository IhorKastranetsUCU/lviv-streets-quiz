import json
import math
import os
import urllib.request
import urllib.parse

# Fetch all 27 admin_level=4 boundaries of Ukraine (24 oblasts + Kyiv + Crimea + Sevastopol)
query = """
[out:json][timeout:120];
rel(60199);map_to_area->.ua;
(
  rel["boundary"="administrative"]["admin_level"="4"](area.ua);
);
out geom;
"""

print("Fetching Ukraine oblast boundaries from Overpass API...")
req = urllib.request.Request(
    "https://overpass-api.de/api/interpreter",
    data=urllib.parse.urlencode({"data": query}).encode("utf-8"),
    headers={"Accept": "application/json", "User-Agent": "UkraineKnowledgeHub/1.0"}
)
with urllib.request.urlopen(req, timeout=150) as resp:
    raw = json.loads(resp.read().decode("utf-8"))

elements = raw.get("elements", [])
print(f"Fetched {len(elements)} admin_level=4 relations")

NAME_TO_ID = {
    "Київ": "kyiv-city",
    "Львівська область": "lviv",
    "Вінницька область": "vinnytsia",
    "Волинська область": "volyn",
    "Дніпропетровська область": "dnipro",
    "Донецька область": "donetsk",
    "Житомирська область": "zhytomyr",
    "Закарпатська область": "zakarpattia",
    "Запорізька область": "zaporizhzhia",
    "Івано-Франківська область": "ivano-frankivsk",
    "Київська область": "kyiv-oblast",
    "Кіровоградська область": "kirovohrad",
    "Луганська область": "luhansk",
    "Миколаївська область": "mykolaiv",
    "Одеська область": "odesa",
    "Полтавська область": "poltava",
    "Рівненська область": "rivne",
    "Сумська область": "sumy",
    "Тернопільська область": "ternopil",
    "Харківська область": "kharkiv",
    "Херсонська область": "kherson",
    "Хмельницька область": "khmelnytskyi",
    "Черкаська область": "cherkasy",
    "Чернівецька область": "chernivtsi",
    "Чернігівська область": "chernihiv",
    "Автономна Республіка Крим": "crimea",
    "Севастополь": "crimea",
}

def chain_ways(ways):
    remaining = [[(round(p["lat"], 3), round(p["lon"], 3)) for p in w] for w in ways if len(w) >= 2]
    rings = []
    while remaining:
        ring = list(remaining.pop(0))
        changed = True
        while changed:
            changed = False
            if len(ring) > 3 and ring[0] == ring[-1]:
                break
            for i in range(len(remaining) - 1, -1, -1):
                seg = remaining[i]
                if ring[-1] == seg[0]:
                    ring.extend(seg[1:])
                    remaining.pop(i)
                    changed = True
                elif ring[-1] == seg[-1]:
                    ring.extend(reversed(seg[:-1]))
                    remaining.pop(i)
                    changed = True
                elif ring[0] == seg[-1]:
                    ring = seg[:-1] + ring
                    remaining.pop(i)
                    changed = True
                elif ring[0] == seg[0]:
                    ring = list(reversed(seg[1:])) + ring
                    remaining.pop(i)
                    changed = True
        rings.append([[p[0], p[1]] for p in ring])
    return rings

def perp(pt, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    if dx == 0 and dy == 0:
        return math.hypot(pt[0] - a[0], pt[1] - a[1])
    t = max(0.0, min(1.0, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / (dx * dx + dy * dy)))
    return math.hypot(pt[0] - (a[0] + t * dx), pt[1] - (a[1] + t * dy))

def simplify_dp(pts, eps=0.028):
    if len(pts) <= 6:
        return pts
    md, idx = 0.0, 0
    for i in range(1, len(pts) - 1):
        d = perp(pts[i], pts[0], pts[-1])
        if d > md:
            md, idx = d, i
    if md > eps:
        return simplify_dp(pts[:idx + 1], eps)[:-1] + simplify_dp(pts[idx:], eps)
    return [pts[0], pts[-1]]

def ring_area(ring):
    a = 0.0
    for i in range(len(ring) - 1):
        a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]
    return abs(a) * 0.5

shapes = {}
for el in elements:
    tags = el.get("tags", {})
    name = tags.get("name", "")
    oid = NAME_TO_ID.get(name)
    if not oid:
        continue
    outer_ways = [
        m["geometry"]
        for m in el.get("members", [])
        if m.get("type") == "way" and m.get("role") in ("outer", "") and "geometry" in m
    ]
    rings = chain_ways(outer_ways)
    # Keep significant rings (skip tiny islands) and simplify
    eps = 0.008 if oid == "kyiv-city" else 0.025
    clean_rings = []
    for r in rings:
        if len(r) < 4:
            continue
        if oid != "kyiv-city" and ring_area(r) < 0.004:
            continue
        sr = simplify_dp(r, eps=eps)
        if len(sr) >= 4:
            clean_rings.append(sr)
    if not clean_rings:
        continue
    shapes.setdefault(oid, []).extend(clean_rings)
    print(f"  {oid:16s} ({name}): {len(clean_rings)} ring(s), {sum(len(r) for r in clean_rings)} pts")

print(f"Total matched regions: {len(shapes)} / 26")
out_path = "/Users/ihor/lviv-streets-quiz/data/ukraine_oblasts.js"
with open(out_path, "w", encoding="utf-8") as f:
    f.write("window.UKRAINE_OBLAST_SHAPES = " + json.dumps(shapes, ensure_ascii=False, separators=(",", ":")) + ";\n")
print(f"Saved {out_path} ({os.path.getsize(out_path)/1024:.1f} KB)")
