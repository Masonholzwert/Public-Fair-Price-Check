import { CITY_STATE } from "../cities";

// Public transport prices per city.
// Same idea as taxi-tariff.ts: the code exists once, each city is only data.

export type TicketId = "single" | "shortTrip" | "day" | "groupDay";

export type AirportRoute = {
  name: string;          // airport name
  lines: string;         // train lines
  minutes: number;       // approx. travel time from the main station
  price: number;         // ticket price in euros
  ticket: "single" | "airportDay"; // which ticket the price is for
  cityTicketValid: boolean; // is the normal city ticket enough?
  taxiKm: number;        // approx. taxi distance from the center
  taxiMin: number;       // approx. taxi time from the center
};

export type TransitInfo = {
  network: string;      // name of the transport association
  networkUrl: string;   // official website (for "check prices")
  validFrom: string;    // since when these prices apply
  groupSize: number;    // how many people the group ticket covers
  tickets: Partial<Record<TicketId, number>>; // missing ticket = not shown
  airport?: AirportRoute;
};

// Valid everywhere in Germany in local transport (not on ICE/IC/EC)
export const DEUTSCHLANDTICKET_PRICE = 63;

// Rhineland tariff (VRS + AVV together) since 1 Jun 2026, vrs.de single-ticket and
// 24-hour-ticket pages. 1a = inside one town, 1b = inside Aachen, Bonn or Cologne.
const RHEINLAND_1A = { single: 3.5, shortTrip: 2.9, day: 8.4, groupDay: 16.8 };
const RHEINLAND_1B = { single: 4.0, shortTrip: 2.9, day: 9.6, groupDay: 19.2 };

// VRR prices are the same in Düsseldorf and the Ruhr cities
const VRR_TICKETS = {
  single: 3.8,
  day: 7.6,
  groupDay: 28.0, // 24-StundenTicket 5 Personen (BOGESTRA price flyer, June 2026)
};

