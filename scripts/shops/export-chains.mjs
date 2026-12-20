// Writes the shop chains and shop kinds (from lib/data/shopping.ts) for build.py.
// node scripts/shops/export-chains.mjs > shops.json
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const { SHOP_CHAINS, OSM_SHOP_KINDS } = await import(pathToFileURL(resolve("lib/data/shopping.ts")).href);
console.log(
  JSON.stringify({
    chains: SHOP_CHAINS.map((c) => ({ id: c.id, kind: c.kind, pattern: c.match.source })),
    kinds: OSM_SHOP_KINDS,
  })
);
