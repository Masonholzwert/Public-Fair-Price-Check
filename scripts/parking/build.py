"""
Which car parks each Preisotter town has, for the parking page: parking
garages, car parks, free car parks and Park & Ride. From an OpenStreetMap
extract (Geofabrik), run in GitHub Actions (.github/workflows/build-parking.yml),
so the page needs no Overpass call at runtime.

Only car parks INSIDE the town's real border count (Mason: nothing from other towns).

Usage: python build.py cities.json export.geojsonseq borders_dir out_dir
  cities.json = scripts/stops/export-cities.mjs
  borders_dir = public/borders (each town's real boundary, from build-stops)

Output per town (out_dir/<cityId>.json):
  {"parks": [[name, kind, lat, lng, address, capacity, fee, charge, hours,
              maxstay, operator, website, disabled, charging, maxheight, type], ...],
   "counts": {kind: number of car parks of that kind in town},
   "spaces": {kind: sum of known capacities},
   "paid": {"parks": n, "machines": n, "streets": n}}   (only when > 0)
  paid = signs that parking in town costs money, so the page only shows
  street/garage prices where they exist (Mason, 19 Dec 2026: Niddatal has no
  paid parking): paid car parks of any kind (street-side included),
  parking ticket machines (vending=parking_tickets) and street sections
  tagged with a parking fee (parking:<side>:fee=yes, parking:condition=ticket).
  kind  = garage | pr | free | lot
  fee   = "yes" | "no" | "" (unknown)
  type  = m (multi-storey) | u (underground) | r (rooftop) | s (surface) | ""
  At most MAX_PER_KIND car parks per kind are listed (closest to the town
  centre first); "counts" has the real totals.
"""

import json
import math
import os
import sys

from shapely.geometry import Polygon, shape
from shapely.strtree import STRtree

MAX_PER_KIND = 60
GARAGE_TYPES = {"multi-storey": "m", "underground": "u", "rooftop": "r"}
SKIP_TYPES = {"street_side", "lane", "on_kerb", "half_on_kerb", "layby", "carports", "garage_boxes", "sheds"}
CLOSED_ACCESS = {"private", "no", "customers", "delivery", "residents", "agricultural", "forestry", "permit", "employees"}
# Small unnamed surface lots are everywhere; list them only from this size up
MIN_UNNAMED_FREE = 20
MIN_UNNAMED_LOT = 40


def km(lat1, lng1, lat2, lng2):
    p = math.pi / 180
    a = 0.5 - math.cos((lat2 - lat1) * p) / 2 + math.cos(lat1 * p) * math.cos(lat2 * p) * (1 - math.cos((lng2 - lng1) * p)) / 2
    return 12742 * math.asin(math.sqrt(a))


def inside(rings, pt):
    """Even-odd rule over all rings, like lib/townBorder.ts."""
    hits = sum(1 for r in rings if len(r) >= 4 and Polygon(r).contains(pt))
    return hits % 2 == 1


def address_of(p: dict) -> str:
    street = " ".join(x for x in (p.get("addr:street", ""), p.get("addr:housenumber", "")) if x)
    place = " ".join(y for y in (p.get("addr:postcode", ""), p.get("addr:city", "")) if y)
    return ", ".join(x for x in (street, place) if x)


def website_of(p: dict) -> str:
    w = p.get("website") or p.get("contact:website") or ""
    return w if not w or w.startswith("http") else "https://" + w


def num(v) -> int:
    try:
        return max(0, int(float(str(v).split(";")[0].strip())))
    except (TypeError, ValueError):
        return 0


def yes(v) -> bool:
    return str(v).lower() in ("yes", "designated")


PAID_SIDES = ("both", "left", "right")


def is_paid_park(p: dict) -> bool:
    """Any public amenity=parking (street-side too) that costs money."""
    if p.get("amenity") != "parking" or p.get("access", "") in CLOSED_ACCESS:
        return False
    fee = p.get("fee", "").lower()
    if fee == "no":
        return False
    return fee.startswith("yes") or bool(p.get("charge"))


def is_machine(p: dict) -> bool:
    return p.get("amenity") == "vending_machine" and "parking_tickets" in p.get("vending", "")


def is_paid_street(p: dict) -> bool:
    for side in PAID_SIDES:
        if p.get(f"parking:{side}:fee", "").lower().startswith("yes"):
            return True
        if "ticket" in p.get(f"parking:condition:{side}", "") or "ticket" in p.get(f"parking:lane:{side}:fee", ""):
            return True
        if "ticket" in p.get(f"parking:{side}:restriction", "") or p.get(f"parking:lane:{side}:fee", "").startswith("yes"):
            return True
    return False


