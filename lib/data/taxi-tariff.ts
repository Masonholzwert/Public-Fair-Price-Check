/**
 * Official taxi tariffs per city (Taxentarif / Taxenordnung), entered by hand.
 * Values from overview sites (taxirechner.de, taxi-rechner.de, monsterdealz.de)
 * and the City of Cologne. Verify each against the city's official document
 * before launch and when a city announces changes.
 */

import { ALL_CITIES, CITY_STATE } from "../cities";

/** One price step: the per-km price applies up to `upToKm` (null = all remaining km). */
export type TariffTier = { upToKm: number | null; perKm: number };

export type TaxiTariff = {
  cityId: string;
  baseFare: number;
  /** Per-km prices by trip length, in order. */
  tiers: TariffTier[];
  /** Starting per-km price, for display ("from x €/km"). */
  perKm: number;
  perHourWaiting: number;
  currency: "EUR";
  validFrom: string;
  sourceUrl: string;
};

export const TAXI_TARIFFS: Record<string, TaxiTariff> = {  
  
  wuppertal: {
    cityId: "wuppertal",
    baseFare: 4.2,
    tiers: [
      { upToKm: 1, perKm: 3.3 },
      { upToKm: null, perKm: 2.9 },
    ],
    perKm: 3.3,
    perHourWaiting: 36.0,
    currency: "EUR",
    validFrom: "2024-01-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-wuppertal/56",
  },
  bielefeld: {
    cityId: "bielefeld",
    baseFare: 6.4,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 44.0,
    currency: "EUR",
    validFrom: "2022-08-01", // confirmed current (checked 11 Dec 2026): taxirechner.de 2026: still the Aug 2022 version (bielefeld.de)
    sourceUrl: "https://www.taxirechner.de/ort/bielefeld-33602.html",
  },
  bonn: {
    cityId: "bonn",
    baseFare: 4.9,
    tiers: [
      { upToKm: 1, perKm: 2.5 },
      { upToKm: null, perKm: 2.11 },
    ],
    perKm: 2.5,
    perHourWaiting: 33,
    currency: "EUR",
    validFrom: "2026-06-11", // council decision 11 Jun 2026, in force 4 weeks after publication in the Amtsblatt
    sourceUrl: "https://www.bonn.de/pressemitteilungen/juni-2026/bonner-rat-beschliesst-neuen-taxitarif.php",
  },
  muenster: {
    cityId: "muenster",
    baseFare: 4.3,
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 32.0,
    currency: "EUR",
    validFrom: "2024-10-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-münster/44",
  },
  mannheim: {
    cityId: "mannheim",
    baseFare: 3.8,
    tiers: [
      { upToKm: 2, perKm: 3.2 },
      { upToKm: null, perKm: 2.0 },
    ],
    perKm: 3.2,
    perHourWaiting: 33.0,
    currency: "EUR",
    validFrom: "2022-08-01", // confirmed current (checked 11 Dec 2026): official ordinance, still current
    sourceUrl: "https://www.mannheim.de/sites/default/files/2022-11/s03-06.pdf",
  },
  karlsruhe: {
    cityId: "karlsruhe",
    baseFare: 3.9,
    tiers: [
      { upToKm: 2, perKm: 3.6 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 3.6,
    perHourWaiting: 39.0,
    currency: "EUR",
    validFrom: "2022-11-01", // confirmed current (checked 11 Dec 2026): taxirechner.de 2026: still the Nov 2022 version (karlsruhe.de)
    sourceUrl: "https://www.taxirechner.de/ort/karlsruhe-76131.html",
  },
  augsburg: {
    cityId: "augsburg",
    baseFare: 3.9,
    tiers: [
      { upToKm: 1, perKm: 3.0 },
      { upToKm: null, perKm: 2.0 },
    ],
    perKm: 3.0,
    perHourWaiting: 30.0,
    currency: "EUR",
    validFrom: "2025-01-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-augsburg/27",
  },
  freiburg: {
    cityId: "freiburg",
    baseFare: 5.0,
    tiers: [
      { upToKm: 3, perKm: 3.5 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 3.5,
    perHourWaiting: 50.0,
    currency: "EUR",
    validFrom: "2023-05-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-freiburg/33",
  },
  luebeck: {
    cityId: "luebeck",
    baseFare: 4.1,
    tiers: [
      { upToKm: 3, perKm: 2.7 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 2.7,
    perHourWaiting: 36.0,
    currency: "EUR",
    validFrom: "2022-09-01", // confirmed current (checked 11 Dec 2026): official, last change Sep 2022
    sourceUrl: "https://www.luebeck.de/file/stvo_befoerderungsentgelte_2006_mit_aenderung_20220905.pdf",
  },
  rostock: {
    cityId: "rostock",
    baseFare: 3.9,
    tiers: [
      { upToKm: 2, perKm: 4.1 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 4.1,
    perHourWaiting: 38.0,
    currency: "EUR",
    validFrom: "2022-11-01", // confirmed current (checked 11 Dec 2026): taxirechner.de 2026: still the Nov 2022 version (rostock.de)
    sourceUrl: "https://www.taxirechner.de/ort/rostock-18055.html",
  },
  potsdam: {
    cityId: "potsdam",
    baseFare: 4.4,
    tiers: [
      { upToKm: 4, perKm: 2.5 },
      { upToKm: null, perKm: 2.1 },
    ],
    perKm: 2.5,
    perHourWaiting: 36.0,
    currency: "EUR",
    validFrom: "2023-02-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-potsdam/38",
  },
  erfurt: {
    cityId: "erfurt",
    baseFare: 5.5,
    tiers: [
      { upToKm: 4, perKm: 4.5 },
      { upToKm: null, perKm: 3.3 },
    ],
    perKm: 4.5,
    perHourWaiting: 48.0,
    currency: "EUR",
    validFrom: "2026-03-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-erfurt/91",
  },
  aachen: {
    cityId: "aachen",
    baseFare: 4.8,
    tiers: [
      { upToKm: 7, perKm: 2.4 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 2.4,
    perHourWaiting: 38.1,
    currency: "EUR",
    validFrom: "2023-03-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-aachen/98",
  },

  kiel: {
    cityId: "kiel",
    baseFare: 4.1,
    tiers: [
      { upToKm: 2, perKm: 2.5 },
      { upToKm: 6, perKm: 2.3 },
      { upToKm: null, perKm: 1.7 },
    ],
    perKm: 2.5,
    perHourWaiting: 30.0,
    currency: "EUR",
    validFrom: "2024-01-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-kiel/62",
  },

  frankfurt: {
    cityId: "frankfurt",
    baseFare: 4.0,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 38.0,
    currency: "EUR",
    validFrom: "2024-12-01", // TODO: confirm exact date in the official Taxentarif
    sourceUrl: "https://www.taxirechner.de/taxi-frankfurt/",
  },
  berlin: {
    cityId: "berlin",
    baseFare: 4.3,
    tiers: [
      { upToKm: 3, perKm: 2.8 },
      { upToKm: 7, perKm: 2.6 },
      { upToKm: null, perKm: 2.1 },
    ],
    perKm: 2.8,
    perHourWaiting: 30.0,
    currency: "EUR",
    validFrom: "2024-05-28",
    sourceUrl: "https://www.monsterdealz.de/magazin/taxikosten",
  },
  munich: {
    cityId: "munich",
    baseFare: 5.9,
    tiers: [
      { upToKm: 7, perKm: 2.7 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 2.7,
    perHourWaiting: 39.0,
    currency: "EUR",
    validFrom: "2026-07-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-münchen/59",
  },
  hamburg: {
    cityId: "hamburg",
    baseFare: 4.5,
    tiers: [
      { upToKm: 9, perKm: 2.7 },
      { upToKm: null, perKm: 2.0 },
    ],
    perKm: 2.7,
    perHourWaiting: 38.0,
    currency: "EUR",
    validFrom: "–", // TODO: look up the date in Hamburg's official tariff
    sourceUrl: "https://www.monsterdealz.de/magazin/taxikosten",
  },
  cologne: {
    cityId: "cologne",
    baseFare: 4.9,
    tiers: [{ upToKm: null, perKm: 2.9 }],
    perKm: 2.9,
    perHourWaiting: 36.0, // 0.60 € per minute
    currency: "EUR",
    validFrom: "2026-06-01", // next change: 1 March 2027 (5.00 € base, 3.00 €/km)
    sourceUrl:
      "https://www.stadt-koeln.de/politik-und-verwaltung/presse/mitteilungen/28285/index.html",
  },
  dortmund: {
    cityId: "dortmund",
    baseFare: 4.5,
    tiers: [
      { upToKm: 1, perKm: 2.5 },
      { upToKm: null, perKm: 1.95 },
    ],
    perKm: 2.5,
    perHourWaiting: 33.0,
    currency: "EUR",
    validFrom: "2022-07-01", // confirmed current (checked 11 Dec 2026): dortmund.de: tariff valid from 1 Jul 2022 is still current
    sourceUrl: "https://www.dortmund.de/rathaus-und-verwaltung/publikationen/ortsrecht/taxitarif.html",
  },
  essen: {
    cityId: "essen",
    baseFare: 4.4, // includes the first km
    tiers: [
      { upToKm: 1, perKm: 0 },
      { upToKm: 3, perKm: 2.8 },
      { upToKm: 5, perKm: 2.7 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 2.8,
    perHourWaiting: 36.0,
    currency: "EUR",
    validFrom: "2025-12-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-essen/57",
  },
  duisburg: {
    cityId: "duisburg",
    baseFare: 4.9,
    tiers: [{ upToKm: null, perKm: 2.5 }],
    perKm: 2.5,
    perHourWaiting: 33.0,
    currency: "EUR",
    validFrom: "2022-11-21", // confirmed current (checked 11 Dec 2026): official: fares unchanged since 21 Nov 2022 (4th amendment 2025 changed no prices)
    sourceUrl: "https://www.duisburg.de/rathaus/rathausundpolitik/ortsrecht/S32.08-Taxen-Tarifverordnung-ab-01.09.2025.pdf",
  },
  bochum: {
    cityId: "bochum",
    baseFare: 4.5,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 37.0,
    currency: "EUR",
    validFrom: "2023-04-01", // TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-bochum/26",
  },
  wiesbaden: {
    cityId: "wiesbaden",
    baseFare: 3.9,
    tiers: [
      { upToKm: 2, perKm: 2.9 },
      { upToKm: null, perKm: 1.8 },
    ],
    perKm: 2.9,
    perHourWaiting: 40.0,
    currency: "EUR",
    validFrom: "2022-08-01", // confirmed current (checked 11 Dec 2026): official ordinance, last change 1 Aug 2022
    sourceUrl: "https://wiesbaden.de/medien/downloads/rathaus/3-1.2-Taxitarifverordnung.pdf",
  },
  mainz: {
    cityId: "mainz",
    baseFare: 4.0,
    tiers: [
      { upToKm: 1, perKm: 4.0 },
      { upToKm: 4, perKm: 2.5 },
      { upToKm: null, perKm: 1.8 },
    ],
    perKm: 4.0,
    perHourWaiting: 40.0,
    currency: "EUR",
    validFrom: "2022-10-01", // TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-mainz/32",
  },
  darmstadt: {
    cityId: "darmstadt",
    baseFare: 4.0,
    tiers: [{ upToKm: null, perKm: 2.2 }],
    perKm: 2.2,
    perHourWaiting: 36.0,
    currency: "EUR",
    validFrom: "2022-09-01", // confirmed current (checked 11 Dec 2026): taxirechner.de 2026: still the Sep 2022 version (darmstadt.de)
    sourceUrl: "https://www.taxirechner.de/ort/darmstadt-64283.html",
  },
  leipzig: {
    cityId: "leipzig",
    baseFare: 4.5,
    tiers: [
      { upToKm: 3, perKm: 3.3 },
      { upToKm: 10, perKm: 2.4 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 3.3,
    perHourWaiting: 40.0,
    currency: "EUR",
    validFrom: "2026-07-10",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-leipzig/55",
  },
  dresden: {
    cityId: "dresden",
    baseFare: 4.9,
    tiers: [
      { upToKm: 4, perKm: 3.2 },
      { upToKm: 10, perKm: 2.6 },
      { upToKm: null, perKm: 2.4 },
    ],
    perKm: 3.2,
    perHourWaiting: 25.0,
    currency: "EUR",
    validFrom: "2026-04-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-dresden/54",
  },
  bremen: {
    cityId: "bremen",
    baseFare: 4.8,
    tiers: [
      { upToKm: 10, perKm: 2.7 },
      { upToKm: null, perKm: 2.3 },
    ],
    perKm: 2.7,
    perHourWaiting: 38.0,
    currency: "EUR",
    validFrom: "2025-02-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-bremen/42",
  },
  hanover: {
    cityId: "hanover",
    baseFare: 4.5,
    tiers: [{ upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 35.0,
    currency: "EUR",
    validFrom: "2025-08-01", // confirmed current (checked 11 Dec 2026): new ordinance from 1 Aug 2025, same prices
    sourceUrl: "https://e-government.hannover-stadt.de/lhhsimwebdd.nsf/E43DD8AC254CB6BBC1258C8A001B4466/$FILE/1045-2025_Anlage1.pdf",
  },
  nuremberg: {
    cityId: "nuremberg",
    baseFare: 4.9,
    tiers: [
      { upToKm: 1, perKm: 5.1 },
      { upToKm: 5, perKm: 2.7 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 5.1,
    perHourWaiting: 40.0,
    currency: "EUR",
    validFrom: "2026-06-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-nürnberg/60",
  },
  stuttgart: {
    cityId: "stuttgart",
    baseFare: 3.6, // TODO: verify, this is the 2019 base fare, probably higher now
    tiers: [
      { upToKm: 4, perKm: 3.0 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 3.0,
    perHourWaiting: 38.0, // TODO: verify
    currency: "EUR",
    validFrom: "–", // TODO: add date of the current tariff
    sourceUrl: "https://www.stuttgarter-nachrichten.de/inhalt.taxifahren-in-stuttgart-und-der-region-tarife-werden-teurer.06777e50-d19b-43c9-a2a5-e75a1939f029.html",
  },
  duesseldorf: {
    cityId: "duesseldorf",
    baseFare: 5.0, // TODO: verify, city proposal for Feb 2025
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 43.0, // TODO: verify, reports say €0.717–0.75 per minute
    currency: "EUR",
    validFrom: "2025-02-01", // TODO: verify
    sourceUrl: "https://taxi-times.com/duesseldorf-bekommt-tarifkorridor-will-aber-keinen-mindesttarif/",
  },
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
    validFrom: "2022-08-01", // confirmed current (checked 11 Dec 2026): taxirechner.de 2026: still the Aug 2022 version (oberhausen.de)
    sourceUrl: "https://www.taxirechner.de/ort/oberhausen-46045.html",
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
    validFrom: "2022-10-01", // confirmed current (checked 11 Dec 2026): taxirechner.de 2026: still the Oct 2022 version (hagen.de)
    sourceUrl: "https://www.hagen.de/FIRSTspiritWeb/hagen/media/files/hagen/m04/m0402/statutes/323213_Taxitarif.pdf",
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
  // ---- Wave 2 (Dec 2026): checked on taxi-rechner.de / official PDFs, day tariff ----
  kassel: {
    cityId: "kassel",
    baseFare: 4,
    tiers: [{ upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2026-06-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-kassel/64",
  },
  muelheim: {
    cityId: "muelheim",
    baseFare: 5.7,
    tiers: [{ upToKm: null, perKm: 2.76 }],
    perKm: 2.76,
    perHourWaiting: 37,
    currency: "EUR",
    validFrom: "2025-08-01",
    sourceUrl: "https://cms.muelheim-ruhr.de/sites/default/files/2025-09/Taxitarif.pdf",
  },
  ludwigshafen: {
    cityId: "ludwigshafen",
    baseFare: 3.6,
    tiers: [
      { upToKm: 3, perKm: 2.9 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 2.9,
    perHourWaiting: 34,
    currency: "EUR",
    validFrom: "2022-12-01", // confirmed current (checked 11 Dec 2026): taxirechner.de 2026: still the Dec 2022 version (ludwigshafen.de)
    sourceUrl: "https://www.taxirechner.de/ort/ludwigshafen-am-rhein-67059.html",
  },
  oldenburg: {
    cityId: "oldenburg",
    baseFare: 5.5,
    tiers: [
      { upToKm: 5, perKm: 3.1 },
      { upToKm: null, perKm: 2.7 },
    ],
    perKm: 3.1,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2026-01-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-oldenburg/37",
  },
  leverkusen: {
    cityId: "leverkusen",
    baseFare: 4.2,
    tiers: [{ upToKm: null, perKm: 2.5 }],
    perKm: 2.5,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2024-12-30",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-leverkusen/47",
  },
  osnabrueck: {
    cityId: "osnabrueck",
    baseFare: 6,
    tiers: [
      { upToKm: 1, perKm: 0 },
      { upToKm: null, perKm: 2.7 },
    ],
    perKm: 2.7,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2024-01-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-osnabrück/14",
  },
  solingen: {
    cityId: "solingen",
    baseFare: 4.4,
    tiers: [
      { upToKm: 1, perKm: 3.3 },
      { upToKm: null, perKm: 2.9 },
    ],
    perKm: 3.3,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2022-11-01", // confirmed current (checked 11 Dec 2026): taxirechner.de 2026: still the Nov 2022 version (solingen.de)
    sourceUrl: "https://www.taxirechner.de/ort/solingen-42651.html",
  },
  heidelberg: {
    cityId: "heidelberg",
    baseFare: 3.9,
    tiers: [
      { upToKm: 2, perKm: 3.4 },
      { upToKm: null, perKm: 2.3 },
    ],
    perKm: 3.4,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-08-01", // taxirechner.de: Heidelberg Taxientgeltverordnung, Stand Aug 2025
    sourceUrl: "https://www.taxirechner.de/ort/heidelberg-69115.html",
  },
  herne: {
    cityId: "herne",
    baseFare: 4.2,
    tiers: [{ upToKm: null, perKm: 2.3 }],
    perKm: 2.3,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2022-11-01", // confirmed current (checked 11 Dec 2026): Amtsblatt Herne 46/2022, still current per taxirechner.de 2026
    sourceUrl: "https://www.herne.de/PDF/Amtsblatt/amtsblatt_46_2022_bf_ua.pdf",
  },
  neuss: {
    cityId: "neuss",
    baseFare: 3.9,
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 25,
    currency: "EUR",
    validFrom: "2024-12-01", // TODO: sources differ (IHK: 3.90/2.70, taxi-rechner: 3.80/2.60) – confirm with Rhein-Kreis Neuss
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  regensburg: {
    cityId: "regensburg",
    baseFare: 4.9,
    tiers: [
      { upToKm: 5, perKm: 2.6 },
      { upToKm: null, perKm: 2.4 },
    ],
    perKm: 2.6,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2025-03-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-regensburg/17",
  },
  paderborn: {
    cityId: "paderborn",
    baseFare: 4.7,
    tiers: [{ upToKm: null, perKm: 3.2 }],
    perKm: 3.2,
    perHourWaiting: 48,
    currency: "EUR",
    validFrom: "2026-06-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-paderborn/15",
  },
  ingolstadt: {
    cityId: "ingolstadt",
    baseFare: 4.7,
    tiers: [
      { upToKm: 5, perKm: 2.8 },
      { upToKm: 10, perKm: 2.6 },
      { upToKm: null, perKm: 2.4 },
    ],
    perKm: 2.8,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2024-01-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-ingolstadt/68",
  },
  offenbach: {
    cityId: "offenbach",
    baseFare: 5,
    tiers: [{ upToKm: null, perKm: 2.2 }],
    perKm: 2.2,
    perHourWaiting: 39,
    currency: "EUR",
    validFrom: "2022-11-17", // confirmed current (checked 11 Dec 2026): taxirechner.de 2026: still the Nov 2022 version (offenbach.de)
    sourceUrl: "https://www.offenbach.de/buerger_innen/verkehr-mobilitaet/meldungen/erhoehung-taxitarif17.11.2022.php",
  },
  wuerzburg: {
    cityId: "wuerzburg",
    baseFare: 5.5,
    tiers: [
      { upToKm: 3, perKm: 2.5 },
      { upToKm: null, perKm: 1.8 },
    ],
    perKm: 2.5,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2023-09-29",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-würzburg/67",
  },
  fuerth: {
    cityId: "fuerth",
    baseFare: 4.9,
    tiers: [
      { upToKm: 1, perKm: 5.1 },
      { upToKm: 5, perKm: 2.7 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 5.1,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2026-06-01", // TODO: 1st km at 5.10 looks unusual – confirm with the city
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-fürth/52",
  },
  ulm: {
    cityId: "ulm",
    baseFare: 3.9,
    tiers: [
      { upToKm: 2, perKm: 3.8 },
      { upToKm: 5, perKm: 2.3 },
      { upToKm: null, perKm: 2.1 },
    ],
    perKm: 3.8,
    perHourWaiting: 28.8,
    currency: "EUR",
    validFrom: "2026-04-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-ulm/48",
  },
  heilbronn: {
    cityId: "heilbronn",
    baseFare: 4.2,
    tiers: [
      { upToKm: 3, perKm: 3.2 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 3.2,
    perHourWaiting: 43,
    currency: "EUR",
    validFrom: "2024-04-02",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-heilbronn/88",
  },
  pforzheim: {
    cityId: "pforzheim",
    baseFare: 4.3,
    tiers: [
      { upToKm: 1, perKm: 4.5 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 4.5,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2024-03-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-pforzheim/39",
  },
  wolfsburg: {
    cityId: "wolfsburg",
    baseFare: 4.6,
    tiers: [
      { upToKm: 3, perKm: 3 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 3,
    perHourWaiting: 24,
    currency: "EUR",
    validFrom: "2022-11-01", // confirmed current (checked 11 Dec 2026): taxirechner.de 2026: still the Nov 2022 version (wolfsburg.de)
    sourceUrl: "https://www.taxirechner.de/ort/wolfsburg-38440.html",
  },
  goettingen: {
    cityId: "goettingen",
    baseFare: 4.5,
    tiers: [
      { upToKm: 3, perKm: 3.1 },
      { upToKm: null, perKm: 2.7 },
    ],
    perKm: 3.1,
    perHourWaiting: 30,
    currency: "EUR",
    validFrom: "2023-03-15",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-göttingen/69",
  },
  bottrop: {
    cityId: "bottrop",
    baseFare: 4.2,
    tiers: [{ upToKm: null, perKm: 2.3 }],
    perKm: 2.3,
    perHourWaiting: 33,
    currency: "EUR",
    validFrom: "2023-01-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-bottrop/23",
  },
  reutlingen: {
    cityId: "reutlingen",
    baseFare: 4.4,
    tiers: [
      { upToKm: 2, perKm: 2.6 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 2.6,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2023-02-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-reutlingen/90",
  },
  koblenz: {
    cityId: "koblenz",
    baseFare: 4,
    tiers: [
      { upToKm: 1, perKm: 4 },
      { upToKm: null, perKm: 2.3 },
    ],
    perKm: 4,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2022-05-01", // confirmed current (checked 11 Dec 2026): taxi-rechner.de checked 14 Jan 2026: still the May 2022 version
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-koblenz/71",
  },
  bremerhaven: {
    cityId: "bremerhaven",
    baseFare: 5,
    tiers: [
      { upToKm: 10, perKm: 2.4 },
      { upToKm: null, perKm: 2 },
    ],
    perKm: 2.4,
    perHourWaiting: 35,
    currency: "EUR",
    validFrom: "2025-07-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-bremerhaven/905",
  },
  recklinghausen: {
    cityId: "recklinghausen",
    baseFare: 4.8,
    tiers: [{ upToKm: null, perKm: 2.5 }],
    perKm: 2.5,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-06-01", // TODO: IHK list (Nov 2025) still shows 4.40/2.20 from 2023 – confirm with Kreis Recklinghausen
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-recklinghausen/110",
  },
  erlangen: {
    cityId: "erlangen",
    baseFare: 4.7,
    tiers: [
      { upToKm: 1, perKm: 4.7 },
      { upToKm: 5, perKm: 2.6 },
      { upToKm: null, perKm: 2.1 },
    ],
    perKm: 4.7,
    perHourWaiting: 33,
    currency: "EUR",
    validFrom: "2023-01-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-erlangen/72",
  },
  bergischgladbach: {
    cityId: "bergischgladbach",
    baseFare: 4.3,
    tiers: [
      { upToKm: 5, perKm: 3.1 },
      { upToKm: null, perKm: 2.8 },
    ],
    perKm: 3.1,
    perHourWaiting: 40.3,
    currency: "EUR",
    validFrom: "2025-06-01",
    sourceUrl: "https://www.rbk-direkt.de/download/4349/taxentarif---flyer",
  },
  jena: {
    cityId: "jena",
    baseFare: 5.7,
    tiers: [
      { upToKm: 1, perKm: 3.5 },
      { upToKm: null, perKm: 2.7 },
    ],
    perKm: 3.5,
    perHourWaiting: 35,
    currency: "EUR",
    validFrom: "2023-04-01", // new tariff from 1 Dec 2026 (+11% day, +16% night, jenatv.de), exact figures not published online yet
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-jena/40",
  },
  trier: {
    cityId: "trier",
    baseFare: 4.7,
    tiers: [
      { upToKm: 4, perKm: 3.1 },
      { upToKm: null, perKm: 2.65 },
    ],
    perKm: 3.1,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2026-08-01", // official Taxisatzung of 14 Apr 2026 (replaces the 25 Aug 2022 one)
    sourceUrl: "https://www.trier.de/File/taxisatzung.pdf",
  },
  // ---- Wave 3 (Dec 2026): checked on taxi-rechner.de / official PDFs, day tariff ----
  remscheid: {
    cityId: "remscheid",
    baseFare: 4.2,
    tiers: [
      { upToKm: 1, perKm: 3.2 },
      { upToKm: null, perKm: 2.9 },
    ],
    perKm: 3.2,
    perHourWaiting: 24,
    currency: "EUR",
    validFrom: "2023-01-01", // TODO: 24 €/h is traffic waiting, 45 €/h if the customer waits; check for a newer tariff
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  salzgitter: {
    cityId: "salzgitter",
    baseFare: 3.9,
    tiers: [
      { upToKm: 3, perKm: 2.6 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 2.6,
    perHourWaiting: 28,
    currency: "EUR",
    validFrom: "2022-05-01", // confirmed current (checked 11 Dec 2026): no increase since 2022 (dpa, 28 Jul 2026)
    sourceUrl: "https://www.volksstimme.de/panorama/wo-taxifahren-in-niedersachsen-teurer-wird-4292444",
  },
  moers: {
    cityId: "moers",
    baseFare: 5.5,
    tiers: [{ upToKm: null, perKm: 3.2 }],
    perKm: 3.2,
    perHourWaiting: 48,
    currency: "EUR",
    validFrom: "2026-01-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-moers/83-605",
  },
  siegen: {
    cityId: "siegen",
    baseFare: 4,
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2026-06-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-siegen-wittgenstein/31",
  },
  hildesheim: {
    cityId: "hildesheim",
    baseFare: 4,
    tiers: [{ upToKm: null, perKm: 2.5 }],
    perKm: 2.5,
    perHourWaiting: 28,
    currency: "EUR",
    validFrom: "2022-09-29", // confirmed current (checked 11 Dec 2026): no increase since 2022 (dpa, 28 Jul 2026)
    sourceUrl: "https://www.volksstimme.de/panorama/wo-taxifahren-in-niedersachsen-teurer-wird-4292444",
  },
  cottbus: {
    cityId: "cottbus",
    baseFare: 3.4,
    tiers: [
      { upToKm: 2, perKm: 2.6 },
      { upToKm: null, perKm: 2 },
    ],
    perKm: 2.6,
    perHourWaiting: 30,
    currency: "EUR",
    validFrom: "2021-06-19", // TODO: tariff from 2021 – check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-cottbus/25",
  },
  guetersloh: {
    cityId: "guetersloh",
    baseFare: 6,
    tiers: [
      { upToKm: 5, perKm: 2.8 },
      { upToKm: null, perKm: 2.6 },
    ],
    perKm: 2.8,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2026-05-01", // official Kreis Gütersloh Taxentarifordnung 20/2026 (Amtsblatt 1001); from 1 Jan 2027: 3.00/2.70 per km, 44 €/h waiting
    sourceUrl: "https://www.kreis-guetersloh.de/aktuelles/amtsblaetter/aktuelle-amtsblaetter/amtsblatt-nr-1001-vom-03-03-2026.pdf",
  },
  kaiserslautern: {
    cityId: "kaiserslautern",
    baseFare: 3.5,
    tiers: [
      { upToKm: 3, perKm: 2.3 },
      { upToKm: null, perKm: 2.1 },
    ],
    perKm: 2.3,
    perHourWaiting: 35,
    currency: "EUR",
    validFrom: "2022-09-01", // confirmed current (checked 11 Dec 2026): taxi-rechner.de checked 14 Jan 2026: still the Sep 2022 version
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-kaiserslautern/73",
  },
  schwerin: {
    cityId: "schwerin",
    baseFare: 4.5,
    tiers: [
      { upToKm: 2, perKm: 4 },
      { upToKm: 4, perKm: 3.5 },
      { upToKm: null, perKm: 2.3 },
    ],
    perKm: 4,
    perHourWaiting: 45,
    currency: "EUR",
    validFrom: "2026-01-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-schwerin/118",
  },
  witten: {
    cityId: "witten",
    baseFare: 10,
    tiers: [
      { upToKm: 2, perKm: 0 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 2.5,
    perHourWaiting: 40.5,
    currency: "EUR",
    validFrom: "2024-10-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-ennepe-ruhr/20",
  },
  hanau: {
    cityId: "hanau",
    baseFare: 4,
    tiers: [{ upToKm: null, perKm: 2.3 }],
    perKm: 2.3,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2023-02-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-hanau/135",
  },
  gera: {
    cityId: "gera",
    baseFare: 7,
    tiers: [{ upToKm: null, perKm: 3.5 }],
    perKm: 3.5,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2025-11-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-gera/50",
  },
  iserlohn: {
    cityId: "iserlohn",
    baseFare: 4.5,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 45,
    currency: "EUR",
    validFrom: "2022-08-01", // TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-märkischer-kreis/134",
  },
  esslingen: {
    cityId: "esslingen",
    baseFare: 4.2,
    tiers: [
      { upToKm: 4, perKm: 3 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 3,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2022-10-01", // TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-esslingen/120",
  },
  ludwigsburg: {
    cityId: "ludwigsburg",
    baseFare: 4.5,
    tiers: [
      { upToKm: null, perKm: 3.2 },
    ],
    perKm: 3.2,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2026-08-01", // Landkreis Ludwigsburg Taxitarif-Verordnung 2026 (2.20/km applies only to the approach from outside town)
    sourceUrl: "https://www.landkreis-ludwigsburg.de/fileadmin/user_upload/seiteninhalte/verkehr-sicherheit/bus-bahn/personenbefoerderung-taxi-mietwagen/Taxitarif-Verordnung_2026.pdf",
  },
  dueren: {
    cityId: "dueren",
    baseFare: 4.8,
    tiers: [{ upToKm: null, perKm: 2.9 }],
    perKm: 2.9,
    perHourWaiting: 43,
    currency: "EUR",
    validFrom: "2026-04-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-düren/119",
  },
  zwickau: {
    cityId: "zwickau",
    baseFare: 5,
    tiers: [
      { upToKm: 3, perKm: 3.5 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 3.5,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2026-02-15", // official Landkreis Zwickau Taxitarifverordnung of 10 Dec 2025, in force 15 Feb 2026
    sourceUrl: "https://www.landkreis-zwickau.de/uploads/formulare/Taxitarifverordnung10122025_1471.pdf",
  },
  tuebingen: {
    cityId: "tuebingen",
    baseFare: 5,
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2024-09-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-tübingen/138",
  },
  flensburg: {
    cityId: "flensburg",
    baseFare: 4.2,
    tiers: [
      { upToKm: 2, perKm: 2.6 },
      { upToKm: 6, perKm: 2.2 },
      { upToKm: null, perKm: 1.9 },
    ],
    perKm: 2.6,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2025-05-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-flensburg/114",
  },
  ratingen: {
    cityId: "ratingen",
    baseFare: 3.5,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 32.5,
    currency: "EUR",
    validFrom: "2023-02-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-mettmann/53",
  },
  // ---- Wave 4 (10 Dec 2026). NRW: IHK Mittlerer Niederrhein list (Nov 2025)
  // or taxi-rechner.de when it shows a newer tariff. Day tariff only. ----
  hamm: {
    cityId: "hamm",
    baseFare: 4.5,
    tiers: [
      { upToKm: null, perKm: 2.8 },
    ],
    perKm: 2.8,
    perHourWaiting: 45,
    currency: "EUR",
    validFrom: "2026-01-01", // taxirechner.de (Stand Jan 2026, from a hamm.de amending ordinance); exact start date not given
    sourceUrl: "https://www.taxirechner.de/ort/hamm-59063.html",
  },
  luenen: {
    cityId: "luenen",
    baseFare: 5,
    tiers: [{ upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2026-08-01", // Kreis Unna
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-unna/5",
  },
  unna: {
    cityId: "unna",
    baseFare: 5,
    tiers: [{ upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2026-08-01", // Kreis Unna
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-unna/5",
  },
  marl: {
    cityId: "marl",
    baseFare: 4.8,
    tiers: [{ upToKm: null, perKm: 2.5 }],
    perKm: 2.5,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-06-01", // Kreis Recklinghausen, same as recklinghausen. TODO: IHK list (Nov 2025) still shows 4.40/2.20
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-recklinghausen/110",
  },
  gladbeck: {
    cityId: "gladbeck",
    baseFare: 4.8,
    tiers: [{ upToKm: null, perKm: 2.5 }],
    perKm: 2.5,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-06-01", // Kreis Recklinghausen, same as recklinghausen. TODO: IHK list (Nov 2025) still shows 4.40/2.20
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-recklinghausen/110",
  },
  dorsten: {
    cityId: "dorsten",
    baseFare: 4.8,
    tiers: [{ upToKm: null, perKm: 2.5 }],
    perKm: 2.5,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-06-01", // Kreis Recklinghausen, same as recklinghausen. TODO: IHK list (Nov 2025) still shows 4.40/2.20
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-recklinghausen/110",
  },
  castroprauxel: {
    cityId: "castroprauxel",
    baseFare: 4.8,
    tiers: [{ upToKm: null, perKm: 2.5 }],
    perKm: 2.5,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-06-01", // Kreis Recklinghausen, same as recklinghausen. TODO: IHK list (Nov 2025) still shows 4.40/2.20
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-recklinghausen/110",
  },
  herten: {
    cityId: "herten",
    baseFare: 4.8,
    tiers: [{ upToKm: null, perKm: 2.5 }],
    perKm: 2.5,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-06-01", // Kreis Recklinghausen, same as recklinghausen. TODO: IHK list (Nov 2025) still shows 4.40/2.20
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-recklinghausen/110",
  },
  velbert: {
    cityId: "velbert",
    baseFare: 3.5,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 32.5,
    currency: "EUR",
    validFrom: "2023-02-01", // Kreis Mettmann, same as ratingen
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-mettmann/53",
  },
  hilden: {
    cityId: "hilden",
    baseFare: 3.5,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 32.5,
    currency: "EUR",
    validFrom: "2023-02-01", // Kreis Mettmann, same as ratingen
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-mettmann/53",
  },
  langenfeld: {
    cityId: "langenfeld",
    baseFare: 3.5,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 32.5,
    currency: "EUR",
    validFrom: "2023-02-01", // Kreis Mettmann, same as ratingen
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-mettmann/53",
  },
  minden: {
    cityId: "minden",
    baseFare: 4.4,
    tiers: [{ upToKm: null, perKm: 2.75 }],
    perKm: 2.75,
    perHourWaiting: 43.75,
    currency: "EUR",
    validFrom: "2023-01-01", // Kreis Minden-Lübbecke
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-minden-lübbecke/139",
  },
  viersen: {
    cityId: "viersen",
    baseFare: 4.7,
    tiers: [{ upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-02-01", // Kreis Viersen. 40 €/h first 5 min, then 50 €/h
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  rheine: {
    cityId: "rheine",
    baseFare: 4.3,
    tiers: [{ upToKm: null, perKm: 2.6 }],
    perKm: 2.6,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2024-07-01", // Kreis Steinfurt
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  arnsberg: {
    cityId: "arnsberg",
    baseFare: 4.3,
    tiers: [{ upToKm: null, perKm: 2.6 }],
    perKm: 2.6,
    perHourWaiting: 40.8,
    currency: "EUR",
    validFrom: "2022-08-01", // Hochsauerlandkreis. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-hochsauerlandkreis/145",
  },
  lippstadt: {
    cityId: "lippstadt",
    baseFare: 4.4,
    tiers: [{ upToKm: null, perKm: 2.6 }],
    perKm: 2.6,
    perHourWaiting: 40.8,
    currency: "EUR",
    validFrom: "2023-04-01", // Kreis Soest
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-soest/144",
  },
  troisdorf: {
    cityId: "troisdorf",
    baseFare: 5.2,
    tiers: [
      { upToKm: null, perKm: 2.9 },
    ],
    perKm: 2.9,
    perHourWaiting: 43.3,
    currency: "EUR",
    validFrom: "2026-05-01", // official Rhein-Sieg-Kreis Tarifordnung 2026/27. 43.30 €/h for the first 5 min, then 50 €/h. From 1 Jan 2027: 5.40 base, 3.00/km
    sourceUrl: "https://www.rhein-sieg-kreis.de/vv/ressourcen/medien/Rechts-und__Richtliniensammlung_des_Rhein-Sieg-Kreises_/Tarifordnung-Taxen-2026-2027.pdf",
  },
  sanktaugustin: {
    cityId: "sanktaugustin",
    baseFare: 5.2,
    tiers: [
      { upToKm: null, perKm: 2.9 },
    ],
    perKm: 2.9,
    perHourWaiting: 43.3,
    currency: "EUR",
    validFrom: "2026-05-01", // official Rhein-Sieg-Kreis Tarifordnung 2026/27. 43.30 €/h for the first 5 min, then 50 €/h. From 1 Jan 2027: 5.40 base, 3.00/km
    sourceUrl: "https://www.rhein-sieg-kreis.de/vv/ressourcen/medien/Rechts-und__Richtliniensammlung_des_Rhein-Sieg-Kreises_/Tarifordnung-Taxen-2026-2027.pdf",
  },
  bocholt: {
    cityId: "bocholt",
    baseFare: 4.3,
    tiers: [{ upToKm: null, perKm: 2.6 }],
    perKm: 2.6,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2024-06-13", // Kreis Borken
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  detmold: {
    cityId: "detmold",
    baseFare: 10,
    tiers: [
      { upToKm: 2, perKm: 0 },
      { upToKm: null, perKm: 3 },
    ],
    perKm: 3,
    perHourWaiting: 48,
    currency: "EUR",
    validFrom: "2026-09-01", // Kreis Lippe official tariff: 10 € includes the first 2 km
    sourceUrl: "https://www.kreis-lippe.de/kreis-lippe-wAssets/docs/aktuelles/amtliche-bekanntmachungen/fachbereich-ordnung-verkehr-verbraucherschutz/verkehr/260714-Taxitarifordnung.pdf",
  },
  badsalzuflen: {
    cityId: "badsalzuflen",
    baseFare: 10,
    tiers: [
      { upToKm: 2, perKm: 0 },
      { upToKm: null, perKm: 3 },
    ],
    perKm: 3,
    perHourWaiting: 48,
    currency: "EUR",
    validFrom: "2026-09-01", // Kreis Lippe official tariff: 10 € includes the first 2 km
    sourceUrl: "https://www.kreis-lippe.de/kreis-lippe-wAssets/docs/aktuelles/amtliche-bekanntmachungen/fachbereich-ordnung-verkehr-verbraucherschutz/verkehr/260714-Taxitarifordnung.pdf",
  },
  luedenscheid: {
    cityId: "luedenscheid",
    baseFare: 4.5,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 45,
    currency: "EUR",
    validFrom: "2022-08-01", // Märkischer Kreis, same as iserlohn. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-märkischer-kreis/134",
  },
  dinslaken: {
    cityId: "dinslaken",
    baseFare: 5.5,
    tiers: [{ upToKm: null, perKm: 3.2 }],
    perKm: 3.2,
    perHourWaiting: 48,
    currency: "EUR",
    validFrom: "2026-01-01", // Kreis Wesel, same as moers
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-moers/83-605",
  },
  wesel: {
    cityId: "wesel",
    baseFare: 5.5,
    tiers: [{ upToKm: null, perKm: 3.2 }],
    perKm: 3.2,
    perHourWaiting: 48,
    currency: "EUR",
    validFrom: "2026-01-01", // Kreis Wesel, same as moers
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-moers/83-605",
  },
  herford: {
    cityId: "herford",
    baseFare: 4.35,
    tiers: [{ upToKm: null, perKm: 2.75 }],
    perKm: 2.75,
    perHourWaiting: 43.75,
    currency: "EUR",
    validFrom: "2022-10-01", // Kreis Herford. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-herford/74",
  },
  kerpen: {
    cityId: "kerpen",
    baseFare: 4.7,
    tiers: [{ upToKm: null, perKm: 2.9 }],
    perKm: 2.9,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2022-07-01", // Rhein-Erft-Kreis. IHK: 41 €/h first 10 min, then 48 €/h. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-rhein-erft/154",
  },
  bergheim: {
    cityId: "bergheim",
    baseFare: 4.7,
    tiers: [{ upToKm: null, perKm: 2.9 }],
    perKm: 2.9,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2022-07-01", // Rhein-Erft-Kreis. IHK: 41 €/h first 10 min, then 48 €/h. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-rhein-erft/154",
  },
  huerth: {
    cityId: "huerth",
    baseFare: 4.7,
    tiers: [{ upToKm: null, perKm: 2.9 }],
    perKm: 2.9,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2022-07-01", // Rhein-Erft-Kreis. IHK: 41 €/h first 10 min, then 48 €/h. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-rhein-erft/154",
  },
  dormagen: {
    cityId: "dormagen",
    baseFare: 3.9,
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 25,
    currency: "EUR",
    validFrom: "2024-12-01", // Rhein-Kreis Neuss, same as neuss. 25 €/h first 5 min, then 45 €/h
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  grevenbroich: {
    cityId: "grevenbroich",
    baseFare: 3.9,
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 25,
    currency: "EUR",
    validFrom: "2024-12-01", // Rhein-Kreis Neuss, same as neuss. 25 €/h first 5 min, then 45 €/h
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  meerbusch: {
    cityId: "meerbusch",
    baseFare: 3.9,
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 25,
    currency: "EUR",
    validFrom: "2024-12-01", // Rhein-Kreis Neuss, same as neuss. 25 €/h first 5 min, then 45 €/h
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  euskirchen: {
    cityId: "euskirchen",
    baseFare: 4.5,
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 43.5,
    currency: "EUR",
    validFrom: "2023-02-01", // Kreis Euskirchen
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-euskirchen/176",
  },
  stolberg: {
    cityId: "stolberg",
    baseFare: 4.8,
    tiers: [
      { upToKm: 7, perKm: 2.4 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 2.4,
    perHourWaiting: 38.1,
    currency: "EUR",
    validFrom: "2022-12-15", // StädteRegion Aachen, same values as aachen
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  eschweiler: {
    cityId: "eschweiler",
    baseFare: 4.8,
    tiers: [
      { upToKm: 7, perKm: 2.4 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 2.4,
    perHourWaiting: 38.1,
    currency: "EUR",
    validFrom: "2022-12-15", // StädteRegion Aachen, same values as aachen
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  hattingen: {
    cityId: "hattingen",
    baseFare: 10,
    tiers: [
      { upToKm: 2, perKm: 0 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 2.5,
    perHourWaiting: 40.5,
    currency: "EUR",
    validFrom: "2024-10-01", // Ennepe-Ruhr-Kreis, same as witten: 10 € includes the first 2 km
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-ennepe-ruhr/20",
  },
  bayreuth: {
    cityId: "bayreuth",
    baseFare: 4.9,
    tiers: [
      { upToKm: 2, perKm: 3.5 },
      { upToKm: 9, perKm: 2.9 },
      { upToKm: null, perKm: 2.1 },
    ],
    perKm: 3.5,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2025-11-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-bayreuth/133",
  },
  bamberg: {
    cityId: "bamberg",
    baseFare: 4.9,
    tiers: [
      { upToKm: 3, perKm: 3 },
      { upToKm: 6, perKm: 2.8 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 3,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-06-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-bamberg/113",
  },
  landshut: {
    cityId: "landshut",
    baseFare: 4.7,
    tiers: [
      { upToKm: 3, perKm: 2.5 },
      { upToKm: 8, perKm: 2.3 },
      { upToKm: null, perKm: 2 },
    ],
    perKm: 2.5,
    perHourWaiting: 32,
    currency: "EUR",
    validFrom: "2023-07-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-landshut/399",
  },
  aschaffenburg: {
    cityId: "aschaffenburg",
    baseFare: 3.8,
    tiers: [{ upToKm: null, perKm: 2.3 }],
    perKm: 2.3,
    perHourWaiting: 32,
    currency: "EUR",
    validFrom: "2022-08-01", // TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-aschaffenburg/125",
  },
  kempten: {
    cityId: "kempten",
    baseFare: 4.7,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 35,
    currency: "EUR",
    validFrom: "2025-07-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-kempten/400",
  },
  rosenheim: {
    cityId: "rosenheim",
    baseFare: 6.3,
    tiers: [{ upToKm: null, perKm: 2.3 }],
    perKm: 2.3,
    perHourWaiting: 39,
    currency: "EUR",
    validFrom: "2023-04-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-rosenheim/436",
  },
  passau: {
    cityId: "passau",
    baseFare: 4.8,
    tiers: [
      { upToKm: 5, perKm: 2.8 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 2.8,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2025-04-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-passau/384",
  },
  konstanz: {
    cityId: "konstanz",
    baseFare: 4.9,
    tiers: [
      { upToKm: 5, perKm: 3 },
      { upToKm: null, perKm: 2.8 },
    ],
    perKm: 3,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-07-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-konstanz/142",
  },
  villingenschwenningen: {
    cityId: "villingenschwenningen",
    baseFare: 5,
    tiers: [
      { upToKm: 5, perKm: 3.1 },
      { upToKm: null, perKm: 2.6 },
    ],
    perKm: 3.1,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2023-06-01", // Schwarzwald-Baar-Kreis
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-schwarzwald-baar/140",
  },
  friedrichshafen: {
    cityId: "friedrichshafen",
    baseFare: 4.5,
    tiers: [
      { upToKm: 5, perKm: 2.9 },
      { upToKm: null, perKm: 2.7 },
    ],
    perKm: 2.9,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2026-04-01", // Bodenseekreis
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-bodenseekreis/396",
  },
  giessen: {
    cityId: "giessen",
    baseFare: 3.8,
    tiers: [
      { upToKm: 10, perKm: 2.5 },
      { upToKm: null, perKm: 2.3 },
    ],
    perKm: 2.5,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2023-04-07",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-giessen/6",
  },
  marburg: {
    cityId: "marburg",
    baseFare: 3.7,
    tiers: [
      { upToKm: 1, perKm: 3 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 3,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2025-02-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-marburg/93",
  },
  fulda: {
    cityId: "fulda",
    baseFare: 3.75,
    tiers: [
      { upToKm: 1, perKm: 3.5 },
      { upToKm: null, perKm: 2.4 },
    ],
    perKm: 3.5,
    perHourWaiting: 39,
    currency: "EUR",
    validFrom: "2022-09-01", // TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-fulda/127",
  },
  lueneburg: {
    cityId: "lueneburg",
    baseFare: 4.9,
    tiers: [{ upToKm: null, perKm: 3 }],
    perKm: 3,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2026-04-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-lüneburg/103",
  },
  delmenhorst: {
    cityId: "delmenhorst",
    baseFare: 4.6,
    tiers: [
      { upToKm: 10, perKm: 2.9 },
      { upToKm: null, perKm: 2.6 },
    ],
    perKm: 2.9,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2022-10-01", // confirmed current (checked 11 Dec 2026): taxirechner.de 2026: still the Oct 2022 ordinance (delmenhorst.de)
    sourceUrl: "https://www.delmenhorst.de/medien/bindata/rathaus-online/satzungen/13TaxenVO220928.pdf",
  },
  wilhelmshaven: {
    cityId: "wilhelmshaven",
    baseFare: 5.5,
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2024-06-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-wilhelmshaven/137",
  },
  celle: {
    cityId: "celle",
    baseFare: 5,
    tiers: [
      { upToKm: 3, perKm: 3 },
      { upToKm: null, perKm: 2.6 },
    ],
    perKm: 3,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-02-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-celle/99",
  },
  worms: {
    cityId: "worms",
    baseFare: 3.9,
    tiers: [{ upToKm: null, perKm: 2.5 }],
    perKm: 2.5,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2022-08-01", // TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-worms/141",
  },
  weimar: {
    cityId: "weimar",
    baseFare: 5.5,
    tiers: [
      { upToKm: 4, perKm: 3.9 },
      { upToKm: null, perKm: 3.2 },
    ],
    perKm: 3.9,
    perHourWaiting: 45,
    currency: "EUR",
    validFrom: "2026-02-01", // official Weimar Taxitarifordnung 2026, in force 1 Feb 2026
    sourceUrl: "https://stadt.weimar.de/de/datei/anzeigen/id/84305,48/32_2_taxitarifordnung2026.pdf",
  },
  dessau: {
    cityId: "dessau",
    baseFare: 4,
    tiers: [
      { upToKm: 2, perKm: 3.5 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 3.5,
    perHourWaiting: 30,
    currency: "EUR",
    validFrom: "2022-09-01", // TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-dessau-rosslau/116",
  },
  neumuenster: {
    cityId: "neumuenster",
    baseFare: 4.6,
    tiers: [
      { upToKm: 6, perKm: 2.3 },
      { upToKm: null, perKm: 1.9 },
    ],
    perKm: 2.3,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2025-05-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-neumünster/21",
  },
  brandenburg: {
    cityId: "brandenburg",
    baseFare: 5,
    tiers: [
      { upToKm: 9, perKm: 2.6 },
      { upToKm: 19, perKm: 2.3 },
      { upToKm: null, perKm: 2 },
    ],
    perKm: 2.6,
    perHourWaiting: 27,
    currency: "EUR",
    validFrom: "2022-09-01", // TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-brandenburg-an-der-havel/105",
  },
  neubrandenburg: {
    cityId: "neubrandenburg",
    baseFare: 4,
    tiers: [
      { upToKm: 2, perKm: 3.2 },
      { upToKm: 4, perKm: 2.5 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 3.2,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2022-11-01", // Landkreis Mecklenburgische Seenplatte. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-mecklenburgische-seenplatte/129",
  },
  stralsund: {
    cityId: "stralsund",
    baseFare: 4,
    tiers: [
      { upToKm: 2, perKm: 3.1 },
      { upToKm: 4, perKm: 2.5 },
      { upToKm: null, perKm: 2.4 },
    ],
    perKm: 3.1,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2022-07-01", // Landkreis Vorpommern-Rügen. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-vorpommern-rügen/130",
  },
  greifswald: {
    cityId: "greifswald",
    baseFare: 4,
    tiers: [
      { upToKm: 2, perKm: 3.3 },
      { upToKm: 4, perKm: 2.8 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 3.3,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2022-08-01", // Landkreis Vorpommern-Greifswald. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-vorpommern-greifswald/128",
  },
  plauen: {
    cityId: "plauen",
    baseFare: 5.5,
    tiers: [
      { upToKm: 2, perKm: 2.5 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 2.5,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2022-08-22", // Vogtlandkreis. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-vogtlandkreis/174",
  },
  // ---- Wave 5 (11 Dec 2026): taxi-rechner.de / official ordinances, day tariff. ----
  aalen: {
    cityId: "aalen",
    baseFare: 3.5,
    tiers: [{ upToKm: null, perKm: 3.0 }],
    perKm: 3.0,
    perHourWaiting: 39,
    currency: "EUR",
    validFrom: "2023-02-01", // Ostalbkreis
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-ostalbkreis/175",
  },
  schwaebischgmuend: {
    cityId: "schwaebischgmuend",
    baseFare: 3.5,
    tiers: [{ upToKm: null, perKm: 3.0 }],
    perKm: 3.0,
    perHourWaiting: 39,
    currency: "EUR",
    validFrom: "2023-02-01", // Ostalbkreis
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-ostalbkreis/175",
  },
  sindelfingen: {
    cityId: "sindelfingen",
    baseFare: 3.9,
    tiers: [{ upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 33,
    currency: "EUR",
    validFrom: "2023-01-02", // Landkreis Böblingen
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-böblingen/435",
  },
  boeblingen: {
    cityId: "boeblingen",
    baseFare: 3.9,
    tiers: [{ upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 33,
    currency: "EUR",
    validFrom: "2023-01-02", // Landkreis Böblingen
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-böblingen/435",
  },
  offenburg: {
    cityId: "offenburg",
    baseFare: 5.8,
    tiers: [
      { upToKm: 5, perKm: 3.6 },
      { upToKm: null, perKm: 2.9 },
    ],
    perKm: 3.6,
    perHourWaiting: 50,
    currency: "EUR",
    validFrom: "2025-05-01", // Ortenaukreis
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-ortenaukreis/157",
  },
  goeppingen: {
    cityId: "goeppingen",
    baseFare: 5.4,
    tiers: [
      { upToKm: 6, perKm: 3.3 },
      { upToKm: null, perKm: 2.8 },
    ],
    perKm: 3.3,
    perHourWaiting: 52,
    currency: "EUR",
    validFrom: "2026-07-01", // Landkreis Göppingen
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-göppingen/112",
  },
  waiblingen: {
    cityId: "waiblingen",
    baseFare: 4.5,
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 35,
    currency: "EUR",
    validFrom: "2022-12-01", // confirmed current (checked 11 Dec 2026): taxi-rechner.de checked 13 Jan 2026: Rems-Murr-Kreis still the Dec 2022 version
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-rems-murr-kreis/508",
  },
  badenbaden: {
    cityId: "badenbaden",
    baseFare: 5.4,
    tiers: [
      { upToKm: 3, perKm: 3.6 },
      { upToKm: null, perKm: 2.9 },
    ],
    perKm: 3.6,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2024-05-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-baden-baden/167",
  },
  ravensburg: {
    cityId: "ravensburg",
    baseFare: 3.8,
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-08-01", // Landkreis Ravensburg
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-ravensburg/404",
  },
  heidenheim: {
    cityId: "heidenheim",
    baseFare: 4.0,
    tiers: [{ upToKm: null, perKm: 2.9 }],
    perKm: 2.9,
    perHourWaiting: 44,
    currency: "EUR",
    validFrom: "2024-10-01", // Landkreis Heidenheim
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-heidenheim/599",
  },
  loerrach: {
    cityId: "loerrach",
    baseFare: 5.0,
    tiers: [
      { upToKm: 5, perKm: 3.2 },
      { upToKm: null, perKm: 2.8 },
    ],
    perKm: 3.2,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2022-08-01", // Landkreis Lörrach. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-lörrach/386",
  },
  schweinfurt: {
    cityId: "schweinfurt",
    baseFare: 4.3,
    tiers: [
      { upToKm: 3, perKm: 2.8 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 2.8,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2023-04-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-schweinfurt/169",
  },
  neuulm: {
    cityId: "neuulm",
    baseFare: 3.2,
    tiers: [
      { upToKm: 1, perKm: 3.6 },
      { upToKm: 2, perKm: 2.9 },
      { upToKm: 5, perKm: 2.3 },
      { upToKm: null, perKm: 2.1 },
    ],
    perKm: 3.6,
    perHourWaiting: 31.5,
    currency: "EUR",
    validFrom: "2024-12-01", // Landkreis Neu-Ulm
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-neu-ulm/467",
  },
  freising: {
    cityId: "freising",
    baseFare: 5.9,
    tiers: [
      { upToKm: 7, perKm: 2.7 },
      { upToKm: null, perKm: 2.5 },
    ],
    perKm: 2.7,
    perHourWaiting: 39,
    currency: "EUR",
    validFrom: "2026-06-11", // Landkreis Freising, official ordinance as amended June 2026 (5.90 = minimum fare)
    sourceUrl: "https://www.kreis-freising.de/fileadmin/user_upload/Aemter/Strassenverkehrsamt/Strassenverkehrsrecht/PBefG/2026-06-10_FSTTO_final.pdf",
  },
  badhomburg: {
    cityId: "badhomburg",
    baseFare: 3.2,
    tiers: [{ upToKm: null, perKm: 2.1 }],
    perKm: 2.1,
    perHourWaiting: 35,
    currency: "EUR",
    validFrom: "2022-08-01", // Hochtaunuskreis. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-hochtaunuskreis/673",
  },
  wetzlar: {
    cityId: "wetzlar",
    baseFare: 3.75,
    tiers: [{ upToKm: null, perKm: 2.0 }],
    perKm: 2.0,
    perHourWaiting: 30,
    currency: "EUR",
    validFrom: "2023-02-01", // City of Wetzlar ordinance
    sourceUrl: "https://www.wetzlar.de/medien/bindata/politik/ortsrecht/Taxenverordnung_Stand-01.02.2023.pdf",
  },
  hameln: {
    cityId: "hameln",
    baseFare: 4.5,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2024-01-01", // Landkreis Hameln-Pyrmont
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-landkreis-hameln-pyrmont/670",
  },
  lingen: {
    cityId: "lingen",
    baseFare: 6.0,
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2022-09-01", // City of Lingen ordinance (Mon–Sat 6–21 h)
    sourceUrl: "https://www.lingen.de/pdf_files/verkehr-strassen-gewaesser-bauwesen/verordnung-ueber-die-befoerderungsentgelte-fuer-taxen_2794_2.pdf",
  },
  nordhorn: {
    cityId: "nordhorn",
    baseFare: 6.0,
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2022-09-01", // Grafschaft Bentheim
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-grafschaft-bentheim/92",
  },
  goslar: {
    cityId: "goslar",
    baseFare: 4.5,
    tiers: [
      { upToKm: 3, perKm: 3.1 },
      { upToKm: null, perKm: 2.7 },
    ],
    perKm: 3.1,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2022-10-01", // Landkreis Goslar. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-goslar/485",
  },
  emden: {
    cityId: "emden",
    baseFare: 6.0,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 45,
    currency: "EUR",
    validFrom: "2022-07-01", // TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-emden/444",
  },
  wolfenbuettel: {
    cityId: "wolfenbuettel",
    baseFare: 3.9,
    tiers: [
      { upToKm: 3, perKm: 2.6 },
      { upToKm: null, perKm: 2.2 },
    ],
    perKm: 2.6,
    perHourWaiting: 28,
    currency: "EUR",
    validFrom: "2022-07-01", // confirmed current (checked 11 Dec 2026): no increase since 2022 (dpa, 28 Jul 2026); prices via taxirechner.de
    sourceUrl: "https://www.volksstimme.de/panorama/wo-taxifahren-in-niedersachsen-teurer-wird-4292444",
  },
  peine: {
    cityId: "peine",
    baseFare: 5.0,
    tiers: [
      { upToKm: 3, perKm: 3.2 },
      { upToKm: null, perKm: 2.8 },
    ],
    perKm: 3.2,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2026-07-01", // Amtsblatt Landkreis Peine 2026 Nr. 10 (Stand July 2026), via taxirechner.de
    sourceUrl: "https://www.taxirechner.de/ort/peine-31224.html",
  },
  garbsen: {
    cityId: "garbsen",
    baseFare: 4.5,
    tiers: [{ upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 35,
    currency: "EUR",
    validFrom: "2025-08-01", // confirmed current (checked 11 Dec 2026): Hannover ordinance from 1 Aug 2025, service area = whole Region Hannover
    sourceUrl: "https://e-government.hannover-stadt.de/lhhsimwebdd.nsf/E43DD8AC254CB6BBC1258C8A001B4466/$FILE/1045-2025_Anlage1.pdf",
  },
  langenhagen: {
    cityId: "langenhagen",
    baseFare: 4.5,
    tiers: [{ upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 35,
    currency: "EUR",
    validFrom: "2025-08-01", // confirmed current (checked 11 Dec 2026): Hannover ordinance from 1 Aug 2025, service area = whole Region Hannover
    sourceUrl: "https://e-government.hannover-stadt.de/lhhsimwebdd.nsf/E43DD8AC254CB6BBC1258C8A001B4466/$FILE/1045-2025_Anlage1.pdf",
  },
  neuwied: {
    cityId: "neuwied",
    baseFare: 4.3,
    tiers: [{ upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 39.6,
    currency: "EUR",
    validFrom: "2026-04-01", // Landkreis Neuwied
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-landkreis-neuwied/663",
  },
  neustadtweinstrasse: {
    cityId: "neustadtweinstrasse",
    baseFare: 4.0,
    tiers: [
      { upToKm: 2, perKm: 2.8 },
      { upToKm: null, perKm: 2.4 },
    ],
    perKm: 2.8,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2026-05-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-neustadt-an-der-weinstrasse/667",
  },
  speyer: {
    cityId: "speyer",
    baseFare: 4.0,
    tiers: [
      { upToKm: 3, perKm: 2.6 },
      { upToKm: null, perKm: 2.4 },
    ],
    perKm: 2.6,
    perHourWaiting: 28,
    currency: "EUR",
    validFrom: "2023-03-01", // TODO: city council discussed higher fares, check
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-speyer/620",
  },
  badkreuznach: {
    cityId: "badkreuznach",
    baseFare: 3.9,
    tiers: [{ upToKm: null, perKm: 2.1 }],
    perKm: 2.1,
    perHourWaiting: 30,
    currency: "EUR",
    validFrom: "2022-07-01", // TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-bad-kreuznach/434",
  },
  frankenthal: {
    cityId: "frankenthal",
    baseFare: 3.5,
    tiers: [{ upToKm: null, perKm: 2.5 }],
    perKm: 2.5,
    perHourWaiting: 35,
    currency: "EUR",
    validFrom: "2022-08-01", // TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-frankenthal/652",
  },
  landau: {
    cityId: "landau",
    baseFare: 3.0,
    tiers: [
      { upToKm: 3, perKm: 2.0 },
      { upToKm: null, perKm: 1.9 },
    ],
    perKm: 2.0,
    perHourWaiting: 30,
    currency: "EUR",
    validFrom: "2023-02-01", // TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-landau-in-der-pfalz/535",
  },
  goerlitz: {
    cityId: "goerlitz",
    baseFare: 4.5,
    tiers: [
      { upToKm: 2, perKm: 3.5 },
      { upToKm: null, perKm: 2.1 },
    ],
    perKm: 3.5,
    perHourWaiting: 35,
    currency: "EUR",
    validFrom: "2022-10-01", // Landkreis Görlitz tariff (kreis-goerlitz.de), via taxirechner.de. TODO: check for a newer tariff
    sourceUrl: "https://www.taxirechner.de/ort/goerlitz-02826.html",
  },
  wittenberg: {
    cityId: "wittenberg",
    baseFare: 5.0,
    tiers: [
      { upToKm: 3, perKm: 3.5 },
      { upToKm: null, perKm: 2.8 },
    ],
    perKm: 3.5,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2024-07-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-wittenberg/381",
  },
  gotha: {
    cityId: "gotha",
    baseFare: 4.5,
    tiers: [
      { upToKm: 3, perKm: 3.1 },
      { upToKm: null, perKm: 2.7 },
    ],
    perKm: 3.1,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-01-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-gotha/446",
  },
  eisenach: {
    cityId: "eisenach",
    baseFare: 5.6,
    tiers: [
      { upToKm: 2, perKm: 4.0 },
      { upToKm: null, perKm: 3.0 },
    ],
    perKm: 4.0,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2024-10-01", // Wartburgkreis
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-wartburgkreis/132",
  },
  frankfurtoder: {
    cityId: "frankfurtoder",
    baseFare: 4.0,
    tiers: [
      { upToKm: 2, perKm: 2.7 },
      { upToKm: null, perKm: 2.4 },
    ],
    perKm: 2.7,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2024-02-01",
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-frankfurt-oder/115",
  },
  oranienburg: {
    cityId: "oranienburg",
    baseFare: 4.0,
    tiers: [
      { upToKm: 7, perKm: 2.2 },
      { upToKm: null, perKm: 1.8 },
    ],
    perKm: 2.2,
    perHourWaiting: 30,
    currency: "EUR",
    validFrom: "2023-09-15", // Landkreis Oberhavel
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-landkreis-oberhavel/657",
  },
  wismar: {
    cityId: "wismar",
    baseFare: 4.3,
    tiers: [
      { upToKm: 2, perKm: 3.3 },
      { upToKm: 4, perKm: 2.8 },
      { upToKm: null, perKm: 2.3 },
    ],
    perKm: 3.3,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2026-06-01", // Landkreis Nordwestmecklenburg Taxenordnung 2026 (official)
    sourceUrl: "https://www.nordwestmecklenburg.de/de/datei/anzeigen/id/203864,1105/taxenordnung_2026.pdf",
  },
  elmshorn: {
    cityId: "elmshorn",
    baseFare: 4.4,
    tiers: [
      { upToKm: 3, perKm: 2.7 },
      { upToKm: null, perKm: 2.3 },
    ],
    perKm: 2.7,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2024-11-15", // Kreis Pinneberg
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-pinneberg/460",
  },
  neunkirchen: {
    cityId: "neunkirchen",
    baseFare: 4.8,
    tiers: [
      { upToKm: 3, perKm: 3.1 },
      { upToKm: 10, perKm: 2.8 },
      { upToKm: null, perKm: 2.6 },
    ],
    perKm: 3.1,
    perHourWaiting: 41,
    currency: "EUR",
    validFrom: "2026-01-01", // Saarland-wide tariff, same as saarbruecken
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-saarland/28",
  },
  homburg: {
    cityId: "homburg",
    baseFare: 4.8,
    tiers: [
      { upToKm: 3, perKm: 3.1 },
      { upToKm: 10, perKm: 2.8 },
      { upToKm: null, perKm: 2.6 },
    ],
    perKm: 3.1,
    perHourWaiting: 41,
    currency: "EUR",
    validFrom: "2026-01-01", // Saarland-wide tariff, same as saarbruecken
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-saarland/28",
  },
  ahlen: {
    cityId: "ahlen",
    baseFare: 4.3,
    tiers: [{ upToKm: null, perKm: 2.6 }],
    perKm: 2.6,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2024-10-01", // Kreis Warendorf
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  menden: {
    cityId: "menden",
    baseFare: 4.5,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 45,
    currency: "EUR",
    validFrom: "2022-08-01", // Märkischer Kreis, same as luedenscheid. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-märkischer-kreis/134",
  },
  gummersbach: {
    cityId: "gummersbach",
    baseFare: 12,
    tiers: [
      { upToKm: 2, perKm: 0 },
      { upToKm: null, perKm: 3.0 },
    ],
    perKm: 3.0,
    perHourWaiting: 44.2,
    currency: "EUR",
    validFrom: "2022-04-08", // Oberbergischer Kreis: 12 € includes the first 2 km
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  kleve: {
    cityId: "kleve",
    baseFare: 4.6,
    tiers: [{ upToKm: null, perKm: 2.5 }],
    perKm: 2.5,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2022-10-01", // Kreis Kleve. TODO: check for a newer tariff
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  willich: {
    cityId: "willich",
    baseFare: 4.7,
    tiers: [{ upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-02-01", // Kreis Viersen, same as viersen. 40 €/h first 5 min, then 50 €/h
    sourceUrl: "https://mittlerer-niederrhein.ihk.de/fileadmin/IHK_Mittlerer_Niederrhein/Dokumente/Verkehr_Mobilitaet_Logistik/taxitarife_nrw.pdf",
  },
  frechen: {
    cityId: "frechen",
    baseFare: 4.7,
    tiers: [{ upToKm: null, perKm: 2.9 }],
    perKm: 2.9,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2022-07-01", // Rhein-Erft-Kreis, same as kerpen. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-rhein-erft/154",
  },
  erftstadt: {
    cityId: "erftstadt",
    baseFare: 4.7,
    tiers: [{ upToKm: null, perKm: 2.9 }],
    perKm: 2.9,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2022-07-01", // Rhein-Erft-Kreis, same as kerpen. TODO: check for a newer tariff
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-rhein-erft/154",
  },
  badoeynhausen: {
    cityId: "badoeynhausen",
    baseFare: 4.4,
    tiers: [{ upToKm: null, perKm: 2.75 }],
    perKm: 2.75,
    perHourWaiting: 43.75,
    currency: "EUR",
    validFrom: "2023-01-01", // Kreis Minden-Lübbecke, same as minden
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-minden-lübbecke/139",
  },
  bergkamen: {
    cityId: "bergkamen",
    baseFare: 5,
    tiers: [{ upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2026-08-01", // Kreis Unna, same as unna
    sourceUrl: "https://www.taxi-rechner.de/taxitarif-unna/5",
  },
};

// Wave 7 (12 Dec 2026): own tariffs for the biggest new towns (day tariff from
// taxi-rechner.de, which lists the official district tariff and its towns).
Object.assign(TAXI_TARIFFS, {
  // Kreis Segeberg
  norderstedt: {
    cityId: "norderstedt",
    baseFare: 4.4,
    tiers: [{ upToKm: 3, perKm: 2.7 }, { upToKm: null, perKm: 2.4 }],
    perKm: 2.7,
    perHourWaiting: 45,
    currency: "EUR",
    validFrom: "2025-05-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-segeberg/149",
  },
  // Landkreis Rastatt
  rastatt: {
    cityId: "rastatt",
    baseFare: 5.4,
    tiers: [{ upToKm: 3, perKm: 3.6 }, { upToKm: null, perKm: 2.9 }],
    perKm: 3.6,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2024-07-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-rastatt/391",
  },
  // Landkreis Cuxhaven
  cuxhaven: {
    cityId: "cuxhaven",
    baseFare: 4.8,
    tiers: [{ upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2025-11-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-landkreis-cuxhaven/675",
  },
  // Landkreis Dachau
  dachau: {
    cityId: "dachau",
    baseFare: 5.5,
    tiers: [{ upToKm: null, perKm: 2.3 }],
    perKm: 2.3,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2023-04-20",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-dachau/649",
  },
  // Landkreis Stade (base incl. 0.8 km)
  stade: {
    cityId: "stade",
    baseFare: 6.7,
    tiers: [{ upToKm: 0.8, perKm: 0 }, { upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2025-02-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-stade/155",
  },
  // Kreis Coesfeld (IHK NRW Kreis tariff)
  duelmen: {
    cityId: "duelmen",
    baseFare: 4.3,
    tiers: [{ upToKm: null, perKm: 2.6 }],
    perKm: 2.6,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2024-10-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-coesfeld/162",
  },
  // Kreis Heinsberg
  heinsberg: {
    cityId: "heinsberg",
    baseFare: 4.8,
    tiers: [{ upToKm: null, perKm: 2.6 }],
    perKm: 2.6,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2023-02-15",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-heinsberg/382",
  },
  // Rhein-Neckar-Kreis
  weinheim: {
    cityId: "weinheim",
    baseFare: 3.8,
    tiers: [{ upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 37,
    currency: "EUR",
    validFrom: "2022-07-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-rhein-neckar-kreis/495",
  },
  // Zollernalbkreis
  albstadt: {
    cityId: "albstadt",
    baseFare: 4,
    tiers: [{ upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 28,
    currency: "EUR",
    validFrom: "2022-08-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-zollernalbkreis/699",
  },
  // Landkreis Havelland
  falkensee: {
    cityId: "falkensee",
    baseFare: 3.9,
    tiers: [{ upToKm: 10, perKm: 2.5 }, { upToKm: null, perKm: 2 }],
    perKm: 2.5,
    perHourWaiting: 33,
    currency: "EUR",
    validFrom: "2023-03-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-havelland-/494",
  },
  // Landkreis Gifhorn
  gifhorn: {
    cityId: "gifhorn",
    baseFare: 4.9,
    tiers: [{ upToKm: 4, perKm: 2.9 }, { upToKm: null, perKm: 2.5 }],
    perKm: 2.9,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2022-10-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-gifhorn/172",
  },
  // Landkreis Barnim
  eberswalde: {
    cityId: "eberswalde",
    baseFare: 4.5,
    tiers: [{ upToKm: 6, perKm: 2.6 }, { upToKm: null, perKm: 2.1 }],
    perKm: 2.6,
    perHourWaiting: 30,
    currency: "EUR",
    validFrom: "2022-11-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-barnim/403",
  },
  // Landkreis Straubing-Bogen
  bogen: {
    cityId: "bogen",
    baseFare: 4.9,
    tiers: [{ upToKm: 0.1, perKm: 0 }, { upToKm: null, perKm: 2.5 }],
    perKm: 2.5,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2025-08-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-landkreis-straubing-bogen/659",
  },
  // Coburg + Landkreis Coburg
  coburg: {
    cityId: "coburg",
    baseFare: 4,
    tiers: [{ upToKm: 5, perKm: 3.3 }, { upToKm: 10, perKm: 2.8 }, { upToKm: null, perKm: 2.4 }],
    perKm: 3.3,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2026-05-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-coburg/536",
  },
  // Landkreis Fürstenfeldbruck
  germering: {
    cityId: "germering",
    baseFare: 4.7,
    tiers: [{ upToKm: 19, perKm: 2.4 }, { upToKm: null, perKm: 2.2 }],
    perKm: 2.4,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2024-08-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-f%C3%BCrstenfeldbruck/606",
  },
  // Schwäbisch Hall area
  schwaebischhall: {
    cityId: "schwaebischhall",
    baseFare: 4.2,
    tiers: [{ upToKm: null, perKm: 2.6 }],
    perKm: 2.6,
    perHourWaiting: 35,
    currency: "EUR",
    validFrom: "2023-03-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-schw%C3%A4bisch-hall/600",
  },
  // Memmingen
  memmingen: {
    cityId: "memmingen",
    baseFare: 6.2,
    tiers: [{ upToKm: null, perKm: 2.6 }],
    perKm: 2.6,
    perHourWaiting: 42,
    currency: "EUR",
    validFrom: "2023-11-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-memmingen/618",
  },
  // Kaufbeuren
  kaufbeuren: {
    cityId: "kaufbeuren",
    baseFare: 4.9,
    tiers: [{ upToKm: null, perKm: 2.5 }],
    perKm: 2.5,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2024-09-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-kaufbeuren/4",
  },
  // Hof
  hof: {
    cityId: "hof",
    baseFare: 4.6,
    tiers: [{ upToKm: 0.1, perKm: 0 }, { upToKm: 3.07, perKm: 3 }, { upToKm: 10.07, perKm: 2.5 }, { upToKm: null, perKm: 1.8 }],
    perKm: 3,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2022-09-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-hof/660",
  },
  // Weiden
  weideninderoberpfalz: {
    cityId: "weideninderoberpfalz",
    baseFare: 3.8,
    tiers: [{ upToKm: 0.1, perKm: 0 }, { upToKm: null, perKm: 2.4 }],
    perKm: 2.4,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2023-09-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-weiden-in-der-oberpfalz/666",
  },
  // Ansbach
  ansbach: {
    cityId: "ansbach",
    baseFare: 4.2,
    tiers: [{ upToKm: null, perKm: 3.1 }],
    perKm: 3.1,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2026-06-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-ansbach/655",
  },
  // Landkreis Harz
  halberstadt: {
    cityId: "halberstadt",
    baseFare: 4.2,
    tiers: [{ upToKm: 5, perKm: 3.6 }, { upToKm: 25, perKm: 2.6 }, { upToKm: null, perKm: 2.2 }],
    perKm: 3.6,
    perHourWaiting: 45,
    currency: "EUR",
    validFrom: "2022-12-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-landkreis-harz/566",
  },
  // Landkreis Mittelsachsen
  freiberg: {
    cityId: "freiberg",
    baseFare: 4,
    tiers: [{ upToKm: 3, perKm: 3 }, { upToKm: null, perKm: 2.5 }],
    perKm: 3,
    perHourWaiting: 38,
    currency: "EUR",
    validFrom: "2023-02-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-mittelsachsen/121",
  },
  // Landkreis Emsland (base incl. 1 km)
  papenburg: {
    cityId: "papenburg",
    baseFare: 6,
    tiers: [{ upToKm: 1, perKm: 0 }, { upToKm: null, perKm: 2.7 }],
    perKm: 2.7,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2022-09-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-emsland/101",
  },
  // Saalekreis
  merseburg: {
    cityId: "merseburg",
    baseFare: 3.9,
    tiers: [{ upToKm: 3, perKm: 3.2 }, { upToKm: 10, perKm: 2.2 }, { upToKm: null, perKm: 2.1 }],
    perKm: 3.2,
    perHourWaiting: 35,
    currency: "EUR",
    validFrom: "2022-07-06",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-saalekreis/156",
  },
  // Neumarkt in der Oberpfalz
  neumarktinderoberpfalz: {
    cityId: "neumarktinderoberpfalz",
    baseFare: 4.5,
    tiers: [{ upToKm: 0.1, perKm: 0 }, { upToKm: 2, perKm: 3.3 }, { upToKm: null, perKm: 2.4 }],
    perKm: 3.3,
    perHourWaiting: 36,
    currency: "EUR",
    validFrom: "2022-07-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-landkreis-neumarkt-in-der-oberpfalz/668",
  },
  // Landkreis Amberg-Sulzbach
  sulzbachrosenberg: {
    cityId: "sulzbachrosenberg",
    baseFare: 4.2,
    tiers: [{ upToKm: null, perKm: 2.8 }],
    perKm: 2.8,
    perHourWaiting: 40,
    currency: "EUR",
    validFrom: "2026-03-01",
    sourceUrl: "https://www.taxi-rechner.de/taxikosten-landkreis-amberg-sulzbach/1075",
  },
} satisfies Record<string, TaxiTariff>);

// ---------------------------------------------------------------------------
// Wave 7 (12 Dec 2026): small towns that use the SAME official tariff as a
// city above. Taxi tariffs are set per district (Kreis): the source page of the
// city's tariff lists these towns in its tariff area (taxi-rechner.de "Tarifgebiet"),
// or the tariff is a whole-district ordinance (Landkreis PDF / IHK NRW list, Kreis rows).
// Key = city whose tariff is copied.
const SHARED_TARIFF_TOWNS: Record<string, string[]> = {
  halberstadt: ["wernigerode", "quedlinburg", "blankenburg", "thale", "osterwieck", "oberharzambrocken", "ilsenburg", "ballenstedt", "harzgerode", "falkensteinharz", "wegeleben", "schwanebeck"],
  freiberg: ["doebeln", "mittweida", "frankenberg-mittelsachsen", "floeha", "burgstaedt", "branderbisdorf"],
  papenburg: ["meppen", "haren", "haseluenne", "werlte", "freren"],
  merseburg: ["landsberg", "leuna", "badduerrenberg", "querfurt", "braunsbedra", "wettinloebejuen", "badlauchstaedt", "muecheln"],
  darmstadt: ["griesheim", "weiterstadt", "pfungstadt", "grossumstadt", "babenhausen", "reinheim", "dieburg", "oberramstadt", "grossgerau", "riedstadt", "raunheim", "ruesselsheimammain", "rodgau", "dreieich", "langen", "neuisenburg", "dietzenbach", "muehlheimammain", "roedermark", "obertshausen", "seligenstadt", "heusenstamm", "viernheim", "lampertheim", "heppenheim", "buerstadt", "zwingenberg"],
  karlsruhe: ["bruchsal", "ettlingen", "bretten", "stutensee", "waghaeusel", "rheinstetten", "kraichtal", "philippsburg", "oestringen"],
  osnabrueck: ["melle", "georgsmarienhuette", "bramsche"],
  norderstedt: ["kaltenkirchen", "badsegeberg", "badbramstedt", "wahlstedt"],
  rastatt: ["gaggenau", "buehl", "gernsbach", "kuppenheim"],
  cuxhaven: ["geestland", "hemmoor", "otterndorf"],
  stade: ["buxtehude"],
  duelmen: ["coesfeld", "luedinghausen", "olfen", "billerbeck"],
  heinsberg: ["erkelenz", "hueckelhoven", "wegberg", "geilenkirchen", "uebachpalenberg", "wassenberg"],
  weinheim: ["sinsheim", "leimen", "wiesloch", "schwetzingen", "hockenheim", "eppelheim", "schriesheim", "eberbach", "neckargemuend", "ladenburg", "hemsbach"],
  albstadt: ["balingen", "hechingen", "burladingen", "haigerloch", "messstetten"],
  falkensee: ["rathenow", "nauen", "premnitz", "ketzin"],
  gifhorn: ["wittingen"],
  eberswalde: ["bernaubeiberlin", "werneuchen"],
  coburg: ["neustadtbcoburg", "roedental", "badrodach", "sesslach"],
  germering: ["fuerstenfeldbruck", "olching", "puchheim"],
  schwaebischhall: ["crailsheim", "gaildorf"],
  ratingen: ["erkrath", "monheimamrhein", "mettmann", "haan", "heiligenhaus", "wuelfrath"],
  goettingen: ["hannmuenden", "osterodeamharz", "duderstadt", "herzbergamharz", "badlauterberg"],
  esslingen: ["filderstadt", "nuertingen", "kirchheimunterteck", "leinfeldenechterdingen", "ostfildern", "wendlingen", "plochingen", "wernau", "weilheimanderteck", "aichtal", "neuffen", "owen"],
  neubrandenburg: ["waren", "neustrelitz", "demmin", "dargun"],
  plauen: ["reichenbachimvogtland", "auerbach", "oelsnitz-vogtlandkreis", "klingenthal", "falkenstein", "treuen", "markneukirchen", "lengenfeld", "rodewisch", "pausamuehltroff", "adorf", "elsterberg", "netzschkau", "badelster", "schoeneck"],
  offenburg: ["lahr", "kehl", "achern", "oberkirch", "ettenheim", "rheinau", "gengenbach", "zellamharmersbach", "renchen", "haslachimkinzigtal", "wolfach", "hausach", "mahlberg", "oppenau", "hornberg"],
  greifswald: ["anklam", "ueckermuende"],
  stralsund: ["grimmen", "sassnitz"],
  iserlohn: ["hemer", "plettenberg", "meinerzhagen", "werdohl", "altena", "halver", "kierspe", "neuenrade", "balve"],
  arnsberg: ["meschede", "sundern", "brilon", "schmallenberg", "olsberg", "marsberg", "winterberg", "medebach", "hallenberg"],
  villingenschwenningen: ["donaueschingen", "badduerrheim", "blumberg", "furtwangenimschwarzwald", "huefingen", "braeunlingen", "tribergimschwarzwald", "voehrenbach"],
  eisenach: ["badsalzungen"],
  oranienburg: ["hennigsdorf", "hohenneuendorf", "zehdenick", "velten"],
  witten: ["gevelsberg", "ennepetal", "schwelm", "wetter", "sprockhoevel", "herdecke", "breckerfeld"],
  aalen: ["ellwangen", "bopfingen", "lorch-ostalbkreis", "heubach", "neresheim", "oberkochen", "lauchheim"],
  sindelfingen: ["leonberg", "herrenberg", "weilderstadt", "renningen", "holzgerlingen", "rutesheim"],
  waiblingen: ["fellbach", "schorndorf", "backnang", "winnenden", "weinstadt", "murrhardt", "welzheim"],
  ravensburg: ["wangenimallgaeu", "weingarten", "leutkirchimallgaeu", "badwaldsee", "badwurzach", "isnyimallgaeu", "aulendorf"],
  loerrach: ["rheinfelden", "weilamrhein", "schopfheim"],
  badhomburg: ["oberurseltaunus", "friedrichsdorf", "kronbergimtaunus", "koenigsteinimtaunus", "usingen", "neuanspach", "steinbach"],
  elmshorn: ["pinneberg", "wedel", "quickborn", "schenefeld", "uetersen", "tornesch", "barmstedt"],
  paderborn: ["delbrueck", "salzkotten", "bueren", "badlippspringe", "badwuennenberg", "lichtenau-paderborn"],
  reutlingen: ["metzingen", "pfullingen", "muensingen", "badurach"],
  moers: ["kamplintfort", "voerde", "rheinberg", "neukirchenvluyn", "hamminkeln", "xanten"],
  siegen: ["kreuztal", "netphen", "badberleburg", "freudenberg-siegenwittgenstein", "hilchenbach", "badlaasphe"],
  minden: ["portawestfalica", "luebbecke", "petershagen", "espelkamp", "rahden", "preussischoldendorf"],
  lippstadt: ["soest", "werl", "warstein", "geseke", "erwitte"],
  saarbruecken: ["voelklingen", "sanktingbert", "saarlouis", "merzig", "sanktwendel", "blieskastel", "dillingen", "lebach", "puettlingen", "sulzbach", "wadern"],
  luenen: ["schwerte", "kamen", "werne", "selm", "froendenberg"],
  herford: ["buende", "loehne", "enger", "vlotho", "spenge"],
  kerpen: ["pulheim", "bruehl", "wesseling", "bedburg", "elsdorf"],
  goslar: ["badharzburg", "seesen", "clausthalzellerfeld", "langelsheim", "braunlage"],
  recklinghausen: ["halternamsee", "datteln", "oererkenschwick", "waltrop"],
  dueren: ["juelich", "linnich", "nideggen", "heimbach"],
  euskirchen: ["mechernich", "zuelpich", "badmuenstereifel", "schleiden"],
  friedrichshafen: ["ueberlingen", "tettnang", "markdorf", "meersburg"],
  neuulm: ["senden", "illertissen", "voehringen", "weissenhorn"],
  neuwied: ["linzamrhein", "badhoenningen", "dierdorf", "unkel"],
  heidenheim: ["giengen", "herbrechtingen"],
  nordhorn: ["badbentheim", "schuettorf", "neuenhaus"],
  tuebingen: ["rottenburgamneckar", "moessingen"],
  aachen: ["alsdorf", "herzogenrath", "wuerselen", "baesweiler", "monschau"],
  ludwigsburg: ["bietigheimbissingen", "kornwestheim", "vaihingenanderenz", "remseck", "ditzingen", "gerlingen", "korntalmuenchingen", "sachsenheim", "freibergamneckar", "marbachamneckar", "markgroeningen", "asperg", "besigheim", "steinheimandermurr", "grossbottwar", "boennigheim", "oberriexingen"],
  zwickau: ["limbachoberfrohna", "glauchau", "werdau", "crimmitschau", "hohensteinernstthal", "meerane", "lichtenstein", "wilkauhasslau", "kirchberg-zwickau", "oberlungwitz", "hartenstein", "waldenburg-zwickau", "wildenfels"],
  guetersloh: ["rhedawiedenbrueck", "rietberg", "schlossholtestukenbrock", "verl", "harsewinkel", "versmold", "halle-nw", "wertherwestf", "borgholzhausen"],
  detmold: ["lemgo", "lage", "hornbadmeinberg", "oerlinghausen", "blomberg", "luegde", "barntrup", "schiederschwalenberg"],
  wismar: ["grevesmuehlen", "gadebusch", "schoenberg", "dassow", "neukloster", "rehna", "warin", "kluetz"],
  troisdorf: ["bornheim", "hennef", "siegburg", "koenigswinter", "niederkassel", "lohmar", "rheinbach", "badhonnef", "meckenheim"],
  bergischgladbach: ["wermelskirchen", "roesrath", "leichlingen", "overath", "burscheid"],
  garbsen: ["neustadtamruebenberge", "lehrte", "laatzen", "wunstorf", "barsinghausen", "seelze", "burgdorf", "ronnenberg", "sehnde", "burgwedel", "hemmingen", "gehrden", "pattensen"],
  freising: ["moosburganderisar"],
  rheine: ["ibbenbueren", "greven", "emsdetten", "steinfurt", "lengerich", "hoerstel", "ochtrup", "tecklenburg", "horstmar"],
  bocholt: ["gronau-borken", "borken-nordrheinwestfalen", "ahaus", "vreden", "stadtlohn", "rhede", "gescher", "velen", "isselburg"],
  ahlen: ["warendorf", "beckum", "oelde", "telgte", "ennigerloh", "drensteinfurt", "sassenberg", "sendenhorst"],
  kleve: ["goch", "geldern", "emmerich", "kevelaer", "rees", "straelen", "kalkar"],
  gummersbach: ["wiehl", "radevormwald", "wipperfuerth", "waldbroel", "bergneustadt", "hueckeswagen"],
  viersen: ["nettetal", "kempen", "toenisvorst"],
  neuss: ["kaarst", "korschenbroich"],
};
for (const [from, ids] of Object.entries(SHARED_TARIFF_TOWNS)) {
  for (const id of ids) TAXI_TARIFFS[id] ??= { ...TAXI_TARIFFS[from], cityId: id };
}

/** Old name, kept so existing imports keep working. */
export const frankfurtTaxiTariff = TAXI_TARIFFS.frankfurt;

export type TariffChoice = {
  tariff: TaxiTariff;
  /** Set when the city has no own tariff and a nearby city's tariff is used. */
  nearby?: { cityId: string; km: number };
};

const nearbyCache = new Map<string, TariffChoice>();

/**
 * Tariff for a city. A city without its own tariff (most small towns) uses the
 * nearest city that has one, preferably in the same state, and says so in
 * `nearby` so the page can label it as an estimate. Unknown id or none: Frankfurt.
 */
export function taxiTariffFor(cityId?: string): TariffChoice {
  if (!cityId) return { tariff: TAXI_TARIFFS.frankfurt };
  const own = TAXI_TARIFFS[cityId];
  if (own) return { tariff: own };
  const hit = nearbyCache.get(cityId);
  if (hit) return hit;
  const city = ALL_CITIES.find((c) => c.id === cityId);
  if (!city) return { tariff: TAXI_TARIFFS.frankfurt };
  const state = CITY_STATE[cityId];
  let best: { id: string; km: number; score: number } | null = null;
  for (const c of ALL_CITIES) {
    if (!TAXI_TARIFFS[c.id]) continue;
    const km = distanceKm(city.center.lat, city.center.lng, c.center.lat, c.center.lng);
    // A city in another state only wins if it is much closer (tariffs follow state rules).
    const score = CITY_STATE[c.id] === state ? km : km * 1.5 + 10;
    if (!best || score < best.score) best = { id: c.id, km, score };
  }
  const choice: TariffChoice = best
    ? { tariff: TAXI_TARIFFS[best.id], nearby: { cityId: best.id, km: Math.round(best.km) } }
    : { tariff: TAXI_TARIFFS.frankfurt };
  nearbyCache.set(cityId, choice);
  return choice;
}

/** Tariff for a city (own tariff, else the nearest city's; see taxiTariffFor). */
export function getTaxiTariff(cityId?: string): TaxiTariff {
  return taxiTariffFor(cityId).tariff;
}

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = Math.PI / 180;
  const x = (lng2 - lng1) * rad * Math.cos(((lat1 + lat2) / 2) * rad);
  const y = (lat2 - lat1) * rad;
  return 6371 * Math.hypot(x, y);
}

/** Distance price with tiers, e.g. Berlin: km 0–3 at 2.80, km 3–7 at 2.60, rest at 2.10. */
function distancePrice(km: number, tiers: TariffTier[]): number {
  let price = 0;
  let done = 0;
  for (const tier of tiers) {
    const limit = tier.upToKm ?? Infinity;
    const kmInTier = Math.min(km, limit) - done;
    if (kmInTier <= 0) break;
    price += kmInTier * tier.perKm;
    done += kmInTier;
  }
  return price;
}

export type TaxiEstimate = {
  distanceKm: number;
  durationMin: number;
  /** Fare without waiting time. */
  baseEstimate: number;
  /** Fare including estimated traffic waiting time. */
  withWaiting: number;
  tariff: TaxiTariff;
};

export function estimateFare(
  distanceKm: number,
  durationMin: number,
  cityId?: string,
  extraWaitingMin = 0
): TaxiEstimate {
  const t = getTaxiTariff(cityId);
  const base = t.baseFare + distancePrice(distanceKm, t.tiers);
  // Rough traffic allowance: time beyond free-flow driving counts as waiting.
  const freeFlowMin = (distanceKm / 30) * 60; // ~30 km/h average in the city
  const trafficWaitMin = Math.max(0, durationMin - freeFlowMin) + extraWaitingMin;
  const waiting = (trafficWaitMin / 60) * t.perHourWaiting;

  return {
    distanceKm: round2(distanceKm),
    durationMin: Math.round(durationMin),
    baseEstimate: round2(base),
    withWaiting: round2(base + waiting),
    tariff: t,
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}