export const TRANSIT: Record<string, TransitInfo> = {
  frankfurt: {
    network: "RMV",
    networkUrl: "https://www.rmv.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.8, shortTrip: 2.35, day: 7.75, groupDay: 14.8 },
    airport: {
      name: "Frankfurt Airport (FRA)",
      lines: "S8 / S9",
      minutes: 12,
      price: 6.9,
      ticket: "single",
      cityTicketValid: false,
      taxiKm: 13,
      taxiMin: 20,
    },
  },
  berlin: {
    network: "VBB",
    networkUrl: "https://www.bvg.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 4.0, shortTrip: 2.8, day: 11.2, groupDay: 35.3 },
    airport: {
      name: "BER Airport",
      lines: "FEX / S9",
      minutes: 30,
      price: 5.0,
      ticket: "single",
      cityTicketValid: false,
      taxiKm: 27,
      taxiMin: 35,
    },
  },
  munich: {
    network: "MVV",
    networkUrl: "https://www.mvv-muenchen.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 4.2, shortTrip: 2.1, day: 10.1, groupDay: 19.7 },
    airport: {
      name: "Munich Airport (MUC)",
      lines: "S1 / S8",
      minutes: 40,
      price: 17.5,
      ticket: "airportDay",
      cityTicketValid: false,
      taxiKm: 38,
      taxiMin: 40,
    },
  },
  hamburg: {
    network: "HVV",
    networkUrl: "https://www.hvv.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 4.1, shortTrip: 2.1, day: 8.2, groupDay: 16.4 },
    airport: {
      name: "Hamburg Airport (HAM)",
      lines: "S1",
      minutes: 25,
      price: 4.1, // TODO: verify that the airport is in zone AB
      ticket: "single",
      cityTicketValid: true,
      taxiKm: 11,
      taxiMin: 25,
    },
  },
  cologne: {
    network: "VRS",
    networkUrl: "https://www.kvb.koeln",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1B, // Rhineland tariff level 1b since 1 Jun 2026
    airport: {
      name: "Cologne Bonn Airport (CGN)",
      lines: "S19 / RE6",
      minutes: 15,
      price: 4.0, // TODO: verify price level 1b to the airport
      ticket: "single",
      cityTicketValid: true,
      taxiKm: 17,
      taxiMin: 20,
    },
  },
    wuppertal: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  bielefeld: {
    network: "moBiel",
    networkUrl: "https://www.mobiel.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.6, day: 6.7 },
  },
  bonn: {
    network: "VRS",
    networkUrl: "https://www.swb-busundbahn.de",
    validFrom: "2026-06-01", // Rhineland tariff level 1b
    groupSize: 5,
    tickets: RHEINLAND_1B,
  },
  muenster: {
    network: "Stadtwerke Münster",
    networkUrl: "https://www.stadtwerke-muenster.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.6, day: 6.8 },
  },
  mannheim: {
    network: "VRN",
    networkUrl: "https://www.vrn.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.5, day: 9.3 },
  },
  karlsruhe: {
    network: "KVV",
    networkUrl: "https://www.kvv.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.7, day: 7.4 },
  },
  augsburg: {
    network: "AVV",
    networkUrl: "https://www.avv-augsburg.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 4.2, shortTrip: 2.1, day: 10.2 },
  },
  freiburg: {
    network: "RVF",
    networkUrl: "https://www.vag-freiburg.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.0, day: 7.2 },
  },
  luebeck: {
    network: "Stadtverkehr Lübeck",
    networkUrl: "https://www.swhl.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.6, day: 9.5 },
  },
  rostock: {
    network: "VVW",
    networkUrl: "https://www.rsag-online.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.2, shortTrip: 2.4, day: 8.0 },
  },
  potsdam: {
    network: "VBB",
    networkUrl: "https://www.vbb.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.0, shortTrip: 2.1, day: 6.3 },
  },
  erfurt: {
    network: "EVAG",
    networkUrl: "https://www.evag-erfurt.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.0, day: 7.6 },
  },
  aachen: {
    network: "AVV",
    networkUrl: "https://www.avv.de",
    validFrom: "2026-06-01", // Rhineland tariff level 1b
    groupSize: 5,
    tickets: RHEINLAND_1B,
  },
  kiel: {
    network: "KVG",
    networkUrl: "https://www.kvg-kiel.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.0, day: 7.6 },
  }
  ,stuttgart: {
    network: "VVS",
    networkUrl: "https://www.vvs.de",
    validFrom: "2026-09-01",
    groupSize: 5,
    tickets: { single: 3.7, shortTrip: 2.2, day: 7.4, groupDay: 14.8 },
    // TODO: airport – zone from Stuttgart city to the airport not confirmed
  },
  duesseldorf: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: VRR_TICKETS,
    airport: {
      name: "Düsseldorf Airport (DUS)",
      lines: "S11",
      minutes: 12,
      price: 3.8, // TODO: verify that the airport is in price level A
      ticket: "single",
      cityTicketValid: true,
      taxiKm: 9,
      taxiMin: 15,
    },
  },
  dortmund: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  essen: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  duisburg: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  bochum: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  wiesbaden: {
    network: "RMV",
    networkUrl: "https://www.rmv.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.9, day: 7.8 }, // shared tariff area with Mainz
  },
  mainz: {
    network: "Mainzer Mobilität",
    networkUrl: "https://www.mainzer-mobilitaet.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.9, day: 7.8 }, // shared tariff area with Wiesbaden
  },
  leipzig: {
    network: "MDV",
    networkUrl: "https://www.mdv.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.8, shortTrip: 2.5, day: 9.7 },
  },
  dresden: {
    network: "VVO",
    networkUrl: "https://www.vvo-online.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.6, day: 9.5 },
    airport: {
      name: "Dresden Airport (DRS)",
      lines: "S2",
      minutes: 25, // TODO: verify
      price: 3.6, // TODO: verify that the airport is in the Dresden tariff zone
      ticket: "single",
      cityTicketValid: true,
      taxiKm: 9,
      taxiMin: 20,
    },
  },
  bremen: {
    network: "VBN",
    networkUrl: "https://www.vbn.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.4, shortTrip: 1.8, day: 9.5 },
    airport: {
      name: "Bremen Airport (BRE)",
      lines: "Tram 6",
      minutes: 16, // TODO: verify
      price: 3.4, // TODO: verify
      ticket: "single",
      cityTicketValid: true,
      taxiKm: 4,
      taxiMin: 12,
    },
  },
  hanover: {
    network: "GVH",
    networkUrl: "https://www.gvh.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.7, shortTrip: 1.8, day: 7.4 },
  },
  nuremberg: {
    network: "VGN",
    networkUrl: "https://www.vgn.de",
    validFrom: "2026-01-01", // TODO: verify date
    groupSize: 5,
    tickets: { single: 3.9, shortTrip: 2.1, day: 10.6 },
    airport: {
      name: "Nuremberg Airport (NUE)",
      lines: "U2",
      minutes: 13, // TODO: verify
      price: 3.9, // TODO: verify
      ticket: "single",
      cityTicketValid: true,
      taxiKm: 7,
      taxiMin: 15,
    },
  },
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
  // ---- Wave 2 (Dec 2026) ----
  // Wave-2 cities without prices here were filled further down (10 Dec 2026).
  muelheim: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  solingen: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  herne: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  neuss: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  bottrop: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  recklinghausen: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  // Rhineland tariff level 1a (inside one town). Updated 11 Dec 2026: VRS prices
  // went up on 1 Jun 2026 (was 3.20 / 2.80).
  leverkusen: {
    network: "VRS",
    networkUrl: "https://www.vrs.de",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1A,
  },
  bergischgladbach: {
    network: "VRS",
    networkUrl: "https://www.vrs.de",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1A,
  },
  // VRN city tariff (Stadttarif HD / Stadttarif MA/LU). Heidelberg stopped
  // selling its short-trip ticket on 1 July 2026.
  heidelberg: {
    network: "VRN",
    networkUrl: "https://www.vrn.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.5, day: 9.3, groupDay: 19.4 },
  },
  ludwigshafen: {
    network: "VRN",
    networkUrl: "https://www.vrn.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.5, day: 9.3, groupDay: 19.4 },
  },
  // VBN price level I (1 zone). Group day tickets: TODO (table unclear).
  oldenburg: {
    network: "VBN",
    networkUrl: "https://www.vbn.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.0, shortTrip: 1.8, day: 8.0 },
  },
  bremerhaven: {
    network: "VBN",
    networkUrl: "https://www.vbn.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.0, day: 8.6 }, // no short-trip ticket in Bremerhaven
  },
  kassel: {
    network: "NVV",
    networkUrl: "https://www.kvg.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.4 }, // TODO: day ticket / MultiTicket price
  },
  wolfsburg: {
    network: "VRB",
    networkUrl: "https://www.vrb-online.de",
    validFrom: "2026-01-01",
    groupSize: 2,
    tickets: { single: 3.6, day: 7.2 }, // city rate BS/GS/WOB (day: vrb-online.de, from 1 Jan 2026)
  },
  // VGN: Fürth shares price level A with Nuremberg, Erlangen is price level C
  fuerth: {
    network: "VGN",
    networkUrl: "https://www.vgn.de",
    validFrom: "2026-01-01",
    groupSize: 6,
    tickets: { single: 3.9, shortTrip: 2.1 }, // TODO: day ticket price
  },
  erlangen: {
    network: "VGN",
    networkUrl: "https://www.vgn.de",
    validFrom: "2026-01-01",
    groupSize: 6,
    tickets: { single: 3.1, shortTrip: 2.1 }, // TODO: day ticket price
  },
  // ---- Wave 3 (Dec 2026) ----
  // No entry yet (prices not verified): Salzgitter, Siegen, Hildesheim, Gütersloh,
  // Schwerin, Hanau, Gera, Iserlohn, Esslingen, Ludwigsburg, Düren, Tübingen, Flensburg.
  remscheid: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  moers: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  witten: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  ratingen: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  // VRN price level 1 also applies inside Kaiserslautern (Wabe 800)
  kaiserslautern: {
    network: "VRN",
    networkUrl: "https://www.vrn.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.9, day: 6.6, groupDay: 14.6 },
  },
  zwickau: {
    network: "VMS",
    networkUrl: "https://www.vms.de",
    validFrom: "2026-04-01",
    groupSize: 5,
    tickets: { single: 3.3, day: 6.6, groupDay: 25.0 }, // TODO: confirm Zwickau = 1 fare zone
  },
  cottbus: {
    network: "VBB",
    networkUrl: "https://www.vbb.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.7 }, // Cottbus AB. TODO: day ticket price
  },
  // ---- Filled 10 Dec 2026 (city data audit). Sources in comments. ----
  // RMV Preisliste 2026 (rmv.de, valid 1 Jan 2026): Stadtpreisstufe 1 Darmstadt
  darmstadt: {
    network: "RMV",
    networkUrl: "https://www.heagmobilo.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.1, day: 6.0, groupDay: 10.2 },
  },
  // RMV Preisliste 2026: Stadtpreisstufe 2 Offenbach
  offenbach: {
    network: "RMV",
    networkUrl: "https://www.rmv.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.55, day: 6.9, groupDay: 11.75 },
  },
  // RMV Preisliste 2026: Stadtpreisstufe 1 Hanau (short trip only in Hanau)
  hanau: {
    network: "RMV",
    networkUrl: "https://www.rmv.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.0, shortTrip: 1.7, day: 5.9, groupDay: 10.4 },
  },
  // testberichte.de Nahverkehr-Ranking 2026 (survey Aug–Oct 2026). TODO: check saarVV price sheet
  saarbruecken: {
    network: "saarVV",
    networkUrl: "https://www.saarvv.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.3, shortTrip: 2.3, day: 6.4 },
  },
  // testberichte.de Nahverkehr-Ranking 2026. TODO: check nahverkehr-schwerin.de price sheet
  schwerin: {
    network: "Nahverkehr Schwerin",
    networkUrl: "https://www.nahverkehr-schwerin.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.7, day: 5.4 },
  },
  // swo.de press release: Tarifzone 0 (Osnabrück/Belm), from 1 Jan 2026, paper ticket
  osnabrueck: {
    network: "VOS",
    networkUrl: "https://www.vos.info",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.2, day: 6.8 },
  },
  // rvv.de "Ticketpreise gültig ab 01.01.2026", Preisstufe 1. Day = Tages-Ticket 2
  // (1–2 people, no cheaper 1-person day ticket), group = Tages-Ticket 5.
  regensburg: {
    network: "RVV",
    networkUrl: "https://www.rvv.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.3, shortTrip: 1.5, day: 7.5, groupDay: 10.0 },
  },
  // WestfalenTarif price tables 1 Jan 2026 (level PB) + padersprinter.de (3.50 on the bus)
  paderborn: {
    network: "WestfalenTarif",
    networkUrl: "https://www.padersprinter.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.5, shortTrip: 1.7, day: 6.8, groupDay: 11.4 },
  },
  // WestfalenTarif price tables 1 Jan 2026 (level 1GT)
  guetersloh: {
    network: "WestfalenTarif",
    networkUrl: "https://www.westfalentarif.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.2, shortTrip: 1.9, day: 6.2, groupDay: 14.9 },
  },
  // wvv.de Preisblatt Stadttarif (Großwabe Würzburg), valid from 1 Oct 2025.
  // Group day ticket 11.20 exists but group size not stated -> left out.
  wuerzburg: {
    network: "NVM",
    networkUrl: "https://www.wvv.de",
    validFrom: "2025-10-01",
    groupSize: 5,
    tickets: { single: 3.4, shortTrip: 1.7, day: 6.1 },
  },
  // DING Wabenplan prices from 1 Apr 2026 (cash price). Day ticket: TODO (table unclear)
  ulm: {
    network: "DING",
    networkUrl: "https://www.ding.eu",
    validFrom: "2026-04-01",
    groupSize: 5,
    tickets: { single: 3.3, shortTrip: 2.2 },
  },
  // echo24.de on HNV prices from 1 Jan 2026 (lowest price level). TODO: group day ticket
  heilbronn: {
    network: "HNV",
    networkUrl: "https://www.h3nv.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.2, day: 6.4 },
  },
  // vpe.de single tickets, valid from 14 Dec 2025. TODO: day ticket
  pforzheim: {
    network: "VPE",
    networkUrl: "https://www.vpe.de",
    validFrom: "2025-12-14",
    groupSize: 5,
    tickets: { single: 3.2, shortTrip: 2.3 },
  },
  // naldo Anlagen Tarifbestimmungen 1 Aug 2026: Wabe 220 (no own city tariff)
  reutlingen: {
    network: "naldo",
    networkUrl: "https://www.naldo.de",
    validFrom: "2026-08-01",
    groupSize: 5,
    tickets: { single: 3.7, day: 6.3 },
  },
  // naldo Anlagen Tarifbestimmungen 1 Aug 2026: Stadttarif Tübingen (Preisstufe 11)
  tuebingen: {
    network: "naldo",
    networkUrl: "https://www.tuebus.de",
    validFrom: "2026-08-01",
    groupSize: 5,
    tickets: { single: 3.6, shortTrip: 2.7, day: 6.2 },
  },
  // VVS: a 1-zone ticket costs the same everywhere (same as Stuttgart)
  esslingen: {
    network: "VVS",
    networkUrl: "https://www.vvs.de",
    validFrom: "2026-09-01",
    groupSize: 5,
    tickets: { single: 3.7, shortTrip: 2.2, day: 7.4, groupDay: 14.8 },
  },
  ludwigsburg: {
    network: "VVS",
    networkUrl: "https://www.vvs.de",
    validFrom: "2026-09-01",
    groupSize: 5,
    tickets: { single: 3.7, shortTrip: 2.2, day: 7.4, groupDay: 14.8 },
  },
  // VRM flyers 2026: Netzfahrschein Koblenz (day/group); single = Preisstufe 1
  // (one fare zone) 2.60 € from 1 Jan 2026 (Flyer_Einzeltickets 2026). Longer
  // trips across the city can cost more.
  koblenz: {
    network: "VRM",
    networkUrl: "https://www.vrminfo.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.6, day: 5.5, groupDay: 9.9 },
  },
  // goevb.de: 2025 prices still valid in 2026 (next change 1 Jan 2027), bus prices
  goettingen: {
    network: "VSN",
    networkUrl: "https://www.goevb.de",
    validFrom: "2025-01-01",
    groupSize: 5,
    tickets: { single: 2.6, day: 6.2, groupDay: 11.8 },
  },
  // svhi-hildesheim.de Einzel- und Tageskarten (Gruppentageskarte Plus = up to 5)
  hildesheim: {
    network: "ROSA",
    networkUrl: "https://www.svhi-hildesheim.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.3, shortTrip: 1.8, day: 7.2, groupDay: 11.7 },
  },
  // VMT: new prices in Erfurt, Weimar, Jena and Gera since 1 Aug 2026 (volksstimme.de)
  jena: {
    network: "VMT",
    networkUrl: "https://www.stadtwerke-jena.de",
    validFrom: "2026-08-01",
    groupSize: 5,
    tickets: { single: 3.0, day: 7.6 },
  },
  gera: {
    network: "VMT",
    networkUrl: "https://www.vmt-thueringen.de",
    validFrom: "2026-08-01",
    groupSize: 5,
    tickets: { single: 3.0, day: 7.6 },
  },
  // aktiv-bus.de Fahrpreistafel from 1 Apr 2026 (Kleingruppenkarte = up to 5)
  flensburg: {
    network: "Aktiv Bus",
    networkUrl: "https://aktivbus-flensburg.de",
    validFrom: "2026-04-01",
    groupSize: 5,
    tickets: { single: 3.2, day: 7.4, groupDay: 15.7 },
  },
  // Still no verified city prices: ingolstadt, trier, salzgitter, siegen,
  // iserlohn, dueren.
  // ---- Wave 4 (10 Dec 2026) ----
  // VRR towns (Kreise Unna, Recklinghausen, Mettmann, Viersen, Wesel,
  // Rhein-Kreis Neuss, Ennepe-Ruhr): VRR price level A, same as Düsseldorf/Ruhr.
  luenen: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  unna: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  marl: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  gladbeck: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  dorsten: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  castroprauxel: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  herten: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  velbert: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  hilden: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  langenfeld: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  viersen: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  dinslaken: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  wesel: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  dormagen: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  grevenbroich: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  meerbusch: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  hattingen: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  // stadtwerke-giessen.de: RMV Stadtpreisstufe 1 (Gießen/Heuchelheim), from 1 Jan 2026
  giessen: {
    network: "RMV",
    networkUrl: "https://www.rmv.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.0, day: 5.9, groupDay: 10.4 },
  },
  // ---- Filled 11 Dec 2026 (wave 5 thread). Sources in comments. ----
  // Rhineland tariff 1a (see RHEINLAND_1A): VRS towns + AVV towns
  troisdorf: {
    network: "VRS",
    networkUrl: "https://www.vrs.de",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1A,
  },
  sanktaugustin: {
    network: "VRS",
    networkUrl: "https://www.vrs.de",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1A,
  },
  kerpen: {
    network: "VRS",
    networkUrl: "https://www.vrs.de",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1A,
  },
  bergheim: {
    network: "VRS",
    networkUrl: "https://www.vrs.de",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1A,
  },
  huerth: {
    network: "VRS",
    networkUrl: "https://www.vrs.de",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1A,
  },
  euskirchen: {
    network: "VRS",
    networkUrl: "https://www.vrs.de",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1A,
  },
  frechen: {
    network: "VRS",
    networkUrl: "https://www.vrs.de",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1A,
  },
  erftstadt: {
    network: "VRS",
    networkUrl: "https://www.vrs.de",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1A,
  },
  gummersbach: {
    network: "VRS",
    networkUrl: "https://www.vrs.de",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1A,
  },
  dueren: {
    network: "AVV",
    networkUrl: "https://www.avv.de",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1A,
  },
  stolberg: {
    network: "AVV",
    networkUrl: "https://www.avv.de",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1A,
  },
  eschweiler: {
    network: "AVV",
    networkUrl: "https://www.avv.de",
    validFrom: "2026-06-01",
    groupSize: 5,
    tickets: RHEINLAND_1A,
  },
  // VRR price level A (Kreis Unna, Kreis Viersen)
  bergkamen: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  willich: {
    network: "VRR",
    networkUrl: "https://www.vrr.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: VRR_TICKETS,
  },
  // VRN poster 'Fahrpreise ab 1/2026': Preisstufe 1 = inside one honeycomb zone
  worms: {
    network: "VRN",
    networkUrl: "https://www.vrn.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.9, day: 6.6, groupDay: 14.6 },
  },
  speyer: {
    network: "VRN",
    networkUrl: "https://www.vrn.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.9, day: 6.6, groupDay: 14.6 },
  },
  neustadtweinstrasse: {
    network: "VRN",
    networkUrl: "https://www.vrn.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.9, day: 6.6, groupDay: 14.6 },
  },
  frankenthal: {
    network: "VRN",
    networkUrl: "https://www.vrn.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.9, day: 6.6, groupDay: 14.6 },
  },
  // VRN poster 1/2026: Preisstufe 0 applies inside Landau
  landau: {
    network: "VRN",
    networkUrl: "https://www.vrn.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.3, day: 6.6, groupDay: 14.6 },
  },
  // RMV Preisliste 2026: Stadtpreisstufe 1 (Bad Homburg, Fulda, Marburg, Wetzlar)
  badhomburg: {
    network: "RMV",
    networkUrl: "https://www.rmv.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.0, day: 5.9, groupDay: 10.4 },
  },
  fulda: {
    network: "RMV",
    networkUrl: "https://www.rmv.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.0, day: 5.9, groupDay: 10.4 },
  },
  marburg: {
    network: "RMV",
    networkUrl: "https://www.rmv.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.0, day: 5.9, groupDay: 10.4 },
  },
  wetzlar: {
    network: "RMV",
    networkUrl: "https://www.rmv.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.0, day: 5.9, groupDay: 10.4 },
  },
  // VRM flyer 2026: Netzfahrschein Neuwied (Tageskarte, Minigruppenkarte). Single depends on zones.
  neuwied: {
    network: "VRM",
    networkUrl: "https://www.vrminfo.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { day: 8.0, groupDay: 13.3 },
  },
  // DING: Neu-Ulm shares the Ulm/Neu-Ulm city fare (same as ulm)
  neuulm: {
    network: "DING",
    networkUrl: "https://www.ding.eu",
    validFrom: "2026-04-01",
    groupSize: 5,
    tickets: { single: 3.3, shortTrip: 2.2 },
  },
  // VVS: a 1-zone ticket costs the same everywhere (same as esslingen). Göppingen district is in the VVS since 2021.
  sindelfingen: {
    network: "VVS",
    networkUrl: "https://www.vvs.de",
    validFrom: "2026-09-01",
    groupSize: 5,
    tickets: { single: 3.7, shortTrip: 2.2, day: 7.4, groupDay: 14.8 },
  },
  boeblingen: {
    network: "VVS",
    networkUrl: "https://www.vvs.de",
    validFrom: "2026-09-01",
    groupSize: 5,
    tickets: { single: 3.7, shortTrip: 2.2, day: 7.4, groupDay: 14.8 },
  },
  waiblingen: {
    network: "VVS",
    networkUrl: "https://www.vvs.de",
    validFrom: "2026-09-01",
    groupSize: 5,
    tickets: { single: 3.7, shortTrip: 2.2, day: 7.4, groupDay: 14.8 },
  },
  goeppingen: {
    network: "VVS",
    networkUrl: "https://www.vvs.de",
    validFrom: "2026-09-01",
    groupSize: 5,
    tickets: { single: 3.7, shortTrip: 2.2, day: 7.4, groupDay: 14.8 },
  },
  // hannover.de: GVH 1-zone prices (any zone A, B or C) from 1 Jan 2026
  garbsen: {
    network: "GVH",
    networkUrl: "https://www.gvh.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.7, shortTrip: 1.8, day: 7.4 },
  },
  langenhagen: {
    network: "GVH",
    networkUrl: "https://www.gvh.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.7, shortTrip: 1.8, day: 7.4 },
  },
  // vbb.de 'Neue Fahrpreise ab 1. Januar 2026': Einzelfahrausweis AB. TODO: day ticket
  brandenburg: {
    network: "VBB",
    networkUrl: "https://www.vbb.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.7 },
  },
  frankfurtoder: {
    network: "VBB",
    networkUrl: "https://www.vbb.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.7 },
  },
  // VMT: new prices in Erfurt, Weimar, Jena and Gera since 1 Aug 2026 (volksstimme.de)
  weimar: {
    network: "VMT",
    networkUrl: "https://www.sw-weimar.de",
    validFrom: "2026-08-01",
    groupSize: 5,
    tickets: { single: 3.0, day: 7.6 },
  },
  // vgn.de local transport pages (updated 1 Jan 2026), price level D. Group = TagesTicket Plus (1–6 people)
  bamberg: {
    network: "VGN",
    networkUrl: "https://www.stadtwerke-bamberg.de",
    validFrom: "2026-01-01",
    groupSize: 6,
    tickets: { single: 2.6, day: 5.6, groupDay: 9.1 },
  },
  bayreuth: {
    network: "VGN",
    networkUrl: "https://www.vgn.de",
    validFrom: "2026-01-01",
    groupSize: 6,
    tickets: { single: 2.6, day: 5.6, groupDay: 9.1 },
  },
  // zvbn.de press release 'Tarifanpassung im VBN 2026': Delmenhorst price level I, no short trip
  delmenhorst: {
    network: "VBN",
    networkUrl: "https://www.vbn.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.6, day: 7.5 },
  },
  // VRB city rate BS/GS/WOB (same as wolfsburg), day ticket from vrb-online.de (1 Jan 2026)
  goslar: {
    network: "VRB",
    networkUrl: "https://www.vrb-online.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 3.6, day: 7.2 },
  },
  // WestfalenTarif price tables 1 Jan 2026: level 0HAM (Hamm) and 0BOC (Bocholt)
  hamm: {
    network: "WestfalenTarif",
    networkUrl: "https://www.westfalentarif.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.8, shortTrip: 1.75, day: 4.6, groupDay: 8.8 },
  },
  bocholt: {
    network: "WestfalenTarif",
    networkUrl: "https://www.westfalentarif.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.5, day: 4.4, groupDay: 8.2 },
  },
  // cebus-celle.de tickets page: city prices from 1 Jan 2026 (short trip = inner-city
  // hopper). No group day ticket (only a family ticket, 6.50 €).
  celle: {
    network: "CeBus",
    networkUrl: "https://cebus-celle.de",
    validFrom: "2026-01-01",
    groupSize: 5,
    tickets: { single: 2.8, shortTrip: 1.7, day: 7.2 },
  },
  // mona-allgaeu.de rates from 1 Apr 2026: City tariff (zone 913). No group day
  // ticket (only a family day ticket, 6.90 €).
  kempten: {
    network: "mona",
    networkUrl: "https://www.mona-allgaeu.de",
    validFrom: "2026-04-01",
    groupSize: 5,
    tickets: { single: 2.4, day: 4.6 },
  },
  // Still no verified city prices (11 Dec 2026): WestfalenTarif towns (minden, rheine,
  // arnsberg, lippstadt, detmold, badsalzuflen, luedenscheid, herford, iserlohn, siegen,
  // ahlen, menden, badoeynhausen); ingolstadt, trier, salzgitter, dessau,
  // aschaffenburg, landshut, rosenheim, passau, freising, konstanz,
  // friedrichshafen, villingenschwenningen, greifswald, stralsund, neubrandenburg,
  // neumuenster, lueneburg, wilhelmshaven, plauen; wave 5: aalen, schwaebischgmuend,
  // offenburg, badenbaden, ravensburg, heidenheim, loerrach, schweinfurt, hameln, lingen,
  // nordhorn, emden, wolfenbuettel, peine, badkreuznach, goerlitz, wittenberg, gotha,
  // eisenach, oranienburg, wismar, elmshorn, neunkirchen, homburg (kleve: now VRR, below).
};

