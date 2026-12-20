"""
Sights of each Preisotter town, from an OpenStreetMap extract (Geofabrik).
Runs in GitHub Actions (.github/workflows/build-sights.yml), because the public
Overpass servers refuse requests from Vercel, so /api/sights failed for almost
every town. The Aktivitäten page (components/OsmSights.tsx) reads the file and
only asks /api/sights when a town has none.

Same rules as getSights() in lib/places/osm.ts: only real OSM data, no prices,
"free" only when fee=no, small parks/churches/memorials only when they have a
Wikipedia/Wikidata link, max 30 per town, well-known first.

Usage: python build.py cities.json export.geojsonseq borders_dir out_dir
  cities.json = scripts/stops/export-cities.mjs
  borders_dir = public/borders (each town's real boundary, from build-stops)

Output per town (out_dir/<cityId>.json), the CompactSight rows of lib/places/osm.ts:
  {"sights": [[id, name, kind, lat, lng, free 0/1, website, hours, wiki 0/1], ...]}
"""

import json
import os
import re
import sys

from shapely.geometry import Point, Polygon, shape
from shapely.strtree import STRtree

SIGHTS_MAX = 30
KIND_ORDER = ["castle", "museum", "landmark", "view", "zoo", "fun", "park", "church", "pool", "theatre"]

TOURISM = {"museum", "gallery", "attraction", "viewpoint", "zoo", "aquarium", "theme_park"}
HISTORIC = {"castle", "palace", "fort", "manor", "ruins", "city_gate", "monument", "tower",
            "archaeological_site", "church", "monastery", "memorial"}
LEISURE = {"water_park", "park", "garden", "nature_reserve"}


def wanted(t: dict) -> bool:
    """The same objects the Overpass query in getSights() asked for."""
    if not t.get("name"):
        return False
    return (
        t.get("tourism") in TOURISM
        or t.get("historic") in HISTORIC
        or (t.get("leisure") in LEISURE and bool(t.get("wikidata")))
        or t.get("amenity") == "theatre"
        or (t.get("man_made") == "tower" and t.get("tower:type") == "observation")
    )


def sight_kind(t: dict):
    """Port of sightKind() in lib/places/osm.ts."""
    tourism, leisure, historic = t.get("tourism"), t.get("leisure"), t.get("historic")
    if tourism in ("museum", "gallery"):
        return "museum"
    if tourism in ("zoo", "aquarium"):
        return "zoo"
    if tourism == "theme_park" or leisure == "miniature_golf":
        return "fun"
    if tourism == "viewpoint" or t.get("man_made") == "tower":
        return "view"
    if leisure == "water_park":
        return "pool"
    if t.get("amenity") == "theatre":
        return "theatre"
    if historic in ("castle", "palace", "fort", "manor", "ruins"):
        return "castle"
    if historic in ("church", "monastery"):
        return "church"
    if leisure in ("park", "garden", "nature_reserve"):
        return "park"
    if historic or tourism == "attraction":
        return "landmark"
    return None


def to_row(t: dict, osm_id: str, pt):
    """Port of toSight() in lib/places/osm.ts, as a compact row (or None)."""
    if t.get("access") in ("private", "no"):
        return None
    # Stolpersteine are memorials with a Wikidata link each; not something to visit
    if "stolperstein" in (t.get("memorial", "") + t.get("memorial:type", "")).lower():
        return None
    kind = sight_kind(t)
    if not kind:
        return None
    wiki = bool(t.get("wikipedia") or t.get("wikidata"))
    if (kind in ("park", "church") or t.get("historic") == "memorial") and not wiki:
        return None
    website = t.get("website") or t.get("contact:website") or ""
    if not re.match(r"^https?://", website):
        website = ""
    return [osm_id, t["name"], kind, round(pt.y, 5), round(pt.x, 5),
            1 if t.get("fee") == "no" else 0, website, t.get("opening_hours", ""), 1 if wiki else 0]


def osm_id_of(p: dict, geom_type: str) -> str:
    typ = p.get("@type") or ("node" if geom_type == "Point" else "way")
    return f"osm-{typ}-{p.get('@id', '')}"


def inside(rings, pt):
    """Even-odd rule over all rings, like lib/townBorder.ts."""
    hits = sum(1 for r in rings if len(r) >= 4 and Polygon(r).contains(pt))
    return hits % 2 == 1


def main(cities_path, export_path, borders_dir, out_dir):
    cities = json.load(open(cities_path))

    sights = []  # (Point, row)
    with open(export_path) as f:
        for line in f:
            line = line.strip().lstrip("\x1e")
            if not line:
                continue
            feat = json.loads(line)
            p = feat.get("properties") or {}
            geom = feat.get("geometry")
            if not geom or not wanted(p):
                continue
            g = shape(geom)
            pt = g if geom["type"] == "Point" else g.representative_point()
            row = to_row(p, osm_id_of(p, geom["type"]), pt)
            if row:
                sights.append((pt, row))
    print(f"sights in Germany: {len(sights)}", file=sys.stderr)

    tree = STRtree([s[0] for s in sights])
    os.makedirs(out_dir, exist_ok=True)
    written = with_sights = 0
    for c in cities:
        bpath = os.path.join(borders_dir, f"{c['id']}.json")
        if not os.path.exists(bpath):
            continue  # no border: the page falls back to /api/sights
        rings = json.load(open(bpath))["rings"]
        xs = [x for r in rings for x, _ in r]
        ys = [y for r in rings for _, y in r]
        box = Polygon([(min(xs), min(ys)), (max(xs), min(ys)), (max(xs), max(ys)), (min(xs), max(ys))])
        rows = [sights[i][1] for i in tree.query(box) if inside(rings, sights[i][0])]
        rows.sort(key=lambda r: (-r[8], KIND_ORDER.index(r[2]), r[1].lower(), r[0]))
        found, seen = [], set()
        for row in rows:  # one entry per name, the best-known one
            if row[1] not in seen:
                seen.add(row[1])
                found.append(row)
        found = found[:SIGHTS_MAX]
        with open(os.path.join(out_dir, f"{c['id']}.json"), "w") as f:
            json.dump({"sights": found}, f, ensure_ascii=False, separators=(",", ":"))
        written += 1
        with_sights += bool(found)
    print(f"towns written: {written}, with sights: {with_sights}", file=sys.stderr)


if __name__ == "__main__":
    main(*sys.argv[1:5])
