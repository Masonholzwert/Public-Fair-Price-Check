// Writes the town list (id, German name, centre) for build.py.
// node scripts/stops/export-cities.mjs > cities.json
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const { ALL_CITIES } = await import(pathToFileURL(resolve("lib/cities.ts")).href);
console.log(
  JSON.stringify(ALL_CITIES.map((c) => ({ id: c.id, name: c.name.de, lat: c.center.lat, lng: c.center.lng })))
);