// ---------------------------------------------------------------------------
// Wave-6 towns (12 Dec 2026) in networks where a ticket inside one town costs the
// same everywhere, so the prices above are real for them too:
// - VRR: the 7 VRR districts (Ennepe-Ruhr, Kleve, Mettmann, Rhein-Kreis Neuss,
//   Recklinghausen, Viersen, Wesel) + Schwerte, Kamen (vrr.de fare-zone map).
// - Rheinland tariff level 1a (VRS + AVV districts, see RHEINLAND_1A).
// - VVS 1 zone (districts Esslingen, Ludwigsburg, Böblingen, Rems-Murr, Göppingen).
// - Wave 7: MVV (8 districts around Munich) and GVH (Region Hannover).
// Other towns show "no prices yet" + the Deutschlandticket tip.
const VVS_1_ZONE = { single: 3.7, shortTrip: 2.2, day: 7.4, groupDay: 14.8 };
const SAME_PRICE_TOWNS: { info: TransitInfo; ids: string[] }[] = [
  {
    info: { network: "VRR", networkUrl: "https://www.vrr.de", validFrom: "2026-01-01", groupSize: 5, tickets: VRR_TICKETS },
    ids: [
    "schwerte", "erkrath", "kaarst", "kamen", "nettetal", "monheimamrhein", "mettmann",
    "halternamsee", "kamplintfort", "voerde", "datteln", "kempen", "goch", "geldern",
    "korschenbroich", "oererkenschwick", "rheinberg", "emmerich", "gevelsberg", "haan",
    "ennepetal", "waltrop", "toenisvorst", "schwelm", "kevelaer", "neukirchenvluyn",
    "wetter", "hamminkeln", "heiligenhaus", "sprockhoevel", "juechen", "herdecke", "xanten",
    "rees", "wuelfrath", "straelen", "kalkar", "breckerfeld", "kleve",
    ],
  },
  {
    info: { network: "VRS", networkUrl: "https://www.vrs.de", validFrom: "2026-06-01", groupSize: 5, tickets: RHEINLAND_1A },
    ids: [
    "pulheim", "bornheim", "hennef", "bruehl", "siegburg", "koenigswinter", "niederkassel",
    "wesseling", "wermelskirchen", "lohmar", "roesrath", "mechernich", "leichlingen",
    "overath", "rheinbach", "badhonnef", "wiehl", "meckenheim", "bedburg", "radevormwald",
    "elsdorf", "wipperfuerth", "zuelpich", "waldbroel", "burscheid", "bergneustadt",
    "badmuenstereifel", "hueckeswagen", "schleiden",
    ],
  },
  {
    info: { network: "AVV", networkUrl: "https://www.avv.de", validFrom: "2026-06-01", groupSize: 5, tickets: RHEINLAND_1A },
    ids: [
    "alsdorf", "herzogenrath", "erkelenz", "heinsberg", "hueckelhoven", "wuerselen",
    "juelich", "wegberg", "geilenkirchen", "baesweiler", "uebachpalenberg", "wassenberg",
    "linnich", "monschau", "nideggen", "heimbach",
    ],
  },
  {
    info: { network: "VVS", networkUrl: "https://www.vvs.de", validFrom: "2026-09-01", groupSize: 5, tickets: VVS_1_ZONE },
    ids: [
    "leonberg", "filderstadt", "fellbach", "bietigheimbissingen", "nuertingen",
    "kirchheimunterteck", "leinfeldenechterdingen", "schorndorf", "ostfildern", "backnang",
    "kornwestheim", "herrenberg", "vaihingenanderenz", "geislingenandersteige", "winnenden",
    "weinstadt", "remseck", "ditzingen", "eislingen", "gerlingen", "korntalmuenchingen",
    "sachsenheim", "weilderstadt", "renningen", "wendlingen", "freibergamneckar",
    "marbachamneckar", "ebersbachanderfils", "markgroeningen", "plochingen", "uhingen",
    "murrhardt", "asperg", "holzgerlingen", "besigheim", "wernau", "steinheimandermurr",
    "welzheim", "rutesheim", "donzdorf", "weilheimanderteck", "suessen", "aichtal",
    "waldenbuch", "grossbottwar", "boennigheim", "neuffen", "owen", "oberriexingen",
    "lauterstein", "wiesensteig",
    ],
  },
  // MVV (Munich area): a single ticket is priced by number of zones, so a trip
  // inside one zone costs the same as in Munich (mvv-muenchen.de price list 2026).
  // Day tickets differ by zone, so only single + short trip here.
  {
    info: { network: "MVV", networkUrl: "https://www.mvv-muenchen.de", validFrom: "2026-01-01", groupSize: 5, tickets: { single: 4.2, shortTrip: 2.1 } },
    ids: [
    "unterschleissheim", "garchingbeimuenchen", "dachau", "grafingbeimuenchen", "ebersberg",
    "erding", "dorfen", "moosburganderisar", "germering", "fuerstenfeldbruck", "olching",
    "puchheim", "starnberg", "geretsried", "badtoelz", "wolfratshausen", "freising",
    ],
  },
  // GVH (Region Hannover): 1-zone tickets cost the same in zone A, B and C (as garbsen).
  {
    info: { network: "GVH", networkUrl: "https://www.gvh.de", validFrom: "2026-01-01", groupSize: 5, tickets: { single: 3.7, shortTrip: 1.8, day: 7.4 } },
    ids: [
    "neustadtamruebenberge", "lehrte", "laatzen", "wunstorf", "barsinghausen", "seelze",
    "burgdorf", "ronnenberg", "sehnde", "burgwedel", "hemmingen", "gehrden", "pattensen",
    ],
  },
];
for (const group of SAME_PRICE_TOWNS) {
  for (const id of group.ids) TRANSIT[id] ??= group.info;
}

