"""
Which gym chains (FitX, McFit, ...) have a studio in or near each Preisotter
town, from an OpenStreetMap extract (Geofabrik). Runs in GitHub Actions
(.github/workflows/build-gyms.yml); the fitness page then shows only the chains
a town really has, without asking Overpass at runtime.

Usage: python build.py cities.json chains.json export.geojsonseq borders_dir out_dir
  cities.json  = scripts/stops/export-cities.mjs
  chains.json  = scripts/gyms/export-chains.mjs (chain id + name pattern)
  borders_dir  = public/borders (each town's real boundary, from build-stops)

Output per town (out_dir/<cityId>.json):
  {"chains": [[chainId, studiosInTown, nearestKm, nearestTown], ...],
   "gyms":   [[name, chainId or "", lat, lng, address, website], ...]}
  chains = chains with a studio within NEAR_KM of the town centre or inside its border;
           nearestTown = the Preisotter town closest to that chain's nearest studio.
  gyms   = EVERY named gym inside the town's border, chains and independent ones
           (leisure=fitness_centre, or sports_centre with sport=fitness).
  food   = places to buy or eat healthy food inside the border:
           [[name, kind, lat, lng, address, website], ...], kind = bio | farm | market | eat
           (organic/health food shops, farm shops and greengrocers, weekly markets,
           salad/vegan/vegetarian places).
  foodNear = only when "food" is empty: the closest such places within NEAR_KM,
           [[name, kind, lat, lng, address, website, km, nearestTown], ...] (max 8).
"""

import json
import math
import os
import re
import sys

from shapely.geometry import Point, Polygon, shape
from shapely.strtree import STRtree

NEAR_KM = 10


def km(lat1, lng1, lat2, lng2):
    p = math.pi / 180
    a = 0.5 - math.cos((lat2 - lat1) * p) / 2 + math.cos(lat1 * p) * math.cos(lat2 * p) * (1 - math.cos((lng2 - lng1) * p)) / 2
    return 12742 * math.asin(math.sqrt(a))


ORGANIC_BRANDS = re.compile(r"\b(alnatura|denn'?s|basic|bio company|vollcorner|ebl|superbiomarkt|bio ?markt)\b", re.I)
HEALTHY_CUISINE = re.compile(r"salad|vegan|vegetarian|poke|bowl|juice|healthy|smoothie", re.I)
UNHEALTHY_CUISINE = re.compile(r"kebab|doner|döner|burger|pizza|fried|chicken|friture|sausage|currywurst", re.I)


def food_kind(p: dict):
    """Healthy-food category of an OSM object, or None."""
    shop, amenity = p.get("shop"), p.get("amenity")
    if shop in ("organic", "health_food") or (shop == "supermarket" and (
        p.get("organic") == "only" or ORGANIC_BRANDS.search(p.get("brand", "") + " " + p.get("name", ""))
    )):
        return "bio"
    if shop in ("farm", "greengrocer"):
        return "farm"
    if amenity == "marketplace":
        return "market"
    # Only places that are about healthy food: "diet:vegan=yes" alone also tags
    # every döner shop with one falafel, so it isn't enough.
    cuisine = p.get("cuisine", "")
    if amenity in ("restaurant", "fast_food", "cafe") and not UNHEALTHY_CUISINE.search(cuisine) and (
        p.get("diet:vegan") == "only" or p.get("diet:vegetarian") == "only" or HEALTHY_CUISINE.search(cuisine)
    ):
        return "eat"
    return None


def address_of(p: dict) -> str:
    street = " ".join(x for x in (p.get("addr:street", ""), p.get("addr:housenumber", "")) if x)
    place = " ".join(y for y in (p.get("addr:postcode", ""), p.get("addr:city", "")) if y)
    return ", ".join(x for x in (street, place) if x)


def website_of(p: dict) -> str:
    w = p.get("website") or p.get("contact:website") or ""
    return w if not w or w.startswith("http") else "https://" + w


def inside(rings, pt):
    """Even-odd rule over all rings, like lib/townBorder.ts."""
    hits = sum(1 for r in rings if len(r) >= 4 and Polygon(r).contains(pt))
    return hits % 2 == 1


