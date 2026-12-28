import json
import urllib.request
import urllib.parse

# Fetch the 6 administrative districts of Lviv (admin_level=9 or 10 inside rel 2032280)
query = """
[out:json][timeout:60];
rel(2032280);map_to_area->.lviv;
(
  rel["boundary"="administrative"]["name"~"район$"]["name"~"^(Галицький|Франківський|Личаківський|Шевченківський|Залізничний|Сихівський)"](area.lviv);
);
out geom;
"""

req = urllib.request.Request(
    "https://overpass-api.de/api/interpreter",
    data=urllib.parse.urlencode({"data": query}).encode("utf-8"),
    headers={"Accept": "application/json", "User-Agent": "LvivKnowledgeQuiz/1.0"}
)
with urllib.request.urlopen(req, timeout=90) as resp:
    raw = json.loads(resp.read().decode("utf-8"))

print(f"Found {len(raw.get('elements', []))} district relations")

def chain_ways(ways):
    """Chain unordered way segments into closed rings."""
    remaining = [[(round(p["lat"], 5), round(p["lon"], 5)) for p in w] for w in ways if len(w) >= 2]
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

def simplify_ring(pts, step_eps=0.00012):
    """Simple Douglas-Peucker simplification."""
    import math
    if len(pts) <= 6:
        return pts
    def perp(pt, a, b):
        dx, dy = b[0] - a[0], b[1] - a[1]
        if dx == 0 and dy == 0:
            return math.hypot(pt[0] - a[0], pt[1] - a[1])
        t = max(0.0, min(1.0, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / (dx * dx + dy * dy)))
        return math.hypot(pt[0] - (a[0] + t * dx), pt[1] - (a[1] + t * dy))
    def dp(arr):
        if len(arr) <= 2:
            return arr
        md, idx = 0.0, 0
        for i in range(1, len(arr) - 1):
            d = perp(arr[i], arr[0], arr[-1])
            if d > md:
                md, idx = d, i
        if md > step_eps:
            return dp(arr[:idx + 1])[:-1] + dp(arr[idx:])
        return [arr[0], arr[-1]]
    return dp(pts)

def poly_area_centroid(ring):
    area = 0.0
    cx = 0.0
    cy = 0.0
    for i in range(len(ring) - 1):
        x0, y0 = ring[i]
        x1, y1 = ring[i + 1]
        a = x0 * y1 - x1 * y0
        area += a
        cx += (x0 + x1) * a
        cy += (y0 + y1) * a
    area *= 0.5
    if abs(area) < 1e-12:
        return 0.0, ring[0]
    return abs(area), [round(cx / (6.0 * area), 5), round(cy / (6.0 * area), 5)]

DESCRIPTIONS = {
    "Галицький": "Історичний центр Львова: площа Ринок, Оперний театр, Ратуша, Стрийський парк та Цитадель.",
    "Франківський": "Південно-західний район: Львівська політехніка, Новий Світ, Наукова, Кульпарківська, Княгині Ольги.",
    "Личаківський": "Східний район: Личаківський цвинтар, Погулянка, Високий замок, Пасічна, Шевченківський гай.",
    "Шевченківський": "Північний район: просп. Чорновола, Підзамче, Замарстинів, Топольна, Голоско, Збоїща, Рясне.",
    "Залізничний": "Західний район: Головний вокзал, Аеропорт «Львів», Левандівка, Любінська, Виговського, Сигнівка.",
    "Сихівський": "Південно-східний район: житловий масив Сихів, просп. Червоної Калини, Арена Львів, Новий Львів.",
}

DIST_COLORS = {
    "Галицький": "#2563eb",
    "Франківський": "#7c3aed",
    "Личаківський": "#16a34a",
    "Шевченківський": "#ea580c",
    "Залізничний": "#0891b2",
    "Сихівський": "#db2777",
}

districts = []
for el in raw.get("elements", []):
    name = el.get("tags", {}).get("name", "")
    short = name.replace(" район", "").strip()
    if short not in DESCRIPTIONS:
        continue
    outer_ways = [m["geometry"] for m in el.get("members", []) if m.get("type") == "way" and m.get("role") in ("outer", "") and "geometry" in m]
    rings = [simplify_ring(r) for r in chain_ways(outer_ways)]
    if not rings:
        continue
    # Largest ring for centroid & bounds
    main_ring = max(rings, key=lambda r: poly_area_centroid(r)[0])
    _, center = poly_area_centroid(main_ring)
    all_pts = [p for r in rings for p in r]
    lats = [p[0] for p in all_pts]
    lons = [p[1] for p in all_pts]
    districts.append({
        "id": f"dist-{short}",
        "name": f"{short} район",
        "shortName": short,
        "hint": DESCRIPTIONS[short],
        "color": DIST_COLORS[short],
        "center": center,
        "bounds": [[min(lats), min(lons)], [max(lats), max(lons)]],
        "rings": rings,
    })
    print(f"  {short}: {len(rings)} ring(s), {sum(len(r) for r in rings)} pts, center={center}")

with open("/Users/ihor/lviv-streets-quiz/data/districts.json", "w", encoding="utf-8") as f:
    json.dump(districts, f, ensure_ascii=False, separators=(",", ":"))
with open("/Users/ihor/lviv-streets-quiz/data/districts.js", "w", encoding="utf-8") as f:
    f.write("window.LVIV_DISTRICTS_DATA = " + json.dumps(districts, ensure_ascii=False, separators=(",", ":")) + ";\n")
print(f"Saved {len(districts)} districts!")
