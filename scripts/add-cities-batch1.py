#!/usr/bin/env python3
"""
Adds batch 1 of new cities (Gelsenkirchen, Mönchengladbach, Braunschweig,
Chemnitz, Halle, Magdeburg, Krefeld, Oberhausen, Hagen, Saarbrücken) to:
  lib/cities.ts, lib/data/taxi-tariff.ts, lib/data/transit.ts
Run it from the website folder:  python3 scripts/add-cities-batch1.py
Safe to run twice: cities that already exist are skipped.
Undo with:  git checkout -- lib/cities.ts lib/data/taxi-tariff.ts lib/data/transit.ts
"""
import re, sys
from pathlib import Path

CITIES = """
  {
    id: "gelsenkirchen",
    name: { de: "Gelsenkirchen", en: "Gelsenkirchen" },
    center: { lat: 51.5177, lng: 7.0857 },
    bbox: [6.98, 51.48, 7.16, 51.64],
    exampleStreet: "Bahnhofstraße 1",
  },
  {
    id: "moenchengladbach",
    name: { de: "Mönchengladbach", en: "Mönchengladbach" },
    center: { lat: 51.1805, lng: 6.4428 },
    bbox: [6.32, 51.08, 6.56, 51.26],
    exampleStreet: "Hindenburgstraße 1",
  },
  {
    id: "braunschweig",
    name: { de: "Braunschweig", en: "Braunschweig" },
    center: { lat: 52.2689, lng: 10.5268 },
    bbox: [10.4, 52.18, 10.65, 52.36],
    exampleStreet: "Bohlweg 1",
  },
  {
    id: "chemnitz",
    name: { de: "Chemnitz", en: "Chemnitz" },
    center: { lat: 50.8278, lng: 12.9214 },
    bbox: [12.79, 50.73, 13.05, 50.92],
    exampleStreet: "Straße der Nationen 1",
  },
  {
    id: "halle",
    name: { de: "Halle (Saale)", en: "Halle (Saale)" },
    center: { lat: 51.4825, lng: 11.9697 },
    bbox: [11.85, 51.41, 12.09, 51.56],
    exampleStreet: "Marktplatz 1",
  },
  {
    id: "magdeburg",
    name: { de: "Magdeburg", en: "Magdeburg" },
    center: { lat: 52.1205, lng: 11.6276 },
    bbox: [11.51, 52.03, 11.75, 52.23],
    exampleStreet: "Breiter Weg 1",
  },
  {
    id: "krefeld",
    name: { de: "Krefeld", en: "Krefeld" },
    center: { lat: 51.3388, lng: 6.5853 },
    bbox: [6.48, 51.27, 6.7, 51.43],
    exampleStreet: "Hochstraße 1",
  },
  {
    id: "oberhausen",
    name: { de: "Oberhausen", en: "Oberhausen" },
    center: { lat: 51.4963, lng: 6.8638 },
    bbox: [6.77, 51.44, 6.94, 51.58],
    exampleStreet: "Marktstraße 1",
  },
  {
    id: "hagen",
    name: { de: "Hagen", en: "Hagen" },
    center: { lat: 51.3671, lng: 7.4633 },
    bbox: [7.37, 51.27, 7.6, 51.43],
    exampleStreet: "Elberfelder Straße 1",
  },
  {
    id: "saarbruecken",
    name: { de: "Saarbrücken", en: "Saarbrücken" },
    center: { lat: 49.2402, lng: 6.9969 },
    bbox: [6.86, 49.17, 7.09, 49.3],
    exampleStreet: "Bahnhofstraße 1",
  },
"""