// ---------------------------------------------------------------------------
// Wave 8 (12 Dec 2026): the regional transport network (Verkehrsverbund) of
// every town that has no checked price yet, by district (Kreis). The page then
// shows the network, a link to its official prices and the single-ticket range
// of the cities we checked in that network (e.g. Niddatal → RMV).
type TownNetwork = { name: string; match: string; url: string; states: string[]; ids: string[] };
const TOWN_NETWORKS: TownNetwork[] = [
  {
    name: "RMV", match: "RMV", url: "https://www.rmv.de", states: ["HE"],
    ids: [
      "ruesselsheimammain", "oberurseltaunus", "rodgau", "dreieich", "hofheim", "maintal",
      "langen", "neuisenburg", "limburganderlahn", "moerfeldenwalldorf", "badvilbel",
      "dietzenbach", "badnauheim", "taunusstein", "friedberg-wetteraukreis", "kelkheim",
      "muehlheimammain", "roedermark", "hattersheimammain", "griesheim", "butzbach",
      "weiterstadt", "grossgerau", "friedrichsdorf", "idstein", "pfungstadt", "obertshausen",
      "riedstadt", "dillenburg", "gelnhausen", "badsoden", "buedingen", "karben",
      "floersheimammain", "eschborn", "stadtallendorf", "grossumstadt", "seligenstadt",
      "nidderau", "bruchkoebel", "herborn", "haiger", "heusenstamm", "kronbergimtaunus",
      "hochheimammain", "pohlheim", "nidda", "kelsterbach", "eltville", "babenhausen",
      "ginsheimgustavsburg", "huenfeld", "koenigsteinimtaunus", "reinheim", "kirchhain",
      "raunheim", "michelstadt", "alsfeld", "schluechtern", "dieburg", "erlensee",
      "schwalbachamtaunus", "oberramstadt", "usingen", "neuanspach", "badcamberg",
      "langenselbold", "lich", "erbach-odenwaldkreis", "gruenberg", "lauterbach", "asslar",
      "solms", "eppstein", "badsodensalmuenster", "biedenkopf", "linden", "weilburg",
      "rosbachvorderhoehe", "waechtersbach", "hungen", "hadamar", "gladenbach",
      "oestrichwinkel", "geisenheim", "badschwalbach", "braunfels", "steinbach", "gernsheim",
      "lollar", "badorb", "steinauanderstrasse", "oberzent", "schotten", "ruedesheim",
      "neustadt-marburgbiedenkopf", "niddatal", "badkoenig", "schlitz", "laubach", "runkel",
      "ortenberg", "wetterhessen", "florstadt", "staufenberg", "breuberg",
      "homberg-vogelsbergkreis", "gedern", "reichelsheim", "muenzenberg", "leun", "gersfeld",
      "amoeneburg", "herbstein", "grossbieberau", "rauschenberg", "tannrhoen", "allendorf",
      "lorch-rheingautaunuskreis", "kirtorf", "ulrichstein", "romrod", "grebenau",
    ],
  },
  {
    name: "NVV", match: "NVV", url: "https://www.nvv.de", states: ["HE"],
    ids: [
      "badhersfeld", "baunatal", "korbach", "eschwege", "vellmar", "schwalmstadt",
      "frankenberg-waldeckfrankenberg", "badwildungen", "badarolsen", "hofgeismar",
      "witzenhausen", "fritzlar", "rotenburgadfulda", "homberg-schwalmederkreis", "bebra",
      "melsungen", "wolfhagen", "borken-schwalmederkreis", "hessischlichtenau", "felsberg",
      "gudensberg", "badsoodenallendorf", "sontra", "heringen-hersfeldrotenburg",
      "immenhausen", "neukirchen", "waldeck", "volkmarsen", "zierenberg", "grossalmerode",
      "spangenberg", "grebenstein", "niedenstein", "battenberg", "diemelstadt",
      "naumburg-kassel", "trendelburg", "waldkappel", "wanfried",
      "lichtenfels-waldeckfrankenberg", "gemuenden", "badkarlshafen", "liebenau", "hatzfeld",
      "frankenau", "rosenthal", "schwarzenborn",
    ],
  },
  {
    name: "VRN", match: "VRN", url: "https://www.vrn.de", states: ["HE", "BW", "RP"],
    ids: [
      "bensheim", "viernheim", "lampertheim", "heppenheim", "buerstadt", "lorsch",
      "zwingenberg", "lindenfels", "neckarsteinach", "hirschhorn", "weinheim", "sinsheim",
      "leimen", "wiesloch", "badmergentheim", "mosbach", "wertheim", "schwetzingen",
      "hockenheim", "buchen", "walldorf", "eppelheim", "schriesheim", "laudakoenigshofen",
      "eberbach", "neckargemuend", "tauberbischofsheim", "ladenburg", "hemsbach", "wallduern",
      "rauenberg", "weikersheim", "boxberg", "osterburken", "waibstadt", "kuelsheim",
      "adelsheim", "niederstetten", "creglingen", "schoenau", "neckarbischofsheim",
      "freudenberg-maintauberkreis", "gruensfeld", "ravenstein", "germersheim",
      "schifferstadt", "alzey", "badduerkheim", "woerthamrhein", "gruenstadt", "osthofen",
      "eisenberg-donnersbergkreis", "kandel", "landstuhl", "badbergzabern", "woerrstadt",
      "ramsteinmiesenbach", "kirchheimbolanden", "annweileramtrifels", "edenkoben",
      "rodalben", "kusel", "hagenbach", "rockenhausen", "otterberg", "waldmohr", "freinsheim",
      "wachenheim", "dahn", "lambrecht", "deidesheim", "lauterecken", "wolfstein", "hornbach",
      "obermoschel", "pirmasens", "zweibruecken",
    ],
  },
  {
    name: "VBB", match: "VBB", url: "https://www.vbb.de", states: ["BB", "BE"],
    ids: [
      "falkensee", "eberswalde", "bernaubeiberlin", "koenigswusterhausen",
      "fuerstenwaldespree", "neuruppin", "schwedt", "teltow", "strausberg", "ludwigsfelde",
      "werderhavel", "hennigsdorf", "hohenneuendorf", "rathenow", "eisenhuettenstadt",
      "senftenberg", "spremberg", "luckenwalde", "zossen", "prenzlau", "nauen",
      "forstlausitz", "wittenberge", "guben", "luebbenauspreewald", "finsterwalde", "templin",
      "lauchhammer", "luebbenspreewald", "wittstock", "angermuende", "zehdenick", "beelitz",
      "jueterbog", "velten", "badfreienwalde", "perleberg", "erkner", "pritzwalk",
      "badbelzig", "wildau", "trebbin", "altlandsberg", "luckau", "mittenwalde", "storkow",
      "kyritz", "werneuchen", "badliebenwerda", "herzberg", "doberlugkirchhain",
      "grossraeschen", "premnitz", "beeskow", "rheinsberg", "vetschau", "elsterwerda",
      "calau", "kremmen", "treuenbrietzen", "wriezen", "muencheberg", "ketzin",
      "falkenbergelster", "biesenthal", "gransee", "fuerstenberg", "schwarzheide", "drebkau",
      "seelow", "uebigauwahrenbrueck", "dahme", "muellrose", "peitz", "liebenwalde",
      "baruthmark", "brueck", "ruhland", "muehlberg", "joachimsthal",
      "neustadt-ostprignitzruppin", "welzow", "havelsee", "doebern", "lychen", "sonnewalde",
      "lebus", "schoenewalde", "lindow", "friedland-oderspree", "putlitz", "badwilsnack",
      "gartz", "golssen", "ziesar", "friesack", "schlieben", "oderberg", "meyenburg",
      "lenzen", "ortrand", "niemegk", "teupitz", "bruessow", "rhinow", "buckow", "lieberose",
      "maerkischbuchholz",
    ],
  },
  {
    name: "saarVV", match: "saarVV", url: "https://www.saarvv.de", states: ["SL"],
    ids: [
      "voelklingen", "sanktingbert", "saarlouis", "merzig", "sanktwendel", "blieskastel",
      "dillingen", "lebach", "puettlingen", "bexbach", "sulzbach", "wadern", "ottweiler",
      "friedrichsthal",
    ],
  },
  {
    name: "HVV", match: "HVV", url: "https://www.hvv.de", states: ["HH", "SH", "NI"],
    ids: [
      "norderstedt", "pinneberg", "ahrensburg", "wedel", "itzehoe", "geesthacht", "reinbek",
      "badoldesloe", "kaltenkirchen", "quickborn", "schenefeld", "moelln", "uetersen",
      "glinde", "badsegeberg", "schwarzenbek", "bargteheide", "badbramstedt", "ratzeburg",
      "tornesch", "lauenburg", "glueckstadt", "barmstedt", "wahlstedt", "reinfeld",
      "kellinghusen", "wilster", "krempe", "stade", "buchholzindernordheide", "buxtehude",
      "winsen", "bleckede",
    ],
  },
  {
    name: "SH-Tarif (NAH.SH)", match: "SH-Tarif", url: "https://www.nah.sh", states: ["SH"],
    ids: [
      "rendsburg", "schleswig", "husum", "eckernfoerde", "heide", "badschwartau", "eutin",
      "preetz", "neustadtinholstein", "schwentinental", "fehmarn", "brunsbuettel",
      "buedelsdorf", "niebuell", "oldenburginholstein", "heiligenhafen", "ploen", "kappeln",
      "meldorf", "nortorf", "gluecksburg", "marne", "bredstedt", "luetjenburg", "toenning",
      "wykauffoehr", "wesselburen", "garding", "friedrichstadt", "arnis",
    ],
  },
  {
    name: "VVO", match: "VVO", url: "https://www.vvo-online.de", states: ["SN"],
    ids: [
      "freital", "pirna", "radebeul", "riesa", "meissen", "coswig-meissen", "grossenhain",
      "heidenau", "wilsdruff", "dippoldiswalde", "neustadtinsachsen", "nossen", "sebnitz",
      "altenberg", "radeburg", "groeditz", "glashuette", "dohna", "stolpen",
      "badgottleubaberggiesshuebel", "tharandt", "lommatzsch", "rabenau", "strehla",
      "badschandau", "hohnstein", "koenigstein", "stadtwehlen", "liebstadt",
    ],
  },
  {
    name: "MDV", match: "MDV", url: "https://www.mdv.de", states: ["SN", "ST", "TH"],
    ids: [
      "grimma", "delitzsch", "markkleeberg", "torgau", "borna", "schkeuditz", "wurzen",
      "markranstaedt", "taucha", "eilenburg", "oschatz", "frohburg", "brandis", "zwenkau",
      "naunhof", "colditz", "badlausick", "baddueben", "belgernschildau", "groitzsch",
      "geithain", "boehlen", "pegau", "roetha", "muegeln", "kitzscher", "dahlen",
      "regisbreitingen", "trebsen", "dommitzsch", "weissenfels", "merseburg",
      "naumburg-burgenlandkreis", "zeitz", "landsberg", "leuna", "badduerrenberg", "querfurt",
      "braunsbedra", "wettinloebejuen", "hohenmoelsen", "badlauchstaedt", "muecheln",
      "luetzen", "teuchern", "freyburg", "nebra", "lauchaanderunstrut", "badbibra",
      "osterfeld", "eckartsberga", "schraplau", "stoessen", "altenburg", "schmoelln",
      "meuselwitz", "lucka", "goessnitz",
    ],
  },
  {
    name: "VMS", match: "VMS", url: "https://www.vms.de", states: ["SN"],
    ids: [
      "freiberg", "limbachoberfrohna", "doebeln", "glauchau", "werdau", "auebadschlema",
      "annabergbuchholz", "crimmitschau", "marienberg", "schwarzenberg", "mittweida",
      "hohensteinernstthal", "meerane", "schneeberg", "frankenberg-mittelsachsen", "zwoenitz",
      "stollberg", "lichtenstein", "oelsnitz-erzgebirgskreis", "olbernhau", "floeha",
      "burgstaedt", "wilkauhasslau", "branderbisdorf", "zschopau", "waldheim", "penig",
      "hainichen", "lauterbernsbach", "kirchberg-zwickau", "leisnig", "loessnitz", "lugau",
      "oederan", "pockaulengefeld", "rosswein", "eibenstock", "hartha", "thalheim",
      "oberlungwitz", "gruenhainbeierfeld", "rochlitz", "grossschirma", "thum",
      "ehrenfriedersdorf", "augustusburg", "hartenstein", "geringswalde", "lunzenau",
      "waldenburg-zwickau", "wolkenstein", "johanngeorgenstadt", "wildenfels", "geyer",
      "elterlein", "frauenstein", "joehstadt", "schlettau", "oberwiesenthal", "scheibenberg",
      "sayda",
    ],
  },
  {
    name: "ZVON", match: "ZVON", url: "https://www.zvon.de", states: ["SN"],
    ids: [
      "bautzen", "hoyerswerda", "zittau", "radeberg", "kamenz", "weisswasser", "loebau",
      "ebersbachneugersdorf", "bischofswerda", "grossroehrsdorf", "niesky", "lauta",
      "pulsnitz", "bernsdorf", "schirgiswaldekirschau", "herrnhut", "wittichenau",
      "reichenbach", "wilthen", "koenigsbrueck", "rothenburg", "badmuskau", "seifhennersdorf",
      "bernstadtaufdemeigen", "neusalzaspremberg", "weissenberg", "elstra", "ostritz",
    ],
  },
  {
    name: "VMT", match: "VMT", url: "https://www.vmt-thueringen.de", states: ["TH"],
    ids: [
      "apolda", "waltershausen", "eisenberg-saaleholzlandkreis", "ohrdruf", "hermsdorf",
      "badsulza", "badberka", "friedrichroda", "kahla", "stadtroda", "blankenhain",
      "dornburgcamburg", "tambachdietharz", "kranichfeld", "buergel", "schkoelen", "magdala",
      "orlamuende", "neumark",
    ],
  },
  {
    name: "WestfalenTarif", match: "WestfalenTarif", url: "https://www.westfalentarif.de", states: ["NW"],
    ids: [
      "ibbenbueren", "rhedawiedenbrueck", "gronau-borken", "soest", "duelmen", "schwerte",
      "buende", "kamen", "borken-nordrheinwestfalen", "lemgo", "loehne", "ahaus", "greven",
      "warendorf", "beckum", "coesfeld", "emsdetten", "portawestfalica", "lage", "steinfurt",
      "hemer", "delbrueck", "kreuztal", "werl", "meschede", "werne", "rietberg", "oelde",
      "hoexter", "sundern", "schlossholtestukenbrock", "selm", "luebbecke", "verl",
      "harsewinkel", "brilon", "lennestadt", "petershagen", "salzkotten", "plettenberg",
      "luedinghausen", "schmallenberg", "espelkamp", "olpe", "warstein", "attendorn",
      "netphen", "warburg", "vreden", "lengerich", "versmold", "bueren", "olsberg",
      "halle-nw", "geseke", "froendenberg", "meinerzhagen", "enger", "hoerstel", "stadtlohn",
      "telgte", "ochtrup", "ennigerloh", "marsberg", "rhede", "baddriburg", "badberleburg",
      "vlotho", "freudenberg-siegenwittgenstein", "werdohl", "gescher", "hornbadmeinberg",
      "oerlinghausen", "altena", "badlippspringe", "brakel", "erwitte", "halver", "kierspe",
      "drensteinfurt", "rahden", "blomberg", "hilchenbach", "spenge", "sassenberg",
      "badlaasphe", "sendenhorst", "velen", "beverungen", "olfen", "steinheim", "winterberg",
      "preussischoldendorf", "badwuennenberg", "neuenrade", "drolshagen", "billerbeck",
      "balve", "wertherwestf", "isselburg", "ruethen", "lichtenau-paderborn", "luegde",
      "tecklenburg", "borgholzhausen", "barntrup", "borgentreich", "schiederschwalenberg",
      "willebadessen", "medebach", "horstmar", "nieheim", "marienmuenster", "hallenberg",
    ],
  },
  {
    name: "VRB", match: "VRB", url: "https://www.vrb-online.de", states: ["NI"],
    ids: [
      "gifhorn", "helmstedt", "badharzburg", "seesen", "koenigslutter", "clausthalzellerfeld",
      "wittingen", "langelsheim", "schoeningen", "braunlage", "schoeppenstedt",
    ],
  },
  {
    name: "VBN", match: "VBN", url: "https://www.vbn.de", states: ["NI", "HB"],
    ids: [
      "achim", "osterholzscharmbeck", "verdenanderaller", "nordenham", "syke", "wildeshausen",
      "diepholz", "bassum", "brake", "sulingen", "twistringen", "elsfleth",
    ],
  },
  {
    name: "VSN", match: "VSN", url: "https://www.vsninfo.de", states: ["NI"],
    ids: [
      "einbeck", "northeim", "hannmuenden", "osterodeamharz", "duderstadt", "uslar",
      "herzbergamharz", "badlauterberg", "dassel", "badgandersheim", "hardegsen", "badsachsa",
      "moringen", "dransfeld",
    ],
  },
  {
    name: "VOS", match: "VOS", url: "https://www.vos.info", states: ["NI"],
    ids: [
      "melle", "georgsmarienhuette", "bramsche", "quakenbrueck", "badiburg", "dissen",
      "fuerstenau", "bersenbrueck",
    ],
  },
  {
    name: "GVH", match: "GVH", url: "https://www.gvh.de", states: ["NI"],
    ids: [
      "springe",
    ],
  },
  {
    name: "KVV", match: "KVV", url: "https://www.kvv.de", states: ["BW"],
    ids: [
      "rastatt", "bruchsal", "ettlingen", "gaggenau", "bretten", "buehl", "stutensee",
      "waghaeusel", "rheinstetten", "kraichtal", "gernsbach", "philippsburg", "oestringen",
      "kuppenheim", "lichtenau-rastatt",
    ],
  },
  {
    name: "VPE", match: "VPE", url: "https://www.vpe.de", states: ["BW"],
    ids: [
      "muehlacker", "neuenbuerg", "knittlingen", "maulbronn", "heimsheim",
    ],
  },
  {
    name: "naldo", match: "naldo", url: "https://www.naldo.de", states: ["BW"],
    ids: [
      "albstadt", "rottenburgamneckar", "balingen", "metzingen", "moessingen", "hechingen",
      "pfullingen", "badsaulgau", "sigmaringen", "muensingen", "pfullendorf", "badurach",
      "burladingen", "haigerloch", "messstetten", "mengen", "messkirch", "rosenfeld",
      "gammertingen", "trochtelfingen", "geislingen", "schoemberg", "scheer", "hayingen",
      "veringenstadt", "hettingen",
    ],
  },
  {
    name: "DING", match: "DING", url: "https://www.ding.eu", states: ["BW", "BY"],
    ids: [
      "biberachanderriss", "ehingen", "laupheim", "blaustein", "langenau",
      "erbach-albdonaukreis", "blaubeuren", "laichingen", "riedlingen", "ochsenhausen",
      "badschussenried", "schelklingen", "dietenheim", "munderkingen", "badbuchau", "senden",
      "illertissen", "voehringen", "weissenhorn",
    ],
  },
  {
    name: "bodo", match: "bodo", url: "https://www.bodo.de", states: ["BW"],
    ids: [
      "wangenimallgaeu", "weingarten", "leutkirchimallgaeu", "ueberlingen", "badwaldsee",
      "tettnang", "badwurzach", "isnyimallgaeu", "markdorf", "aulendorf", "meersburg",
    ],
  },
  {
    name: "VHB", match: "VHB", url: "https://www.vhb-info.de", states: ["BW"],
    ids: [
      "singen", "radolfzell", "stockach", "engen", "tengen", "aach",
    ],
  },
  {
    name: "RVF", match: "RVF", url: "https://www.rvf.de", states: ["BW"],
    ids: [
      "emmendingen", "waldkirch", "badkrozingen", "muellheim", "breisach", "neuenburgamrhein",
      "titiseeneustadt", "herbolzheim", "kenzingen", "endingen", "staufenimbreisgau",
      "loeffingen", "elzach", "heitersheim", "vogtsburg", "sulzburg",
    ],
  },
  {
    name: "TGO", match: "TGO", url: "https://www.tgo-info.de", states: ["BW"],
    ids: [
      "lahr", "kehl", "achern", "oberkirch", "ettenheim", "rheinau", "gengenbach",
      "zellamharmersbach", "renchen", "haslachimkinzigtal", "wolfach", "hausach", "mahlberg",
      "oppenau", "hornberg",
    ],
  },
  {
    name: "RVL", match: "RVL", url: "https://www.rvl-online.de", states: ["BW"],
    ids: [
      "rheinfelden", "weilamrhein", "schopfheim", "kandern", "zellimwiesental", "todtnau",
      "schoenauimschwarzwald",
    ],
  },
  {
    name: "VGN", match: "VGN", url: "https://www.vgn.de", states: ["BY"],
    ids: [
      "neumarktinderoberpfalz", "forchheim", "laufanderpegnitz", "zirndorf", "roth",
      "herzogenaurach", "sulzbachrosenberg", "weissenburginbayern", "oberasbach",
      "gunzenhausen", "altdorfbeinuernberg", "stein", "hilpoltstein", "hoechstadt", "pegnitz",
      "neustadtanderaisch", "treuchtlingen", "feuchtwangen", "hersbruck",
      "roethenbachanderpegnitz", "badwindsheim", "dinkelsbuehl", "rothenburgobdertauber",
      "langenzenn", "heilsbronn", "freystadt", "berching", "auerbachinderoberpfalz",
      "hallstadt", "herrieden", "baiersdorf", "parsberg", "schesslitz", "greding",
      "ebermannstadt", "uffenheim", "vilseck", "windsbach", "dietfurtadaltmuehl",
      "wassertruedingen", "schluesselfeld", "leutershausen", "hirschau", "abenberg",
      "velburg", "pottenstein", "spalt", "hollfeld", "creussen", "scheinfeld", "heideck",
      "badberneckifichtelgebirge", "gefrees", "schnaittenbach", "graefenberg", "ellingen",
      "baunach", "pappenheim", "goldkronach", "burgbernheim", "wolframseschenbach",
      "merkendorf", "waischenfeld", "schillingsfuerst", "betzenstein", "velden", "ornbau",
      "schwabach", "amberg", "ansbach",
    ],
  },
  {
    name: "AVV (Augsburg)", match: "AVV", url: "https://www.avv-augsburg.de", states: ["BY"],
    ids: [
      "friedberg-aichachfriedberg", "koenigsbrunn", "gersthofen", "neusaess", "aichach",
      "bobingen", "stadtbergen", "schwabmuenchen",
    ],
  },
  {
    name: "RVV", match: "RVV", url: "https://www.rvv.de", states: ["BY"],
    ids: [
      "neutraubling", "hemau", "woerthanderdonau",
    ],
  },
  {
    name: "RNN", match: "RNN", url: "https://www.rnn.info", states: ["RP"],
    ids: [
      "ingelheimamrhein", "idaroberstein", "bingenamrhein", "nierstein", "kirn", "oppenheim",
      "birkenfeld", "gaualgesheim", "badsobernheim", "niederolm", "baumholder", "stromberg",
      "meisenheim", "bacharach",
    ],
  },
  {
    name: "VRM", match: "VRM", url: "https://www.vrminfo.de", states: ["RP"],
    ids: [
      "andernach", "badneuenahrahrweiler", "mayen", "lahnstein", "sinzig", "remagen",
      "bendorf", "boppard", "montabaur", "muelheimkaerlich", "diez", "betzdorf", "badems",
      "badbreisig", "hoehrgrenzhausen", "weissenthurm", "mendig", "vallendar", "kirchen",
      "wissen", "ransbachbaumbach", "simmern", "polch", "herdorf", "altenkirchen",
      "linzamrhein", "hachenburg", "badmarienberg", "badhoenningen", "dierdorf", "westerburg",
      "kastellaun", "wirges", "cochem", "unkel", "emmelshausen", "nassau", "rennerod",
      "nastaetten", "daaden", "rheinboellen", "zell", "kirchberg-rheinhunsrueckkreis",
      "muenstermaifeld", "ulmen", "kaisersesch", "rhens", "adenau", "braubach", "selters",
      "oberwesel", "sanktgoar", "katzenelnbogen", "sanktgoarshausen", "kaub",
    ],
  },
  {
    name: "VRT", match: "VRT", url: "https://www.vrt-info.de", states: ["RP"],
    ids: [
      "wittlich", "konz", "bitburg", "daun", "schweich", "gerolstein", "saarburg",
      "bernkastelkues", "hermeskeil", "trabentrarbach", "pruem", "speicher", "hillesheim",
      "neuerburg", "manderscheid", "kyllburg",
    ],
  },
];
const NETWORK_OF = new Map<string, TownNetwork>();
for (const n of TOWN_NETWORKS) for (const id of n.ids) NETWORK_OF.set(id, n);

