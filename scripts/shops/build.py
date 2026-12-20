"""
Which shops each Preisotter town has, for the shopping page: supermarkets and
other food shops, clothes and other everyday shops. From an OpenStreetMap
extract (Geofabrik), run in GitHub Actions (.github/workflows/build-shops.yml),
so the page needs no Overpass call at runtime.

Only shops INSIDE the town's real border count (Mason: nothing from other towns).

Usage: python build.py cities.json shops.json export.geojsonseq borders_dir out_dir
  cities.json = scripts/stops/export-cities.mjs
  shops.json  = scripts/shops/export-chains.mjs (chains + OSM shop kinds)
  borders_dir = public/borders (each town's real boundary, from build-stops)

Output per town (out_dir/<cityId>.json):
  {"shops":  [[name, kind, chainId or "", lat, lng, address, website], ...],
   "counts": {kind: number of shops of that kind in town}}
  At most MAX_PER_KIND shops per kind are listed (closest to the town centre first);
  "counts" has the real totals.
"""

import json
import math
import os
import re
import sys

from shapely.geometry import Point, Polygon, shape
from shapely.strtree import STRtree

MAX_PER_KIND = 60

# Which OSM shop values a chain's shop may carry, per chain kind. Stops e.g. a
# bakery inside an Edeka being listed as a second Edeka.
CHAIN_SHOP_VALUES = {
    "discount": {"supermarket", "convenience"},
    "supermarket": {"supermarket", "convenience"},
    "organic": {"supermarket", "organic", "health_food"},
    "variety": {"variety_store", "department_store", "houseware", "discount"},
    "clothes": {"clothes", "boutique", "fashion", "department_store"},
    "secondhand": {"second_hand", "charity", "clothes"},
    "shoes": {"shoes"},
    "drugstore": {"chemist", "cosmetics"},
    "electronics": {"electronics", "mobile_phone"},
    "home": {"furniture", "doityourself", "hardware", "houseware", "garden_centre"},
    "department": {"department_store"},
}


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


FUEL_SHOP = re.compile(r"\b(shell|aral|esso|total|totalenergies|jet|avia|agip|eni|bft|star|tankstelle|hem|orlen|westfalen|raiffeisen)\b", re.I)


def classify(p: dict, chains, kinds):
    """(kind, chainId) of an OSM shop, or None if the page doesn't list it."""
    shop = p.get("shop", "")
    # Petrol station shops aren't where you go shopping
    if shop == "convenience" and (p.get("amenity") == "fuel" or FUEL_SHOP.search(p.get("brand", "") + " " + p.get("name", ""))):
        return None
    for text in (p.get("brand", ""), p.get("name", "")):
        text = text.strip()
        if not text:
            continue
        for cid, ckind, rx in chains:
            if rx.search(text) and shop in CHAIN_SHOP_VALUES.get(ckind, ()):
                return ckind, cid
    kind = kinds.get(shop)
    if not kind:
        return None
    if shop == "supermarket" and p.get("organic") == "only":
        kind = "organic"
    return kind, ""


def main(cities_path, shops_path, export_path, borders_dir, out_dir):
    cities = json.load(open(cities_path))
    cfg = json.load(open(shops_path))
    chains = [(c["id"], c["kind"], re.compile(c["pattern"], re.I)) for c in cfg["chains"]]
    kinds = cfg["kinds"]

    shops = []  # (Point, [name, kind, chainId, lat, lng, address, website])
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
            got = classify(p, chains, kinds)
            if not got:
                continue
            name = (p.get("name") or p.get("brand") or "").strip()
            if not name:
                continue
            g = shape(geom)
            pt = g if geom["type"] == "Point" else g.representative_point()
            shops.append((pt, [name, got[0], got[1], round(pt.y, 5), round(pt.x, 5), address_of(p), website_of(p)]))
    print(f"shops: {len(shops)}", file=sys.stderr)

    tree = STRtree([s[0] for s in shops])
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
            pt, row = shops[i]
            if not inside(rings, pt):
                continue
            # Same shop mapped twice (node + building): same name within ~100 m
            key = (row[0].lower(), round(pt.y, 3), round(pt.x, 3))
            if key in seen:
                continue
            seen.add(key)
            by_kind.setdefault(row[1], []).append((km(c["lat"], c["lng"], pt.y, pt.x), row))
        rows, counts = [], {}
        for kind, items in by_kind.items():
            counts[kind] = len(items)
            items.sort(key=lambda x: x[0])
            rows.extend(r for _, r in items[:MAX_PER_KIND])
        with open(os.path.join(out_dir, f"{c['id']}.json"), "w") as f:
            json.dump({"shops": rows, "counts": counts}, f, ensure_ascii=False, separators=(",", ":"))
        written += 1
    print(f"towns written: {written}", file=sys.stderr)


if __name__ == "__main__":
    main(*sys.argv[1:6])
