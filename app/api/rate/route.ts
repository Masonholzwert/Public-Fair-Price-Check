import { ratePrice } from "@/lib/pricing";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const { itemId, zoneId, price } = (body ?? {}) as {
    itemId?: string;
    zoneId?: string;
    price?: number;
  };

  if (
    typeof itemId !== "string" ||
    typeof zoneId !== "string" ||
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price <= 0 ||
    price > 10000
  ) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }

  const result = ratePrice(itemId, zoneId, price);
  if (!result) {
    return Response.json({ error: "unknown_item_or_zone" }, { status: 404 });
  }

  return Response.json({
    rating: result.rating,
    limitedData: result.limitedData,
    reference: {
      min: result.reference.min,
      typical: result.reference.typical,
      max: result.reference.max,
      source: result.reference.source,
    },
  });
}
