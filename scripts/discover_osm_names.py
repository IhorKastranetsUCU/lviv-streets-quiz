import json, urllib.request, urllib.parse
from collections import Counter, defaultdict

query = """
[out:json][timeout:45];
(
  way["highway"~"^(trunk|primary|secondary|tertiary|pedestrian|residential|living_street|unclassified)$"]["name"](49.775,23.915,49.895,24.115);
);
out tags;
"""

req = urllib.request.Request(
    "https://overpass-api.de/api/interpreter",
    data=urllib.parse.urlencode({"data": query}).encode("utf-8"),
    headers={"Accept": "application/json", "User-Agent": "LvivStreetsQuiz/1.0"}
)
with urllib.request.urlopen(req, timeout=60) as resp:
    data = json.loads(resp.read().decode("utf-8"))

by_name = defaultdict(Counter)
for el in data.get("elements", []):
    tags = el.get("tags", {})
    name = tags.get("name")
    hw = tags.get("highway")
    if name:
        by_name[name][hw] += 1

with open("/tmp/lviv_osm_streets.json", "w", encoding="utf-8") as f:
    json.dump({k: dict(v) for k, v in sorted(by_name.items())}, f, ensure_ascii=False, indent=2)

print(f"Total unique street names in Lviv bbox: {len(by_name)}")
# Show top major streets (trunk/primary/secondary/tertiary/pedestrian)
major = []
for name, counts in by_name.items():
    score = (
        counts["trunk"]*10 + counts["primary"]*8 + counts["secondary"]*6 +
        counts["tertiary"]*4 + counts["pedestrian"]*3 + counts["residential"]*1
    )
    major.append((score, sum(counts.values()), name, dict(counts)))
major.sort(reverse=True)
for score, total, name, counts in major[:120]:
    print(f"{score:4d} ({total:3d}) | {name} | {counts}")