// ---------------------------------------------------------------------------
// Wave 10 (16 Dec 2026): network of the new municipalities (5,000+ people, see
// MUNICIPALITY_ROWS in cities.ts), by district: a municipality gets a network only
// when the mapped towns of its district are all in that one network (all of
// Brandenburg = VBB, all of Saarland = saarVV). In VRR, VRS, AVV (Aachen), VVS, MVV
// and GVH the 1-zone ticket costs the same everywhere, so those get the real price
// (as above); the others show the network hint. 883 of 1,235 municipalities;
// the rest show the Deutschlandticket tip. Key = network (or its name, for AVV Augsburg).
export const MUNICIPALITY_NETWORKS: Record<string, string> = {
  "RMV":
    "aarbergen alsbachhaehnlein altenstadt-wetteraukreis badendbach beselich bickenbach " +
    "biebergemuend biebertal biebesheimamrhein birstein bischofsheim brachttal brechen " +
    "breidenbach brensbach buettelborn burghaun buseck coelbe dautphetal dietzhoelztal " +
    "dornburg driedorf ebsdorfergrund echzell egelsbach ehringshausen eichenzell eiterfeld " +
    "elz eppertshausen erzhausen eschenburg fernwald flieden freigericht glashuetten " +
    "graevenwiesbach greifenstein grossenlueder grosskrotzenburg grosszimmern gruendau " +
    "hainburg hasselroth heidenrod heuchelheim hoechstimodenwald hofbieber hohenstein " +
    "huenfelden huenstetten huettenberg kalbach kriftel kuenzell lahnau lahntal langgoens " +
    "liederbachamtaunus limeshain linsengericht lohra luetzelbach mainhausen mengerskirchen " +
    "modautal muecke muehltal muenster-darmstadtdieburg nauheim neuberg neuhof " +
    "niedernhausen obermoerlen otzberg petersberg-fulda ranstadt reichelsheimodenwald " +
    "reiskirchen rodenbach rossdorf schaafheim schlangenbad schmitten schoeffengrund " +
    "schoeneck-mainkinzigkreis seeheimjugenheim selterstaunus sinn sinntal " +
    "stockstadtamrhein sulzbachtaunus trebur villmar waldbrunnwesterwald waldems walluf " +
    "wehrheim weilmuenster weilrod weimarlahn wettenberg woelfersheim woellstadt",
  "MVV":
    "allershausen altomuenster aschheim auinderhallertau aying berg bergkirchen brunnthal " +
    "dietramszell eching egling eichenau emmering erdweg feldkirchen gauting gilching glonn " +
    "graefelfing grasbrunn groebenzell gruenwald haar haimhausen hallbergmoos hebertshausen " +
    "herrschingamammersee hoehenkirchensiegertsbrunn hohenbrunn isen ismaning karlsfeld " +
    "kirchheimbeimuenchen kirchseeon krailling lenggries maisach marktindersdorf " +
    "marktschwaben moosinning nandlstadt neubiberg neufahrnbeifreising neuried-muenchen " +
    "oberding oberhaching oberschleissheim ottobrunn petershausen planegg pliening poecking " +
    "poing pullachimisartal putzbrunn roehrmoos sauerlach schaeftlarn schwabhausen seefeld " +
    "taufkirchen taufkirchenvils tutzing unterfoehring unterhaching vaterstetten wartenberg " +
    "wessling woerthsee zorneding",
  "WestfalenTarif":
    "altenbeken altenberge anroechte ascheberg augustdorf badsassendorf beelen bestwig " +
    "borchen burbach doerentrup ense erndtebrueck eslohesauerland everswinkel extertal " +
    "finnentrop havixbeck heek heiden herscheid herzebrockclarholz hiddenhausen hille " +
    "hoevelhof hopsten huellhorst kalletal kirchhundem kirchlengern ladbergen laer " +
    "langenberg legden leopoldshoehe lienen lippetal lotte metelen mettingen moehnesee " +
    "nachrodtwiblingwerde neuenkirchen-steinfurt neunkirchen-siegenwittgenstein nordkirchen " +
    "nordwalde nottuln ostbevern raesfeld recke reken roedinghausen rosendahl saerbeck " +
    "schalksmuehle schlangen schoeppingen senden-coesfeld steinhagen stemwede suedlohn " +
    "wadersloh welver wenden westerkappeln wettringen wickederuhr wilnsdorf",
  "VVS":
    "aichwald aidlingen alfdorf altbach aspach auenwald badboll baltmannsweiler " +
    "benningenamneckar berglen boehmenkirch bondorf deggingen deizisau denkendorf " +
    "dettingenunterteck eberdingen ehningen frickenhausen gaertringen gaeufelden " +
    "grafenau-boeblingen heiningen hemmingen-ludwigsburg ingersheim jettingen " +
    "kernenimremstal kirchheimamneckar koengen korb kuchen lenningen leutenbach loechgau " +
    "magstadt moeglingen murr neckartenzlingen neuhausenaufdenfildern nufringen " +
    "oberboihingen oberstenfeld pleidelsheim pluederhausen rechberghausen " +
    "reichenbachanderfils remshalden rudersberg salach schoenaich schwaikheim " +
    "schwieberdingen sersheim steinenbronn sulzbachandermurr tamm urbach weilimschoenbuch " +
    "weissach weissachimtal winterbach wolfschlugen",
  "VRN":
    "altlussheim altrip bammental bellheim biblis billigheim birkenau bobenheimroxheim " +
    "boehliggelheim bruchmuehlbachmiesau bruehl-rheinneckarkreis dannstadtschauernheim " +
    "dielheim dossenheim dudenhofen edingenneckarhausen einhausen elztal enkenbachalsenborn " +
    "fuerth-bergstrasse hardheim hassloch heddesheim herxheimbeilandaupfalz " +
    "hirschberganderbergstrasse igersheim ilvesheim jockgrim ketsch lambsheim laudenbach " +
    "lautertalodenwald limburgerhof lingenfeld maxdorf meckesheim moerlenbach " +
    "muehlhausen-rheinneckarkreis mutterstadt neuhofen neulussheim nussloch obrigheim " +
    "offenbachanderqueich oftersheim plankstadt reilingen rimbach roemerberg ruelzheim " +
    "sandhausen saulheim schoenenbergkuebelberg stleonrot waldmichelbach waldsee",
  "VGN":
    "adelsdorf allersberg bechhofen bergbeineumarktinderoberpfalz bindlach bischberg " +
    "buechenbach burgebrach burgthann cadolzburg dietenhofen eckental eckersdorf eggolsheim " +
    "emskirchen feucht georgensgmuend hemhofen heroldsbach heroldsberg hirschaid igensdorf " +
    "kuemmersbruck leinburg litzendorf markterlbach memmelsdorf neuendettelsau " +
    "neunkirchenambrand pleinfeld pommelsbrunn postbauerheng pyrbaum rednitzhembach rosstal " +
    "schnaittach schwaigbeinuernberg schwanstetten schwarzenbruck seubersdorfinderoberpfalz " +
    "speichersdorf stegaurach strullendorf thalmaessing uttenreuth veitsbronn weidenberg " +
    "weisendorf wendelstein wilhermsdorf zapfendorf",
  "VBB":
    "ahrensfelde ammellensee badsaarow bestensee birkenwerder blankenfeldemahlow brieselang " +
    "dallgowdoeberitz eichwalde fehrbellin fredersdorfvogelsdorf glienickenordbahn " +
    "grossbeeren grosskreutzhavel gruenheidemark heidesee hoppegarten karstaedt " +
    "kleinmachnow klosterlehnin kolkwitz leegebruch loewenbergerland michendorf " +
    "muehlenbeckerland neuenhagenbeiberlin niedergoersdorf nuthetal nutheurstromtal " +
    "oberkraemer panketal petershageneggersdorf rangsdorf ruedersdorfbeiberlin schipkau " +
    "schoenefeld schoeneichebeiberlin schoenwaldeglien schorfheide schulzendorf " +
    "schwielowsee stahnsdorf wandlitz woltersdorf wusterhausendosse wustermark zeuthen",
  "saarVV":
    "beckingen bous ensdorf eppelborn freisen gersheim grossrosseln heusweiler " +
    "illingen-neunkirchen kirkel kleinblittersdorf losheimamsee mandelbachtal marpingen " +
    "merchweiler mettlach nalbach namborn nohfelden nonnweiler oberthal perl quierschied " +
    "rehlingensiersburg riegelsberg saarwellingen schiffweiler schmelz schwalbach " +
    "spiesenelversberg tholey ueberherrn wadgassen wallerfangen weiskirchen",
  "HVV":
    "ahlerstedt ammersbek barsbuettel boostedt buechen drochtersen ellerau fredenbeck " +
    "grosshansdorf halstenbek hanstedt harsefeld henstedtulzburg himmelpforten " +
    "hohenlockstedt horneburg horstholstein jesteburg jork neuwulmstorf oststeinbek " +
    "rellingen rosengarten-harburg seevetal stelle tangstedt tostedt trappenkamp trittau " +
    "wentorfbeihamburg",
  "VBN":
    "barnstorf berne bruchhausenvilsen butjadingen doerverden doetlingen ganderkesee " +
    "grasberg grossenkneten hambergen hatten hudeoldb jade kirchlinteln langwedel lemwerder " +
    "lilienthal ottersberg ovelgoenne oyten ritterhude schwanewede stadland stuhr " +
    "thedinghausen wagenfeld wardenburg weyhe worpswede",
  "KVV":
    "badschoenborn bietigheim buehlertal dettenheim durmersheim eggensteinleopoldshafen " +
    "forst grabenneudorf hambruecken huegelsheim karlsbad karlsdorfneuthard kronau " +
    "linkenheimhochstetten malsch marxzell muggensturm oberderdingen oberhausenrheinhausen " +
    "ottersweier pfinztal rheinmuenster sinzheim ubstadtweiher waldbronn walzbachtal " +
    "weingartenbaden",
  "SH-Tarif":
    "ahrensboek altenholz bordesholm flintbek fockbek gettorf groemitz handewitt harrislee " +
    "heikendorf hohenwestedt kronshagen kropp leck malente mittelangeln osterroenfeld " +
    "ratekau scharbeutz schoenbergholstein schoenkirchen stockelsdorf suesel sylt tarp " +
    "timmendorferstrand",
  "NVV":
    "ahnatal allendorfeder bademstal calden edermuende edertal espenau frielendorf " +
    "fuldabrueck fuldatal guxhagen helsa kaufungen lohfelden ludwigsau niederaula niestetal " +
    "schauenburg voehl wabern wehretal willingenupland",
  "VRS":
    "alfter blankenheim eitorf engelskirchen hellenthal kall kuerten lindlar marienheide " +
    "morsbach much nettersheim neunkirchenseelscheid nuembrecht odenthal reichshof " +
    "ruppichteroth swisttal wachtberg weilerswist windeck",
  "naldo":
    "ammerbuch bisingen bodelshausen dettenhausen dettingenandererms dusslingen engstingen " +
    "eningenunterachalm gomaringen kirchentellinsfurt kusterdingen lichtenstein-reutlingen " +
    "ostrach pliezhausen rangendingen sonnenbuehl stjohann wannweil winterlingen",
  "VRR":
    "alpen bedburghau brueggen grefrath huenxe issum kerken kranenburg niederkruechten " +
    "rheurdt rommerskirchen schermbeck schwalmtal sonsbeck uedem wachtendonk weeze",
  "VMS":
    "bobritzschhilbersdorf breitenbrunnerzgebirge burkhardtsdorf callenberg drebach " +
    "fraureuth halsbruecke jahnsdorferzgebirge lichtenau lichtentanne muelsen " +
    "neukirchenerzgebirge raschaumarkersbach reinsdorf sehmatal zschorlau",
  "AVV":
    "aldenhoven gangelt huertgenwald inden kreuzau langerwehe merzenich niederzier " +
    "noervenich roetgen selfkant simmerath titz vettweiss waldfeucht",
  "MDV":
    "borsdorf elsteraue grosspoesna kabelsketal lossatal machern mockrehna neukieritzsch " +
    "nobitz petersberg-saalekreis salzatal schkopau teutschenthal wermsdorf wiedemar",
  "RVV":
    "barbing beratzhausen bernhardswald laaber lappersdorf nittendorf obertraubling " +
    "pentling regenstauf schierling sinzing tegernheim wenzenbach zeitlarn",
  "VOS":
    "ankum badessen badlaer badrothenfelde belm bissendorf bohmte glandorf " +
    "hagenamteutoburgerwald hasbergen hilteramteutoburgerwald ostercappeln wallenhorst",
  "VPE":
    "birkenfeld-enzkreis illingen-enzkreis ispringen kaempfelbach keltern koenigsbachstein " +
    "neuhausen neulingen niefernoeschelbronn remchingen straubenhardt tiefenbronn " +
    "wiernsheim",
  "RVF":
    "boetzingen denzlingen ehrenkirchen gundelfingen ihringen kirchzarten march merzhausen " +
    "muenstertalschwarzwald schallstadt teningen umkirch",
  "AVV (Augsburg)":
    "affing dasing diedorf dinkelscherben kissing langweidamlech meitingen mering poettmes " +
    "untermeitingen zusmarshausen",
  "bodo":
    "argenbuehl baienfurt baindt horgenzell immenstaadambodensee kisslegg " +
    "kressbronnambodensee langenargen meckenbeuren salem uhldingenmuehlhofen",
  "TGO":
    "appenweier friesenheim hohberg kappelrodeck kippenheim neuried-ortenaukreis sasbach " +
    "schutterwald schwanau willstaett",
  "VRB":
    "isenbuettel lehre liebenburg meine meinersen muedenaller ruehen sassenburg schwuelper " +
    "wesendorf",
  "VSN":
    "adelebsen badgrundharz bovenden friedland gleichen kalefeld katlenburglindau " +
    "noertenhardenberg rosdorf staufenberg-goettingen",
  "DING":
    "altenstadt-neuulm dornstadt elchingen ertingen nersingen pfaffenhofenanderroth " +
    "schemmerhofen schwendi warthausen",
  "ZVON":
    "grossschoenau kottmar lohsa neukirchlausitz oderwitz olbersdorf ottendorfokrilla " +
    "sohlandanderspree",
  "VVO":
    "bannewitz klingenberg klipphausen moritzburg nuenchritz weinboehla zeithain",
  "VRM":
    "asbach grafschaft mudersbach neustadtwied ochtendung plaidt",
  "VHB":
    "allensbach gottmadingen hilzingen reichenau rielasingenworblingen",
  "GVH":
    "isernhagen uetze wedemark wennigsendeister",
  "RVL":
    "efringenkirchen grenzachwyhlen schliengen steinen",
  "RNN":
    "bodenheim budenheim nackenheim",
  "VMT":
    "nesseapfelstaedt",
  "VRT":
    "morbach",
};
for (const [key, list] of Object.entries(MUNICIPALITY_NETWORKS)) {
  const samePrice = SAME_PRICE_TOWNS.find((g) => g.info.network === key);
  const network = TOWN_NETWORKS.find((n) => n.name === key) ?? TOWN_NETWORKS.find((n) => n.match === key);
  for (const id of list.split(" ")) {
    if (samePrice) TRANSIT[id] ??= samePrice.info;
    else if (network && !TRANSIT[id]) NETWORK_OF.set(id, network);
  }
}

