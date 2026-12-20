import { useLocale } from "next-intl";

/** Shows a fuel price like at the pump: 2,09⁹ € (last digit small and raised). */
export default function FuelPrice({ value }: { value: number }) {
  const locale = useLocale();
  const separator = locale === "de" ? "," : ".";

  // 2.099 → euros "2", cents "099"
  const [euros, cents] = value.toFixed(3).split(".");

  return (
    <span className="whitespace-nowrap">
      {euros}
      {separator}
      {cents.slice(0, 2)}
      <sup className="text-[0.6em]">{cents[2]}</sup> €
    </span>
  );
}