"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useCity } from "@/components/CityProvider";
import {
  DEUTSCHLANDTICKET_PRICE,
  getTransit,
  networkFor,
  type TicketId,
} from "@/lib/data/transit";
import TicketAdvisor from "@/components/TicketAdvisor";
import AirportRoute from "@/components/AirportRoute";
import DeutschlandticketCalc from "@/components/extras/DeutschlandticketCalc";
import { useFeature } from "@/lib/client/macApp";
import RouteSearch from "@/components/RouteSearch";

// The order in which the tickets are shown
const TICKET_ORDER: TicketId[] = ["single", "shortTrip", "day", "groupDay"];

export default function TransitGuide() {
  const t = useTranslations("transit");
  const format = useFormatter();
  const locale = useLocale() as "de" | "en";
  const { city } = useCity();

  const cityName = city.name[locale];
  const transit = getTransit(city.id);
  const extras = useFeature("transitExtras"); // Mac app first
  const routes = useFeature("routeSearch"); // Mac app first
  const eur = (value: number) =>
    format.number(value, { style: "currency", currency: "EUR" });

  // No data for this city yet
  if (!transit) {
    // Small towns: at least the regional network, its price range and a link
    const net = networkFor(city.id);
    if (net) {
      return (
        <div className="space-y-4">
          <div className="glass space-y-2 rounded-card p-5 shadow-card">
            <p>{t("networkIntro", { city: cityName, network: net.name })}</p>
            {net.singleRange && (
              <p className="text-sm text-muted">
                {t("networkRange", {
                  network: net.name,
                  min: eur(net.singleRange[0]),
                  max: eur(net.singleRange[1]),
                })}
              </p>
            )}
            <a
              href={net.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-sm font-medium text-primary underline"
            >
              {t("checkPrices", { network: net.name })}
            </a>
            <p className="text-sm text-muted">
              {t("dticketTip", { price: eur(DEUTSCHLANDTICKET_PRICE) })}
            </p>
          </div>
          {routes && <RouteSearch start={city} />}
        </div>
      );
    }
    return (
      <div className="space-y-4">
        <div className="glass rounded-card p-5 shadow-card">
          <p className="text-muted">
            {t("noData", {
              city: cityName,
              price: eur(DEUTSCHLANDTICKET_PRICE),
            })}
          </p>
        </div>
        {routes && <RouteSearch start={city} />}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Ticket list */}
      <div className="glass rounded-card p-5 shadow-card">
        <p className="text-sm text-muted">
          {t("network", { network: transit.network })}
        </p>
        <ul className="mt-3 divide-y divide-border">
          {TICKET_ORDER.map((id) => {
            const price = transit.tickets[id];
            if (price === undefined) return null; // ticket not available
            return (
              <li key={id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium">{t(`tickets.${id}`)}</p>
                  {id === "groupDay" && (
                    <p className="text-sm text-muted">
                      {t("groupNote", { count: transit.groupSize })}
                    </p>
                  )}
                </div>
                <p className="text-lg font-semibold">{eur(price)}</p>
              </li>
            );
          })}
        </ul>
      </div>

      <TicketAdvisor transit={transit} />

      {routes && <RouteSearch start={city} />}

      {extras && <DeutschlandticketCalc transit={transit} />}

      {transit.airport && (
        <AirportRoute route={transit.airport} cityId={city.id} />
      )}
      {/* Deutschlandticket */}
      <div className="glass rounded-card p-5 shadow-card">
        <p className="font-semibold">{t("dticketTitle")}</p>
        <p className="mt-1 text-sm text-muted">
          {t("dticketText", { price: eur(DEUTSCHLANDTICKET_PRICE) })}
        </p>
      </div>

      {/* Note + link */}
      <p className="text-xs text-muted">
        {t("disclaimer", {
          validFrom: format.dateTime(new Date(transit.validFrom), {
            dateStyle: "medium",
          }),
        })}{" "}
        <a
          href={transit.networkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline"
        >
          {t("checkPrices", { network: transit.network })}
        </a>
      </p>
    </div>
  );
}