export type NetworkHint = {
  name: string;
  url: string;
  /** Cheapest and dearest single ticket in the checked cities of this network. */
  singleRange?: [number, number];
};

/** Network info for a town without own prices (undefined if unknown). */
export function networkFor(cityId?: string): NetworkHint | undefined {
  if (!cityId || TRANSIT[cityId]) return undefined;
  const n = NETWORK_OF.get(cityId);
  if (!n) return undefined;
  const prices: number[] = [];
  for (const [id, t] of Object.entries(TRANSIT)) {
    const state = CITY_STATE[id];
    if (t.network === n.match && state && n.states.includes(state) && t.tickets.single) {
      prices.push(t.tickets.single);
    }
  }
  return {
    name: n.name,
    url: n.url,
    singleRange: prices.length ? [Math.min(...prices), Math.max(...prices)] : undefined,
  };
}

export function getTransit(cityId?: string): TransitInfo | undefined {
  return cityId ? TRANSIT[cityId] : undefined;
}

export type TicketOption = {
  id: "single" | "day" | "groupDay";
  count: number; // how many tickets
  total: number; // total price in euros
};

// Compares the ticket options for a number of rides and people.
// Returns the options sorted from cheapest to most expensive.
export function compareTickets(
  info: TransitInfo,
  rides: number,
  people: number
): TicketOption[] {
  const round = (n: number) => Math.round(n * 100) / 100;
  const options: TicketOption[] = [];
  const { single, day, groupDay } = info.tickets;

  if (single !== undefined) {
    const count = rides * people;
    options.push({ id: "single", count, total: round(single * count) });
  }
  if (day !== undefined) {
    options.push({ id: "day", count: people, total: round(day * people) });
  }
  if (groupDay !== undefined && people >= 2 && people <= info.groupSize) {
    options.push({ id: "groupDay", count: 1, total: groupDay });
  }

  return options.sort((a, b) => a.total - b.total);
}
// ---------------------------------------------------------------------
// Route search (wave 9): which network a trip is in, for the price hint
// ---------------------------------------------------------------------