TAXI = """
  gelsenkirchen: {
    cityId: "gelsenkirchen",
    baseFare: 4.8,
    tiers: [
      { upToKm: 1, perKm: 3.0 },
      { upToKm: 5, perKm: 2.45 },
      { upToKm: null, perKm: 2.3 },
    ],
    perKm: 3.0,
    perHourWaiting: 37.0,
    currency: "EUR",
    validFrom: "2024-12-13",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-gelsenkirchen/58",
  },
  moenchengladbach: {
    cityId: "moenchengladbach",
    baseFare: 3.8,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 43.0,
    currency: "EUR",
    validFrom: "2024-07-01",
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  braunschweig: {
    cityId: "braunschweig",
    baseFare: 5.0,
    tiers: [
      { upToKm: 3, perKm: 3.4 },
      { upToKm: null, perKm: 2.8 },
    ],
    perKm: 3.4,
    perHourWaiting: 35.0,
    currency: "EUR",
    validFrom: "2024-11-15",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-braunschweig/24",
  },
  chemnitz: {
    cityId: "chemnitz",
    baseFare: 4.5,
    tiers: [
      { upToKm: 3, perKm: 3.4 },
      { upToKm: 10, perKm: 2.8 },
      { upToKm: null, perKm: 2.4 },
    ],
    perKm: 3.4,
    perHourWaiting: 41.0,
    currency: "EUR",
    validFrom: "2026-05-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-chemnitz/61",
  },
  halle: {
    cityId: "halle",
    baseFare: 4.5,
    tiers: [
      { upToKm: 3, perKm: 3.5 },
      { upToKm: 10, perKm: 2.6 },
      { upToKm: null, perKm: 2.4 },
    ],
    perKm: 3.5,
    perHourWaiting: 40.0,
    currency: "EUR",
    validFrom: "2026-06-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-halle-saale/63",
  },
  magdeburg: {
    cityId: "magdeburg",
    baseFare: 3.9,
    tiers: [
      { upToKm: 3, perKm: 3.1 },
      { upToKm: null, perKm: 2.3 },
    ],
    perKm: 3.1,
    perHourWaiting: 30.0,
    currency: "EUR",
    validFrom: "2023-12-01", // TODO: check if Magdeburg has a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-magdeburg/35",
  },
  krefeld: {
    cityId: "krefeld",
    baseFare: 4.2,
    tiers: [
      { upToKm: 2, perKm: 2.7 },
      { upToKm: 5, perKm: 2.5 },
      { upToKm: 15, perKm: 2.3 },
      { upToKm: null, perKm: 2.1 },
    ],
    perKm: 2.7,
    perHourWaiting: 35.0,
    currency: "EUR",
    validFrom: "2023-07-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-krefeld/9",
  },
  oberhausen: {
    cityId: "oberhausen",
    baseFare: 5.5,
    tiers: [{ upToKm: null, perKm: 2.6 }],
    perKm: 2.6,
    perHourWaiting: 33.0,
    currency: "EUR",
    validFrom: "2022-08-01", // TODO: check if Oberhausen has a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-oberhausen/81",
  },
  hagen: {
    cityId: "hagen",
    baseFare: 3.7,
    tiers: [
      { upToKm: 3, perKm: 2.7 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 2.7,
    perHourWaiting: 42.0,
    currency: "EUR",
    validFrom: "2022-10-10", // TODO: IHK overview still lists an older tariff – confirm with the city
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-hagen/12",
  },
  saarbruecken: {
    cityId: "saarbruecken",
    baseFare: 4.8,
    tiers: [
      { upToKm: 3, perKm: 3.1 },
      { upToKm: 10, perKm: 2.8 },
      { upToKm: null, perKm: 2.6 },
    ],
    perKm: 3.1,
    perHourWaiting: 41.0,
    currency: "EUR",
    validFrom: "2026-01-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-saarland/28",
  },
"""

TRANSIT = """
  gelsenkirchen: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  moenchengladbach: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  krefeld: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  oberhausen: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  hagen: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  braunschweig: {
    network: "VRB",
    networkUrl: "https://www.vrb-online.de",
    validFrom: "2026-01-01",
    groupSize: 2, // VRB day ticket for 2 people
    tickets: { single: 3.6, shortTrip: 2.0, day: 7.2, groupDay: 10.8 },
  },
  chemnitz: {
    network: "VMS",
    networkUrl: "https://www.cvag.de",
    validFrom: "2026-04-01",
    groupSize: 5,
    tickets: { single: 3.3, day: 6.6, groupDay: 25.0 }, // TODO: confirm Chemnitz = 1 fare zone
  },
  halle: {
    network: "MDV",
    networkUrl: "https://havag.com",
    validFrom: "2025-08-01", // TODO: check if MDV raised prices on 2026-08-01
    groupSize: 5,
    tickets: { single: 3.4, shortTrip: 2.4, day: 8.3, groupDay: 25.0 },
    airport: {
      name: "Leipzig/Halle Airport (LEJ)",
      lines: "S5 / S5X",
      minutes: 15,
      price: 4.8, // TODO: verify zones Halle → airport in the MDV journey planner
      ticket: "single",
      cityTicketValid: false,
      taxiKm: 20,
      taxiMin: 20,
    },
  },
  magdeburg: {
    network: "marego",
    networkUrl: "https://www.mvbnet.de",
    validFrom: "2026-08-01",
    groupSize: 1, // Magdeburg has no small-group day ticket (only for 16+ people)
    tickets: { single: 3.3, shortTrip: 2.0, day: 6.5 },
  },
"""


