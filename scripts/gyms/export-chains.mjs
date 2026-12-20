// Writes the gym chains and how to recognise them (from lib/data/fitness.ts) for build.py.
// node scripts/gyms/export-chains.mjs > chains.json
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const { GYM_CHAINS } = await import(pathToFileURL(resolve("lib/data/fitness.ts")).href);
console.log(
  JSON.stringify(
    GYM_CHAINS.filter((g) => g.match).map((g) => ({ id: g.id, pattern: g.match.source }))
  )
);
