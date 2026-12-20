"""
Every bus stop, tram stop and train station inside each Preisotter town's real
municipal boundary, from an OpenStreetMap extract (Geofabrik). Runs in GitHub
Actions (.github/workflows/build-stops.yml); the site then serves the result as
static files public/stops/<cityId>.json, so it never needs Overpass at runtime.

Usage: python build.py cities.json export.geojsonseq out_dir
  export.geojsonseq = `osmium export` of the filtered extract (points + areas).

Also writes _stations.json: every train/tram station of Germany, [name, cityId, kind, lat, lng].

Usage with borders: python build.py cities.json export.geojsonseq out_dir borders_dir

Output per town: {"town": "<municipality name>", "stops": [[name, part, kind, lat, lng], ...]}
Border per town (borders_dir/<cityId>.json): {"town": "...", "rings": [[[lng, lat], ...], ...]}
  the municipal boundary with ~100 m of slack, simplified; outer rings and
  holes, read with the even-odd rule (lib/townBorder.ts). The address fields
  use it to suggest only streets inside the selected town.
  name = OSM name (official_name if set), part = nearest part of town (Ortsteil),
  kind = train | tram | bus. Timetable naming happens in lib/places/stopNames.ts.
"""

import json
import os
import re
import sys
import unicodedata

from shapely.geometry import Point, shape
from shapely.strtree import STRtree


def norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", " ", s.replace("ß", "ss")).strip()


def stop_kind(p: dict):
    if p.get("railway") in ("station", "halt") or (p.get("public_transport") == "station" and p.get("bus") != "yes"):
        return "train"
    if p.get("railway") == "tram_stop":
        return "tram"
    if p.get("highway") == "bus_stop" or p.get("amenity") == "bus_station":
        return "bus"
    return None


PLACES = {"city", "town", "village", "suburb", "quarter", "hamlet"}


def border_rings(poly):
    """Boundary with ~100 m of slack, simplified to keep the file small."""
    g = poly.buffer(0.0012).simplify(0.0006, preserve_topology=True)
    parts = list(g.geoms) if g.geom_type == "MultiPolygon" else [g]
    rings = []
    for part in parts:
        for ring in [part.exterior, *part.interiors]:
            rings.append([[round(x, 4), round(y, 4)] for x, y in ring.coords])
    return rings


def main(cities_path: str, export_path: str, out_dir: str, borders_dir: str | None = None) -> None:
    cities = json.load(open(cities_path))
    areas, stops, places = [], [], []
    with open(export_path) as f:
        for line in f:
            line = line.strip().lstrip("\x1e")
            if not line:
                continue
            feat = json.loads(line)
            p = feat.get("properties") or {}
            geom = feat.get("geometry")
            if not geom:
                continue
            gtype = geom["type"]
            if gtype in ("Polygon", "MultiPolygon"):
                if p.get("boundary") == "administrative" and p.get("admin_level") in ("4", "6", "8") and p.get("name"):
                    areas.append((shape(geom), p["name"], int(p["admin_level"])))
                    continue
            if not p.get("name"):
                continue
            kind = stop_kind(p)
            if kind:
                pt = shape(geom).representative_point() if gtype != "Point" else shape(geom)
                stops.append((pt, p.get("official_name") or p["name"], kind))
            elif p.get("place") in PLACES and gtype == "Point":
                places.append((shape(geom), p["name"]))

    print(f"areas {len(areas)}, stops {len(stops)}, places {len(places)}", file=sys.stderr)
    area_tree = STRtree([a[0] for a in areas])
    stop_tree = STRtree([s[0] for s in stops])
    place_tree = STRtree([p[0] for p in places])

    os.makedirs(out_dir, exist_ok=True)
    if borders_dir:
        os.makedirs(borders_dir, exist_ok=True)
    missing = []
    for c in cities:
        centre = Point(c["lng"], c["lat"])
        hits = [areas[i] for i in area_tree.query(centre, predicate="within")]
        want = norm(re.sub(r"\s*\(.*\)$", "", c["name"]))
        named = [a for a in hits if norm(a[1]) == want or norm(a[1]).startswith(want + " ") or want.startswith(norm(a[1]) + " ")]
        pool = named or [a for a in hits if a[2] == 8]
        if not pool:
            missing.append(c["id"])
            continue
        poly, town, _ = max(pool, key=lambda a: a[2])
        if borders_dir:
            with open(os.path.join(borders_dir, f"{c['id']}.json"), "w") as f:
                json.dump({"town": town, "rings": border_rings(poly)}, f, ensure_ascii=False, separators=(",", ":"))

        town_places = [places[i] for i in place_tree.query(poly, predicate="contains")]
        seen = {}
        for i in stop_tree.query(poly, predicate="contains"):
            pt, name, kind = stops[i]
            part = None
            if town_places:
                best = min(town_places, key=lambda pl: pl[0].distance(pt))
                if best[0].distance(pt) < 0.04:  # ~3 km
                    part = best[1]
            key = (norm(name), norm(part or ""))
            old = seen.get(key)
            if old is None or (old[2] != "train" and kind == "train"):
                seen[key] = [name, part or "", kind, round(pt.y, 5), round(pt.x, 5)]
        order = {"train": 0, "tram": 1, "bus": 2}
        out = sorted(seen.values(), key=lambda s: (order[s[2]], norm(s[0])))
        with open(os.path.join(out_dir, f"{c['id']}.json"), "w") as f:
            json.dump({"town": town, "stops": out}, f, ensure_ascii=False, separators=(",", ":"))

    # All train and tram stations of Germany in one file, so the destination
    # field can find "Frankfurt (Main) West" from anywhere: [name, cityId, kind, lat, lng]
    stations = []
    for c in cities:
        path = os.path.join(out_dir, f"{c['id']}.json")
        if os.path.exists(path):
            for name, _part, kind, lat, lng in json.load(open(path))["stops"]:
                if kind in ("train", "tram"):
                    stations.append([name, c["id"], kind, lat, lng])
    with open(os.path.join(out_dir, "_stations.json"), "w") as f:
        json.dump(stations, f, ensure_ascii=False, separators=(",", ":"))

    print(f"towns {len(cities) - len(missing)}, without boundary: {missing}, stations {len(stations)}", file=sys.stderr)


if __name__ == "__main__":
    main(*sys.argv[1:5])