def blocks(text, pattern):
    """Split a pasted text into (id, block) pairs."""
    out, cur, cur_id = [], [], None
    for line in text.strip("\n").splitlines():
        m = re.match(pattern, line)
        if m and cur:
            out.append((cur_id, "\n".join(cur)))
            cur = []
        if m:
            cur_id = m.group(1)
        cur.append(line)
    if cur:
        out.append((cur_id, "\n".join(cur)))
    return out


def insert(path, start_marker, closing, items, exists_pattern):
    p = Path(path)
    if not p.exists():
        sys.exit(f"✗ {path} not found – run this in ~/Projects/fair-price")
    s = p.read_text(encoding="utf-8")
    start = s.find(start_marker)
    if start < 0:
        sys.exit(f"✗ '{start_marker}' not found in {path}")
    # find the bracket that closes this list/object by counting brackets
    # (works no matter how the closing line looks, e.g. "] as const;")
    open_ch = "[" if closing.strip().startswith("]") else "{"
    close_ch = "]" if open_ch == "[" else "}"
    i = s.find("=", start)
    i = s.find(open_ch, i)
    if i < 0:
        sys.exit(f"✗ start of list not found in {path}")
    depth, end, in_str = 0, -1, None
    j = i
    while j < len(s):
        c = s[j]
        if in_str:
            if c == "\\":
                j += 2
                continue
            if c == in_str:
                in_str = None
        elif c in "\"'`":
            in_str = c
        elif c == "/" and s[j:j+2] == "//":
            j = s.find("\n", j)
            if j < 0:
                break
            continue
        elif c in "[{":
            depth += 1
        elif c in "]}":
            depth -= 1
            if depth == 0:
                end = j
                break
        j += 1
    if end < 0:
        sys.exit(f"✗ end of list not found in {path}")
    # put new entries before the line that holds the closing bracket
    line_start = s.rfind("\n", 0, end)
    end = line_start if line_start > i else end
    new = []
    for cid, block in items:
        if re.search(exists_pattern.format(re.escape(cid)), s):
            print(f"  – {cid} already in {path}, skipped")
        else:
            new.append(block)
    if not new:
        return 0
    # make sure the entry before ours ends with a comma
    head = s[:end].rstrip()
    if not head.endswith((",", "[", "{")):
        head += ","
    s = head + "\n" + "\n".join(new) + s[end:]
    p.write_text(s, encoding="utf-8")
    print(f"✓ {path}: added {len(new)}")
    return len(new)


city_items = blocks(CITIES, r'^\s+id: "([a-z-]+)"')
# the cities block starts each entry with "  {", so group by the line before id
city_items = []
chunk = []
for line in CITIES.strip("\n").splitlines():
    chunk.append(line)
    if line.strip() == "},":
        cid = re.search(r'id: "([a-z-]+)"', "\n".join(chunk)).group(1)
        city_items.append((cid, "\n".join(chunk)))
        chunk = []

taxi_items = blocks(TAXI, r'^  ([a-z]+): \{')
transit_items = blocks(TRANSIT, r'^  ([a-z]+): \{')

insert("lib/cities.ts", "export const CITIES", "\n];", city_items, r'id: "{}"')
insert("lib/data/taxi-tariff.ts", "export const TAXI_TARIFFS", "\n};", taxi_items, r'\n\s+{}: \{{')
insert("lib/data/transit.ts", "export const TRANSIT", "\n};", transit_items, r'\n\s+{}: \{{')
print("Done. Now run:  npx tsc --noEmit")
