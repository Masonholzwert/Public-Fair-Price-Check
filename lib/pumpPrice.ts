/** "1,72⁹ €" – a fuel price in the pump format as plain text (for Olli's bubbles). */
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
export function pumpPrice(value: number, locale: string) {
  const [euros, cents] = value.toFixed(3).split(".");
  return `${euros}${locale === "de" ? "," : "."}${cents.slice(0, 2)}${SUP[Number(cents[2])]}\u00a0€`;
}