/** Network key of any city: own TRANSIT entry or the mapped town network. */
export function networkKeyOf(cityId: string): { key: string; name: string; url: string } | undefined {
  const own = TRANSIT[cityId];
  if (own) return { key: own.network, name: own.network, url: own.networkUrl };
  const n = NETWORK_OF.get(cityId);
  return n ? { key: n.match, name: n.name, url: n.url } : undefined;
}

export type TripPriceHint =
  | { kind: "sameCity"; network: string; url: string; single?: number }
  | { kind: "sameNetwork"; network: string; url: string; range?: [number, number] }
  | { kind: "crossNetwork"; from?: string; to?: string }
  | { kind: "unknown" };

/**
 * What a ticket A → B roughly costs, only from checked prices:
 * same town = its single ticket; same network = the network's single-ticket
 * range (longer trips cost more, so the link matters); different networks =
 * no fixed price (DB regional ticket or Deutschlandticket).
 */
export function tripPriceHint(fromId: string, toId: string): TripPriceHint {
  const a = networkKeyOf(fromId);
  const b = networkKeyOf(toId);
  if (fromId === toId && a) {
    const single = TRANSIT[fromId]?.tickets.single;
    return { kind: "sameCity", network: a.name, url: a.url, single };
  }
  if (a && b && a.key === b.key) {
    const states = new Set([CITY_STATE[fromId], CITY_STATE[toId]]);
    const prices = Object.entries(TRANSIT)
      .filter(([id, t]) => t.network === a.key && states.has(CITY_STATE[id]) && t.tickets.single)
      .map(([, t]) => t.tickets.single as number);
    return {
      kind: "sameNetwork",
      network: a.name,
      url: a.url,
      range: prices.length ? [Math.min(...prices), Math.max(...prices)] : undefined,
    };
  }
  if (a || b) return { kind: "crossNetwork", from: a?.name, to: b?.name };
  return { kind: "unknown" };
}
