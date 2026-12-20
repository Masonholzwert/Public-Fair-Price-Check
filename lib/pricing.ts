import { getItem, type Item } from "./data/items";
import { getZone, type Zone } from "./data/zones";

export type Rating = "fair" | "bit_high" | "above_normal";

export type ReferencePrice = {
  itemId: string;
  zoneId: string;
  min: number;
  typical: number;
  max: number;
  sampleCount: number;
  source: "official" | "seed" | "users";
};

export type PriceCheckResult = {
  rating: Rating;
  reference: ReferencePrice;
  limitedData: boolean;
  item: Item;
  zone: Zone;
};

/**
 * Single place reference prices come from. For the MVP this derives them
 * from the seed data; once Supabase holds approved submissions, swap the
 * lookup here without touching pages or API routes (see supabase/schema.sql).
 */
export function getReferencePrice(
  itemId: string,
  zoneId: string
): ReferencePrice | null {
  const item = getItem(itemId);
  const zone = getZone(zoneId);
  if (!item || !zone) return null;

  return {
    itemId,
    zoneId,
    min: roundToTen(item.base.min * zone.priceFactor),
    typical: roundToTen(item.base.typical * zone.priceFactor),
    max: roundToTen(item.base.max * zone.priceFactor),
    sampleCount: 0,
    source: "seed",
  };
}

/** Rating rule from the plan: ≤ typical → fair, ≤ max → a bit high, else above normal. */
export function ratePrice(
  itemId: string,
  zoneId: string,
  price: number
): PriceCheckResult | null {
  const reference = getReferencePrice(itemId, zoneId);
  const item = getItem(itemId);
  const zone = getZone(zoneId);
  if (!reference || !item || !zone) return null;

  const rating: Rating =
    price <= reference.typical
      ? "fair"
      : price <= reference.max
        ? "bit_high"
        : "above_normal";

  return {
    rating,
    reference,
    // Seed values always count as limited data (< 5 submissions).
    limitedData: reference.sampleCount < 5,
    item,
    zone,
  };
}

/** Round to 10 cents so seed-derived ranges look like prices, not math. */
function roundToTen(n: number): number {
  return Math.round(n * 10) / 10;
}