def main(cities_path, chains_path, export_path, borders_dir, out_dir):
    cities = json.load(open(cities_path))
    chains = [(c["id"], re.compile(c["pattern"], re.I)) for c in json.load(open(chains_path))]

    studios = []  # (Point, chainId) for chain studios
    gyms = []     # (Point, [name, chainId, lat, lng, address, website]) for every named gym
    foods = []    # (Point, [name, kind, lat, lng, address, website]) healthy food places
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
            text = " ".join(p.get(k, "") for k in ("brand", "name", "operator"))
            chain = next((cid for cid, rx in chains if rx.search(text)), None)
            g = shape(geom)
            pt = g if geom["type"] == "Point" else g.representative_point()
            kind = food_kind(p)
            if kind and (p.get("name") or kind == "market"):
                fname = p.get("name") or ("Wochenmarkt" if kind == "market" else "")
                foods.append((pt, [fname, kind, round(pt.y, 5), round(pt.x, 5), address_of(p), website_of(p)]))
                continue
            if chain:
                studios.append((pt, chain))
            is_gym = p.get("leisure") == "fitness_centre" or (
                p.get("leisure") == "sports_centre" and "fitness" in p.get("sport", "")
            )
            name = p.get("name") or p.get("brand")
            if is_gym and name:
                gyms.append((pt, [name, chain or "", round(pt.y, 5), round(pt.x, 5), address_of(p), website_of(p)]))
    print(f"chain studios: {len(studios)}, named gyms: {len(gyms)}, food places: {len(foods)}", file=sys.stderr)

    tree = STRtree([s[0] for s in studios])
    gym_tree = STRtree([g[0] for g in gyms])
    food_tree = STRtree([f[0] for f in foods])
    town_pts = [(c["lng"], c["lat"], c["name"]) for c in cities]

    def nearest_town(pt):
        return min(town_pts, key=lambda t: (t[0] - pt.x) ** 2 + (t[1] - pt.y) ** 2)[2]

    os.makedirs(out_dir, exist_ok=True)
    written = 0
    for c in cities:
        rings = None
        bpath = os.path.join(borders_dir, f"{c['id']}.json")
        if os.path.exists(bpath):
            rings = json.load(open(bpath))["rings"]
        # Wide box first (NEAR_KM plus room for big towns), exact checks after
        deg = 0.45
        box = Point(c["lng"], c["lat"]).buffer(deg).envelope
        best = {}
        for i in tree.query(box):
            pt, chain = studios[i]
            d = km(c["lat"], c["lng"], pt.y, pt.x)
            in_town = bool(rings) and inside(rings, pt)
            if not in_town and d > NEAR_KM:
                continue
            e = best.setdefault(chain, {"in": 0, "km": 1e9, "pt": None})
            e["in"] += in_town
            if d < e["km"]:
                e["km"], e["pt"] = d, pt
        out = sorted(
            ([cid, e["in"], round(e["km"], 1), c["name"] if e["in"] else nearest_town(e["pt"])] for cid, e in best.items()),
            key=lambda r: (-r[1], r[2]),
        )
        # Every named gym inside the border (one entry per name, sorted by name)
        local = {}
        if rings:
            for i in gym_tree.query(box):
                pt, row = gyms[i]
                if inside(rings, pt):
                    local.setdefault(row[0].lower(), row)
        local_rows = sorted(local.values(), key=lambda r: r[0].lower())
        food = {}
        if rings:
            for i in food_tree.query(box):
                pt, row = foods[i]
                if inside(rings, pt):
                    food.setdefault((row[0].lower(), row[1]), row)
        order = {"bio": 0, "farm": 1, "market": 2, "eat": 3}
        food_rows = sorted(food.values(), key=lambda r: (order[r[1]], r[0].lower()))[:60]
        near_rows = []
        if not food_rows:
            seen = {}
            for i in food_tree.query(box):
                pt, row = foods[i]
                d = km(c["lat"], c["lng"], pt.y, pt.x)
                key = (row[0].lower(), row[1])
                if d <= NEAR_KM and (key not in seen or d < seen[key][6]):
                    seen[key] = row + [round(d, 1), nearest_town(pt)]
            near_rows = sorted(seen.values(), key=lambda r: r[6])[:8]
        with open(os.path.join(out_dir, f"{c['id']}.json"), "w") as f:
            json.dump({"chains": out, "gyms": local_rows, "food": food_rows, "foodNear": near_rows}, f, ensure_ascii=False, separators=(",", ":"))
        written += 1
    print(f"towns written: {written}", file=sys.stderr)


if __name__ == "__main__":
    main(*sys.argv[1:6])