def classify(p: dict):
    """(kind, type) of an OSM car park, or None if the page doesn't list it."""
    if p.get("amenity") != "parking":
        return None
    ptype = p.get("parking", "surface")
    if ptype in SKIP_TYPES:
        return None
    if p.get("access", "") in CLOSED_ACCESS:
        return None
    t = GARAGE_TYPES.get(ptype, "s" if ptype == "surface" else "")
    pr = p.get("park_ride", "no")
    if pr and pr != "no":
        return "pr", t
    if t in ("m", "u", "r"):
        return "garage", t
    named = bool((p.get("name") or "").strip())
    cap = num(p.get("capacity"))
    fee = p.get("fee", "").lower()
    if fee == "no":
        return ("free", t) if named or cap >= MIN_UNNAMED_FREE else None
    return ("lot", t) if named or cap >= MIN_UNNAMED_LOT else None


def row_of(p: dict, kind: str, t: str, pt):
    fee = p.get("fee", "").lower()
    fee = fee if fee in ("yes", "no") else ("yes" if p.get("charge") else "")
    return [
        (p.get("name") or "").strip(),
        kind,
        round(pt.y, 5),
        round(pt.x, 5),
        address_of(p),
        num(p.get("capacity")),
        fee,
        (p.get("charge") or p.get("parking:fee") or "")[:120],
        (p.get("opening_hours") or "")[:120],
        (p.get("maxstay") or "")[:40],
        (p.get("operator") or "")[:80],
        website_of(p),
        num(p.get("capacity:disabled")) or (1 if yes(p.get("capacity:disabled")) else 0),
        num(p.get("capacity:charging")) or (1 if yes(p.get("capacity:charging")) else 0),
        (p.get("maxheight") or "")[:20],
        t,
    ]


def main(cities_path, export_path, borders_dir, out_dir):
    cities = json.load(open(cities_path))

    parks = []  # (Point, row)
    paid = []  # (Point, "parks" | "machines" | "streets")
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
            got = classify(p)
            street_side = p.get("parking", "") in ("street_side", "lane", "on_kerb", "half_on_kerb", "layby")
            what = (
                ("streets" if street_side else "parks") if is_paid_park(p)
                else "machines" if is_machine(p)
                else "streets" if is_paid_street(p)
                else None
            )
            if not got and not what:
                continue
            g = shape(geom)
            if geom["type"] == "Point":
                pt = g
            elif geom["type"] in ("LineString", "MultiLineString"):
                pt = g.interpolate(0.5, normalized=True)
            else:
                pt = g.representative_point()
            if got and geom["type"] not in ("LineString", "MultiLineString"):
                parks.append((pt, row_of(p, got[0], got[1], pt)))
            if what:
                paid.append((pt, what))
    print(f"car parks: {len(parks)}, paid signs: {len(paid)}", file=sys.stderr)
    paid_tree = STRtree([s[0] for s in paid])

    tree = STRtree([s[0] for s in parks])
    os.makedirs(out_dir, exist_ok=True)
    written = 0
    for c in cities:
        bpath = os.path.join(borders_dir, f"{c['id']}.json")
        if not os.path.exists(bpath):
            continue  # no border = we can't tell what is in town
        rings = json.load(open(bpath))["rings"]
        xs = [x for r in rings for x, _ in r]
        ys = [y for r in rings for _, y in r]
        box = Polygon([(min(xs), min(ys)), (max(xs), min(ys)), (max(xs), max(ys)), (min(xs), max(ys))])
        seen = set()
        by_kind = {}
        for i in tree.query(box):
            pt, row = parks[i]
            if not inside(rings, pt):
                continue
            # Same car park mapped twice (node + area): same name within ~100 m
            key = (row[0].lower() or str(i), round(pt.y, 3), round(pt.x, 3))
            if key in seen:
                continue
            seen.add(key)
            by_kind.setdefault(row[1], []).append((km(c["lat"], c["lng"], pt.y, pt.x), row))
        paid_n = {}
        for i in paid_tree.query(box):
            pt, what = paid[i]
            if inside(rings, pt):
                paid_n[what] = paid_n.get(what, 0) + 1
        rows, counts, spaces = [], {}, {}
        for kind, items in by_kind.items():
            counts[kind] = len(items)
            spaces[kind] = sum(r[5] for _, r in items)
            items.sort(key=lambda x: x[0])
            rows.extend(r for _, r in items[:MAX_PER_KIND])
        with open(os.path.join(out_dir, f"{c['id']}.json"), "w") as f:
            out = {"parks": rows, "counts": counts, "spaces": spaces}
            if paid_n:
                out["paid"] = paid_n
            json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
        written += 1
    print(f"towns written: {written}", file=sys.stderr)


if __name__ == "__main__":
    main(*sys.argv[1:5])
