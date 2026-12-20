// Activities, city cards and typical prices per city.
// Same idea as transit.ts: the code exists once, each city is only data.

type Text = { de: string; en: string };

export type ActivityCategory =
  | "museum"
  | "view"
  | "nature"
  | "landmark"
  | "zoo"
  | "market"
  | "cinema"
  | "tour"
  | "sport"
  | "christmas"
  | "pool"
  | "nightlife"
  | "fun";

export type Activity = {
  id: string;
  name: string;
  category: ActivityCategory;
  price: number | null;  // adult price in euros, 0 = free, null = unknown (see website)
  priceMax?: number;     // for price ranges, e.g. cinema €10–16
  priceFrom?: boolean;   // true = "from" price (varies by day or ticket)
  desc: Text;
  url?: string;          // official website
  cardDiscount?: number; // discount with the city card, e.g. 0.2 = 20 %
  hours?: Text;          // opening hours, only when sure (else "see website")
};

export type CityCard = {
  name: string;
  url: string;
  oneDay: number;          // price for 1 day, 1 person
  includesTransit: boolean;
};

export type TypicalPrice = {
  label: Text;
  min: number;
  max: number;
};

export type CityActivities = {
  validFrom: string; // when the prices were checked
  activities: Activity[];
  card?: CityCard;
  typicalPrices: TypicalPrice[];
};

export const ACTIVITIES: Record<string, CityActivities> = {
  frankfurt: {
    validFrom: "2026-11-03",
    activities: [
      {
        id: "main-tower",
        name: "Main Tower",
        category: "view",
        price: 9,
        desc: {
          de: "Aussichtsplattform in 200 m Höhe mit Blick über die Skyline.",
          en: "Viewing platform at 200 m with a view over the skyline.",
        },
        url: "https://www.maintower.de",
        cardDiscount: 0.2, // TODO: verify Frankfurt Card discount
      },
      {
        id: "staedel",
        name: "Städel Museum",
        category: "museum",
        price: 17,
        priceFrom: true,
        desc: {
          de: "Eines der wichtigsten Kunstmuseen Deutschlands, 700 Jahre Kunstgeschichte.",
          en: "One of Germany's most important art museums, 700 years of art history.",
        },
        url: "https://www.staedelmuseum.de",
        cardDiscount: 0.2, // TODO: verify Frankfurt Card discount
      },
      {
        id: "zoo",
        name: "Zoo Frankfurt",
        category: "zoo",
        price: 13, // TODO: verify on zoo-frankfurt.de
        desc: {
          de: "Einer der ältesten Zoos Deutschlands, mitten in der Stadt.",
          en: "One of Germany's oldest zoos, right in the city.",
        },
        url: "https://www.zoo-frankfurt.de",
        cardDiscount: 0.2, // TODO: verify Frankfurt Card discount
      },
      {
        id: "cinestar-metropolis",
        name: "CineStar Metropolis",
        category: "cinema",
        price: 10, // TODO: verify, estimate for a normal evening ticket
        priceMax: 16,
        desc: {
          de: "Großkino mit IMAX an der Eschenheimer Anlage, auch Filme in Originalversion.",
          en: "Large cinema with IMAX at Eschenheimer Anlage, also films in original version.",
        },
        url: "https://www.cinestar.de/kino-frankfurt-main-metropolis",
      },
      {
        id: "primus-linie",
        name: "Primus-Linie",
        category: "tour",
        price: null, // TODO: add price from primus-linie.de
        desc: {
          de: "Schiffsrundfahrt auf dem Main an der Skyline vorbei, 50 oder 100 Minuten.",
          en: "Boat tour on the river Main past the skyline, 50 or 100 minutes.",
        },
        url: "https://www.primus-linie.de",
      },
      {
        id: "boulderwelt",
        name: "Boulderwelt Frankfurt",
        category: "sport",
        price: null, // TODO: add price
        desc: {
          de: "Große Boulderhalle, Kletterschuhe kann man ausleihen.",
          en: "Large bouldering gym, climbing shoes for rent.",
        },
      },
      {
        id: "roemerberg",
        name: "Römerberg",
        category: "landmark",
        price: 0,
        desc: {
          de: "Historischer Platz mit dem Rathaus Römer und der neuen Altstadt.",
          en: "Historic square with the Römer town hall and the new old town.",
        },
      },
      {
        id: "eiserner-steg",
        name: "Eiserner Steg",
        category: "view",
        price: 0,
        desc: {
          de: "Fußgängerbrücke über den Main mit dem bekanntesten Skyline-Blick.",
          en: "Footbridge over the river Main with the most famous skyline view.",
        },
      },
      {
        id: "kleinmarkthalle",
        name: "Kleinmarkthalle",
        category: "market",
        price: 0,
        desc: {
          de: "Markthalle mit regionalen Spezialitäten, Eintritt frei.",
          en: "Indoor market with regional specialities, free entry.",
        },
      },
      {
        id: "mainufer",
        name: "Mainufer",
        category: "nature",
        price: 0,
        desc: {
          de: "Spaziergang am Fluss entlang des Museumsufers.",
          en: "Riverside walk along the museum embankment.",
        },
      },
    ],
    card: {
      name: "Frankfurt Card",
      url: "https://www.frankfurt-tourismus.de",
      oneDay: 13, // TODO: verify, source says "from €13"
      includesTransit: true,
    },
    typicalPrices: [
      // TODO: these are estimates, check them in a few places
      { label: { de: "Apfelwein (0,3 l)", en: "Apple wine (0.3 l)" }, min: 3, max: 4 },
      { label: { de: "Bier (0,5 l)", en: "Beer (0.5 l)" }, min: 4.5, max: 6 },
      { label: { de: "Cappuccino", en: "Cappuccino" }, min: 3.5, max: 4.5 },
      { label: { de: "Döner", en: "Döner kebab" }, min: 7, max: 9 },
      { label: { de: "Kinoticket", en: "Cinema ticket" }, min: 10, max: 16 },
    ],
     },
    berlin: {
    validFrom: "2026-11-03",
    activities: [
      {
        id: "reichstag",
        name: "Reichstag",
        category: "view",
        price: 0,
        desc: {
          de: "Glaskuppel mit Blick über Berlin. Kostenlos, aber vorher online anmelden.",
          en: "Glass dome with a view over Berlin. Free, but register online in advance.",
        },
        url: "https://www.bundestag.de/besuche",
      },
      {
        id: "fernsehturm",
        name: "Berliner Fernsehturm",
        category: "view",
        price: 30.5, // TODO: verify, price from Sept 2025
        priceFrom: true,
        desc: {
          de: "Aussichtsetage in 203 m Höhe, das höchste Gebäude Deutschlands.",
          en: "Viewing floor at 203 m in Germany's tallest building.",
        },
        url: "https://tv-turm.de",
      },
      {
        id: "zoo-berlin",
        name: "Zoo Berlin",
        category: "zoo",
        price: 16, // price depends on the day
        priceMax: 25,
        desc: {
          de: "Ältester Zoo Deutschlands, mitten in der City West.",
          en: "Germany's oldest zoo, in the middle of City West.",
        },
        url: "https://www.zoo-berlin.de",
      },
      {
        id: "brandenburger-tor",
        name: "Brandenburger Tor",
        category: "landmark",
        price: 0,
        desc: {
          de: "Das bekannteste Wahrzeichen Berlins am Pariser Platz.",
          en: "Berlin's most famous landmark at Pariser Platz.",
        },
      },
      {
        id: "east-side-gallery",
        name: "East Side Gallery",
        category: "landmark",
        price: 0,
        desc: {
          de: "1,3 km bemalte Berliner Mauer an der Spree.",
          en: "1.3 km of painted Berlin Wall along the river Spree.",
        },
      },
      {
        id: "mauer-gedenkstaette",
        name: "Gedenkstätte Berliner Mauer",
        category: "museum",
        price: 0,
        desc: {
          de: "Original-Grenzstreifen an der Bernauer Straße, Eintritt frei.",
          en: "Original border strip at Bernauer Straße, free entry.",
        },
      },
      {
        id: "tiergarten",
        name: "Tiergarten",
        category: "nature",
        price: 0,
        desc: {
          de: "Großer Stadtpark zwischen Brandenburger Tor und Zoo.",
          en: "Large city park between the Brandenburg Gate and the zoo.",
        },
      },
    ],
    typicalPrices: [],
  },
  munich: {
    validFrom: "2026-11-03",
    activities: [
      {
        id: "deutsches-museum",
        name: "Deutsches Museum",
        category: "museum",
        price: 16,
        desc: {
          de: "Eines der größten Technikmuseen der Welt.",
          en: "One of the world's largest science and technology museums.",
        },
        url: "https://www.deutsches-museum.de",
      },
      {
        id: "alte-pinakothek",
        name: "Alte Pinakothek",
        category: "museum",
        price: null, // TODO: add normal price
        desc: {
          de: "Alte Meister von Dürer bis Rubens. Sonntags nur 1 € Eintritt, unter 18 frei.",
          en: "Old masters from Dürer to Rubens. Only €1 on Sundays, free under 18.",
        },
        url: "https://www.pinakothek.de",
      },
      {
        id: "ns-dokuzentrum",
        name: "NS-Dokumentationszentrum",
        category: "museum",
        price: 0,
        desc: {
          de: "Geschichte Münchens im Nationalsozialismus, Eintritt frei.",
          en: "Munich's history under National Socialism, free entry.",
        },
      },
      {
        id: "englischer-garten",
        name: "Englischer Garten",
        category: "nature",
        price: 0,
        desc: {
          de: "Riesiger Stadtpark mit Biergärten und den Eisbach-Surfern.",
          en: "Huge city park with beer gardens and the Eisbach surfers.",
        },
      },
      {
        id: "marienplatz",
        name: "Marienplatz",
        category: "landmark",
        price: 0,
        desc: {
          de: "Zentraler Platz mit dem Neuen Rathaus und dem Glockenspiel.",
          en: "Central square with the New Town Hall and the Glockenspiel.",
        },
      },
      {
        id: "viktualienmarkt",
        name: "Viktualienmarkt",
        category: "market",
        price: 0,
        desc: {
          de: "Bekanntester Markt Münchens, direkt neben dem Marienplatz.",
          en: "Munich's best-known market, right next to Marienplatz.",
        },
      },
    ],
    typicalPrices: [],
  },
  hamburg: {
    validFrom: "2026-11-03",
    activities: [
      {
        id: "miniatur-wunderland",
        name: "Miniatur Wunderland",
        category: "museum",
        price: 22,
        desc: {
          de: "Größte Modelleisenbahn der Welt in der Speicherstadt.",
          en: "The world's largest model railway, in the Speicherstadt.",
        },
        url: "https://www.miniatur-wunderland.de",
      },
      {
        id: "faehre-62",
        name: "Hafenfähre 62",
        category: "tour",
        price: 4.1,
        desc: {
          de: "Günstige Hafenrundfahrt: mit dem normalen HVV-Ticket von den Landungsbrücken nach Finkenwerder, vorbei an Docks und Elbstrand.",
          en: "Budget harbour tour: with a normal HVV ticket from Landungsbrücken to Finkenwerder, past docks and the Elbe beach.",
        },
        url: "https://www.hamburg-travel.com/discover-hamburg/information/getting-around-hamburg/harbour-ferries/",
      },
      {
        id: "elbphilharmonie-plaza",
        name: "Elbphilharmonie Plaza",
        category: "view",
        price: 0, // TODO: verify, online booking may cost a fee
        desc: {
          de: "Aussichtsplattform in 37 m Höhe mit Blick über Hafen und Stadt.",
          en: "Viewing platform at 37 m with a view over the harbour and city.",
        },
        url: "https://www.elbphilharmonie.de",
      },
      {
        id: "speicherstadt",
        name: "Speicherstadt",
        category: "landmark",
        price: 0,
        desc: {
          de: "Historisches Lagerhausviertel, UNESCO-Welterbe.",
          en: "Historic warehouse district, UNESCO World Heritage Site.",
        },
      },
      {
        id: "fischmarkt",
        name: "Fischmarkt",
        category: "market",
        price: 0,
        desc: {
          de: "Kult-Markt am Sonntagmorgen in Altona, direkt an der Elbe.",
          en: "Cult market on Sunday mornings in Altona, right on the Elbe.",
        },
      },
      {
        id: "planten-un-blomen",
        name: "Planten un Blomen",
        category: "nature",
        price: 0,
        desc: {
          de: "Stadtpark mit Gärten und Wasserlichtspielen im Sommer.",
          en: "City park with gardens and water light shows in summer.",
        },
      },
    ],
    typicalPrices: [],
  },
  cologne: {
    validFrom: "2026-11-03",
    activities: [
      {
        id: "koelner-dom",
        name: "Kölner Dom",
        category: "landmark",
        price: 12, // TODO: verify on koelner-dom.de
        desc: {
          de: "Seit 1. Juli 2026 kostet die Besichtigung Eintritt. Gottesdienst und Gebet bleiben frei.",
          en: "Since 1 July 2026, sightseeing costs an entry fee. Worship and prayer stay free.",
        },
        url: "https://www.koelner-dom.de",
      },
      {
        id: "schokoladenmuseum",
        name: "Schokoladenmuseum",
        category: "museum",
        price: null, // TODO: add price
        desc: {
          de: "Alles über Schokolade, mit Schokoladenbrunnen, direkt am Rhein.",
          en: "All about chocolate, with a chocolate fountain, right on the Rhine.",
        },
        url: "https://www.schokoladenmuseum.de",
      },
      {
        id: "koelner-zoo",
        name: "Kölner Zoo",
        category: "zoo",
        price: 23,
        desc: {
          de: "Großer Zoo mit Aquarium im Stadtteil Riehl.",
          en: "Large zoo with aquarium in the Riehl district.",
        },
        url: "https://www.koelnerzoo.de",
      },
      {
        id: "hohenzollernbruecke",
        name: "Hohenzollernbrücke",
        category: "view",
        price: 0,
        desc: {
          de: "Brücke mit Liebesschlössern und dem klassischen Blick auf den Dom.",
          en: "Bridge with love locks and the classic view of the cathedral.",
        },
      },
      {
        id: "rheinpark",
        name: "Rheinpark",
        category: "nature",
        price: 0,
        desc: {
          de: "Park am rechten Rheinufer mit Blick auf die Altstadt.",
          en: "Park on the right bank of the Rhine with a view of the old town.",
        },
      },
    ],
    typicalPrices: [],
  }, 
};

// Extra places per city, added to the main list by getActivities.
const ALWAYS = { de: "Immer zugänglich (draußen)", en: "Always open (outdoors)" };

const EXTRA: Record<string, Activity[]> = {   
  // Sights for the 10 cities that had none (10 Dec 2026). price null = entry
  // fee, see the website. hours only for places that are always open.
  braunschweig: [
    { id: "burgplatz-bs", name: "Burgplatz & Braunschweiger Löwe", category: "landmark", price: 0, hours: ALWAYS,
      desc: { de: "Historischer Platz mit Burg Dankwarderode, Dom und dem Löwen Heinrichs des Löwen.", en: "Historic square with Dankwarderode Castle, the cathedral and Henry the Lion's lion." } },
    { id: "dom-bs", name: "Braunschweiger Dom", category: "landmark", price: 0,
      desc: { de: "Romanischer Dom mit dem Grab Heinrichs des Löwen.", en: "Romanesque cathedral with the tomb of Henry the Lion." } },
    { id: "haum", name: "Herzog Anton Ulrich-Museum", category: "museum", price: null, url: "https://3landesmuseen-braunschweig.de",
      desc: { de: "Kunstmuseum mit Werken von Rembrandt, Rubens und Vermeer.", en: "Art museum with works by Rembrandt, Rubens and Vermeer." } },
    { id: "happy-rizzi-house", name: "Happy Rizzi House", category: "landmark", price: 0, hours: ALWAYS,
      desc: { de: "Knallbuntes Pop-Art-Haus von James Rizzi, von außen anzusehen.", en: "Bright pop-art building by James Rizzi, to see from outside." } },
  ],
  chemnitz: [
    { id: "karl-marx-monument", name: "Karl-Marx-Monument", category: "landmark", price: 0, hours: ALWAYS,
      desc: { de: "Der riesige Marx-Kopf, das bekannteste Fotomotiv der Stadt.", en: "The giant Marx head, the city's best-known photo spot." } },
    { id: "schlossteich-chemnitz", name: "Schloßteich", category: "nature", price: 0, hours: ALWAYS,
      desc: { de: "Park mit Teich nahe der Innenstadt, im Sommer mit Bootsverleih.", en: "Park with a pond near the centre, boat hire in summer." } },
    { id: "industriemuseum-chemnitz", name: "Sächsisches Industriemuseum", category: "museum", price: null,
      desc: { de: "Industriegeschichte Sachsens in einer alten Gießerei.", en: "Saxony's industrial history in an old foundry." } },
    { id: "smac", name: "smac – Archäologiemuseum", category: "museum", price: null, url: "https://www.smac.sachsen.de",
      desc: { de: "Staatliches Museum für Archäologie im früheren Kaufhaus Schocken.", en: "State archaeology museum in the former Schocken department store." } },
  ],
  gelsenkirchen: [
    { id: "zoom-erlebniswelt", name: "ZOOM Erlebniswelt", category: "zoo", price: null, url: "https://www.zoom-erlebniswelt.de",
      desc: { de: "Großer Zoo mit den Welten Alaska, Afrika und Asien.", en: "Large zoo with Alaska, Africa and Asia worlds." } },
    { id: "nordsternpark", name: "Nordsternpark", category: "nature", price: 0, hours: ALWAYS,
      desc: { de: "Park auf einer alten Zeche mit Herkules-Statue auf dem Förderturm.", en: "Park on a former coal mine with the Hercules statue on the tower." } },
    { id: "halde-rungenberg", name: "Halde Rungenberg", category: "view", price: 0, hours: ALWAYS,
      desc: { de: "Haldengipfel mit Blick übers Ruhrgebiet, nachts beleuchtet.", en: "Spoil-tip summit with views over the Ruhr, lit up at night." } },
    { id: "schloss-berge", name: "Schloss Berge & Park", category: "nature", price: 0,
      desc: { de: "Wasserschloss mit Park und See zum Spazierengehen.", en: "Moated castle with a park and lake for walks." } },
  ],
  hagen: [
    { id: "freilichtmuseum-hagen", name: "LWL-Freilichtmuseum Hagen", category: "museum", price: null,
      desc: { de: "Freilichtmuseum mit alten Handwerksbetrieben im Mäckingerbachtal (meist nur Saison).", en: "Open-air museum of old crafts in a valley (mostly seasonal)." } },
    { id: "osthaus-museum", name: "Osthaus Museum", category: "museum", price: null,
      desc: { de: "Kunstmuseum, Teil des Kunstquartiers Hagen.", en: "Art museum, part of Hagen's art quarter." } },
    { id: "hengsteysee", name: "Hengsteysee", category: "nature", price: 0, hours: ALWAYS,
      desc: { de: "Ruhrstausee mit Rad- und Wanderweg rundherum.", en: "Ruhr reservoir with a cycling and walking path around it." } },
  ],
  halle: [
    { id: "marktplatz-halle", name: "Marktplatz & Roter Turm", category: "landmark", price: 0, hours: ALWAYS,
      desc: { de: "Großer Markt mit dem Roten Turm, der Marktkirche und dem Händel-Denkmal.", en: "Large square with the Red Tower, the market church and the Handel monument." } },
    { id: "haendel-haus", name: "Händel-Haus", category: "museum", price: null, url: "https://haendelhaus.de",
      desc: { de: "Geburtshaus von Georg Friedrich Händel mit Musikmuseum.", en: "Birthplace of George Frideric Handel with a music museum." } },
    { id: "landesmuseum-vorgeschichte", name: "Landesmuseum für Vorgeschichte", category: "museum", price: null, url: "https://www.landesmuseum-vorgeschichte.de",
      desc: { de: "Hier liegt die Himmelsscheibe von Nebra.", en: "Home of the Nebra sky disc." } },
    { id: "peissnitzinsel", name: "Peißnitzinsel", category: "nature", price: 0, hours: ALWAYS,
      desc: { de: "Grüne Insel in der Saale, beliebt zum Spazieren und Radeln.", en: "Green island in the Saale, popular for walks and cycling." } },
  ],
  krefeld: [
    { id: "burg-linn", name: "Burg Linn", category: "museum", price: null,
      desc: { de: "Mittelalterliche Wasserburg mit Museum im Ortsteil Linn.", en: "Medieval moated castle with a museum in the Linn district." } },
    { id: "zoo-krefeld", name: "Krefelder Zoo", category: "zoo", price: null, url: "https://www.zookrefeld.de",
      desc: { de: "Zoo im Stadtteil Bockum mit Schmetterlingsdschungel.", en: "Zoo in the Bockum district with a butterfly jungle." } },
    { id: "haus-lange-esters", name: "Haus Lange & Haus Esters", category: "museum", price: null,
      desc: { de: "Zwei Villen von Mies van der Rohe, heute Ausstellungshäuser.", en: "Two villas by Mies van der Rohe, now exhibition spaces." } },
    { id: "stadtwald-krefeld", name: "Stadtwald", category: "nature", price: 0, hours: ALWAYS,
      desc: { de: "Großer Stadtwald mit Weiher und Wegen.", en: "Large city forest with a pond and paths." } },
  ],
  magdeburg: [
    { id: "dom-magdeburg", name: "Magdeburger Dom", category: "landmark", price: 0,
      desc: { de: "Ältester gotischer Dom Deutschlands, Grab Kaiser Ottos I.", en: "Germany's oldest Gothic cathedral, tomb of Emperor Otto I." } },
    { id: "gruene-zitadelle", name: "Grüne Zitadelle", category: "landmark", price: 0, hours: ALWAYS,
      desc: { de: "Rosa Hundertwasser-Haus. Von außen frei, Führungen kosten.", en: "Pink Hundertwasser building. Free from outside, tours cost extra." } },
    { id: "elbauenpark", name: "Elbauenpark & Jahrtausendturm", category: "nature", price: null,
      desc: { de: "Park mit dem hölzernen Jahrtausendturm (Wissenschaftsmuseum).", en: "Park with the wooden Millennium Tower (science museum)." } },
    { id: "wasserstrassenkreuz", name: "Wasserstraßenkreuz", category: "landmark", price: 0, hours: ALWAYS,
      desc: { de: "Kanalbrücke: Schiffe fahren über die Elbe.", en: "Canal bridge: ships cross over the Elbe." } },
  ],
  moenchengladbach: [
    { id: "museum-abteiberg", name: "Museum Abteiberg", category: "museum", price: null, url: "https://museum-abteiberg.de",
      desc: { de: "Moderne Kunst in einem berühmten Museumsbau von Hans Hollein.", en: "Modern art in a famous museum building by Hans Hollein." } },
    { id: "schloss-rheydt", name: "Schloss Rheydt", category: "museum", price: null,
      desc: { de: "Renaissance-Wasserschloss mit Museum und Park.", en: "Renaissance moated castle with a museum and park." } },
    { id: "bunter-garten", name: "Bunter Garten", category: "nature", price: 0,
      desc: { de: "Großer Stadtpark mit Botanischem Garten.", en: "Large city park with a botanical garden." } },
  ],
  oberhausen: [
    { id: "gasometer-oberhausen", name: "Gasometer Oberhausen", category: "museum", price: null, url: "https://www.gasometer.de",
      desc: { de: "117 m hoher Gasspeicher mit großen Ausstellungen und Dachblick.", en: "117 m gas holder with big exhibitions and a rooftop view." } },
    { id: "kaisergarten", name: "Kaisergarten & Tiergehege", category: "nature", price: 0,
      desc: { de: "Park am Schloss Oberhausen mit kleinem Tiergehege.", en: "Park at Oberhausen Castle with a small animal enclosure." } },
    { id: "slinky-springs", name: "Slinky Springs to Fame", category: "landmark", price: 0, hours: ALWAYS,
      desc: { de: "Bunte Spiral-Fußgängerbrücke über den Rhein-Herne-Kanal.", en: "Colourful spiral footbridge over the Rhine-Herne Canal." } },
    { id: "sea-life-oberhausen", name: "SEA LIFE Oberhausen", category: "zoo", price: null,
      desc: { de: "Aquarium an der Neuen Mitte.", en: "Aquarium at the Neue Mitte." } },
  ],
  saarbruecken: [
    { id: "st-johanner-markt", name: "St. Johanner Markt", category: "landmark", price: 0, hours: ALWAYS,
      desc: { de: "Altstadtplatz mit Brunnen, Cafés und Kneipen.", en: "Old town square with a fountain, cafés and bars." } },
    { id: "ludwigskirche", name: "Ludwigskirche", category: "landmark", price: 0,
      desc: { de: "Barockkirche am Ludwigsplatz, Wahrzeichen der Stadt.", en: "Baroque church on Ludwigsplatz, the city's landmark." } },
    { id: "saarbruecker-schloss", name: "Saarbrücker Schloss", category: "landmark", price: 0, hours: ALWAYS,
      desc: { de: "Schloss mit Schlossplatz und Blick über die Saar.", en: "Palace with its square and a view over the Saar." } },
    { id: "deutsch-franzoesischer-garten", name: "Deutsch-Französischer Garten", category: "nature", price: null,
      desc: { de: "Großer Park an der Grenze mit Gondelbahn und Gärten.", en: "Large park on the border with a cable car and gardens." } },
  ],
  
  wuppertal: [
    { id: "schwebebahn", name: "Schwebebahn", category: "tour", price: 3.8,
      desc: { de: "Weltberühmte Schwebebahn, fährt mit dem normalen VRR-Ticket.", en: "World-famous suspension railway, runs with a normal VRR ticket." } },
  ],
  bielefeld: [
    { id: "sparrenburg", name: "Sparrenburg", category: "view", price: 0,
      desc: { de: "Burg über der Stadt. Gelände frei, der Turm kostet extra.", en: "Castle above the city. Grounds free, the tower costs extra." } },
  ],
  bonn: [
    { id: "beethoven-haus", name: "Beethoven-Haus", category: "museum", price: null,
      desc: { de: "Geburtshaus von Ludwig van Beethoven.", en: "Birthplace of Ludwig van Beethoven." } },
    { id: "rheinaue", name: "Rheinaue", category: "nature", price: 0,
      desc: { de: "Großer Park am Rhein.", en: "Large park on the Rhine." } },
  ],
  muenster: [
    { id: "prinzipalmarkt", name: "Prinzipalmarkt", category: "landmark", price: 0,
      desc: { de: "Historische Giebelhäuser und Rathaus des Westfälischen Friedens.", en: "Historic gabled houses and the town hall of the Peace of Westphalia." } },
    { id: "aasee", name: "Aasee", category: "nature", price: 0,
      desc: { de: "See mitten in der Stadt mit Rundweg.", en: "Lake in the middle of the city with a walking loop." } },
  ],
  mannheim: [
    { id: "wasserturm", name: "Wasserturm", category: "landmark", price: 0,
      desc: { de: "Wahrzeichen der Stadt mit Jugendstil-Anlage.", en: "The city's landmark with Art Nouveau gardens." } },
    { id: "luisenpark", name: "Luisenpark", category: "nature", price: null,
      desc: { de: "Großer Park mit Gondoletta-Booten und Unterwasserwelt.", en: "Large park with Gondoletta boats and an aquarium." } },
  ],
  karlsruhe: [
    { id: "schlossgarten", name: "Schloss & Schlossgarten", category: "nature", price: 0,
      desc: { de: "Barockschloss, von dem die Straßen fächerförmig ausgehen. Park frei.", en: "Baroque palace from which the streets fan out. Park free." } },
  ],
  augsburg: [
    { id: "fuggerei", name: "Fuggerei", category: "landmark", price: null,
      desc: { de: "Älteste Sozialsiedlung der Welt, seit 1521.", en: "The world's oldest social housing complex, since 1521." } },
    { id: "rathausplatz-augsburg", name: "Rathausplatz", category: "landmark", price: 0,
      desc: { de: "Renaissance-Rathaus mit dem Goldenen Saal.", en: "Renaissance town hall with the Golden Hall." } },
  ],
  freiburg: [
    { id: "freiburger-muenster", name: "Freiburger Münster", category: "landmark", price: 0,
      desc: { de: "Gotisches Münster mit Markt auf dem Münsterplatz.", en: "Gothic minster with a market on the square." } },
    { id: "schlossberg", name: "Schlossberg", category: "view", price: 0,
      desc: { de: "Aussichtsberg direkt an der Altstadt.", en: "Hill with a view right next to the old town." } },
  ],
  luebeck: [
    { id: "holstentor", name: "Holstentor", category: "landmark", price: 0,
      desc: { de: "Wahrzeichen der Hansestadt. Von außen frei, das Museum kostet Eintritt.", en: "The Hanseatic city's landmark. Free from outside, the museum charges entry." } },
  ],
  rostock: [
    { id: "warnemuende", name: "Warnemünde", category: "nature", price: 0,
      desc: { de: "Breiter Ostseestrand mit Leuchtturm, per S-Bahn erreichbar.", en: "Wide Baltic Sea beach with a lighthouse, reachable by S-Bahn." } },
  ],
  potsdam: [
    { id: "park-sanssouci", name: "Park Sanssouci", category: "nature", price: 0,
      desc: { de: "UNESCO-Welterbe. Park frei, die Schlösser kosten Eintritt.", en: "UNESCO World Heritage Site. Park free, the palaces charge entry." } },
    { id: "hollaendisches-viertel", name: "Holländisches Viertel", category: "landmark", price: 0,
      desc: { de: "Backsteinhäuser mit Cafés und Läden.", en: "Brick houses with cafés and shops." } },
  ],
  erfurt: [
    { id: "kraemerbruecke", name: "Krämerbrücke", category: "landmark", price: 0,
      desc: { de: "Längste bebaute und bewohnte Brücke Europas.", en: "Europe's longest bridge lined with inhabited houses." } },
    { id: "domplatz-erfurt", name: "Domplatz", category: "landmark", price: 0,
      desc: { de: "Großer Platz vor Dom und Severikirche.", en: "Large square in front of the cathedral and St. Severus." } },
  ],
  aachen: [
    { id: "aachener-dom", name: "Aachener Dom", category: "landmark", price: 0,
      desc: { de: "UNESCO-Welterbe, Krönungskirche der deutschen Könige.", en: "UNESCO World Heritage Site, coronation church of German kings." } },
    { id: "elisenbrunnen", name: "Elisenbrunnen", category: "landmark", price: 0,
      desc: { de: "Trinkbrunnen mit warmem Thermalwasser.", en: "Drinking fountain with warm thermal water." } },
  ],
  kiel: [
    { id: "kiellinie", name: "Kiellinie", category: "nature", price: 0,
      desc: { de: "Promenade an der Förde mit Blick auf große Schiffe.", en: "Waterfront promenade with views of large ships." } },
  ],  
  
  dortmund: [
    { id: "fussballmuseum", name: "Deutsches Fußballmuseum", category: "museum", price: null,
      desc: { de: "Nationales Fußballmuseum direkt am Hauptbahnhof.", en: "National football museum right by the main station." } },
    { id: "phoenix-see", name: "Phoenix-See", category: "nature", price: 0,
      desc: { de: "See auf einem ehemaligen Stahlwerksgelände mit Rundweg.", en: "Lake on a former steelworks site with a walking loop." } },
  ],
  essen: [
    { id: "zollverein", name: "Zeche Zollverein", category: "landmark", price: 0,
      desc: { de: "UNESCO-Welterbe. Gelände frei, Museen kosten Eintritt.", en: "UNESCO World Heritage Site. Grounds free, museums charge entry." } },
    { id: "baldeneysee", name: "Baldeneysee", category: "nature", price: 0,
      desc: { de: "Größter See im Ruhrgebiet, mit Rad- und Wanderweg.", en: "Largest lake in the Ruhr area, with cycling and walking paths." } },
  ],
  duisburg: [
    { id: "landschaftspark", name: "Landschaftspark Duisburg-Nord", category: "landmark", price: 0,
      desc: { de: "Altes Hüttenwerk als Park, abends beleuchtet. Eintritt frei.", en: "Former ironworks turned park, lit up at night. Free entry." } },
    { id: "innenhafen", name: "Innenhafen", category: "landmark", price: 0,
      desc: { de: "Alter Hafen mit Restaurants und Museen.", en: "Old harbour with restaurants and museums." } },
  ],
  bochum: [
    { id: "bergbau-museum", name: "Deutsches Bergbau-Museum", category: "museum", price: null,
      desc: { de: "Eines der größten Bergbaumuseen der Welt, mit Schaubergwerk.", en: "One of the world's largest mining museums, with a demonstration mine." } },
    { id: "bermudadreieck", name: "Bermuda3eck", category: "nightlife", price: null,
      desc: { de: "Kneipenviertel in der Innenstadt.", en: "Pub district in the city centre." } },
  ],
  wiesbaden: [
    { id: "kurhaus", name: "Kurhaus", category: "landmark", price: 0,
      desc: { de: "Prachtbau mit Kurpark und Casino.", en: "Grand building with spa park and casino." } },
    { id: "neroberg", name: "Neroberg", category: "view", price: 0,
      desc: { de: "Hausberg mit Blick über die Stadt. Die Bergbahn kostet extra.", en: "Hill with a view over the city. The funicular costs extra." } },
  ],
  mainz: [
    { id: "mainzer-dom", name: "Mainzer Dom", category: "landmark", price: 0,
      desc: { de: "Über 1000 Jahre alter Dom in der Altstadt.", en: "Cathedral over 1,000 years old in the old town." } },
    { id: "gutenberg-museum", name: "Gutenberg-Museum", category: "museum", price: null,
      desc: { de: "Museum der Druckkunst mit Gutenberg-Bibeln.", en: "Museum of printing with Gutenberg Bibles." } },
    { id: "rheinufer-mainz", name: "Rheinufer", category: "nature", price: 0,
      desc: { de: "Promenade am Rhein in der Innenstadt.", en: "Riverside promenade in the city centre." } },
  ],
  darmstadt: [
    { id: "mathildenhoehe", name: "Mathildenhöhe", category: "landmark", price: 0,
      desc: { de: "UNESCO-Welterbe mit Jugendstil-Bauten und Hochzeitsturm.", en: "UNESCO World Heritage Site with Art Nouveau buildings and the Wedding Tower." } },
    { id: "herrngarten", name: "Herrngarten", category: "nature", price: 0,
      desc: { de: "Ältester Park der Stadt, direkt in der Innenstadt.", en: "The city's oldest park, right in the centre." } },
  ],
  leipzig: [
    { id: "voelkerschlachtdenkmal", name: "Völkerschlachtdenkmal", category: "view", price: null,
      desc: { de: "Riesiges Denkmal mit Aussichtsplattform.", en: "Huge monument with a viewing platform." } },
    { id: "thomaskirche", name: "Thomaskirche", category: "landmark", price: 0,
      desc: { de: "Wirkungsstätte von Johann Sebastian Bach.", en: "Where Johann Sebastian Bach worked." } },
    { id: "zoo-leipzig", name: "Zoo Leipzig", category: "zoo", price: null,
      desc: { de: "Großer Zoo mit Tropenhalle Gondwanaland.", en: "Large zoo with the Gondwanaland tropical hall." } },
    { id: "karl-heine-kanal", name: "Karl-Heine-Kanal", category: "nature", price: 0,
      desc: { de: "Kanal in Plagwitz, schön zum Spazieren oder Paddeln.", en: "Canal in Plagwitz, nice for walking or paddling." } },
  ],
  dresden: [
    { id: "frauenkirche", name: "Frauenkirche", category: "landmark", price: 0,
      desc: { de: "Wiederaufgebaute Barockkirche. Eintritt frei, die Kuppel kostet extra.", en: "Rebuilt baroque church. Free entry, the dome costs extra." } },
    { id: "zwinger", name: "Zwinger", category: "landmark", price: 0,
      desc: { de: "Barocker Palast. Innenhof frei, Museen kosten Eintritt.", en: "Baroque palace. Courtyard free, museums charge entry." } },
    { id: "bruehlsche-terrasse", name: "Brühlsche Terrasse", category: "view", price: 0,
      desc: { de: "Der „Balkon Europas“ hoch über der Elbe.", en: "The \"Balcony of Europe\" high above the Elbe." } },
    { id: "striezelmarkt", name: "Striezelmarkt", category: "christmas", price: 0,
      desc: { de: "Einer der ältesten Weihnachtsmärkte Deutschlands.", en: "One of Germany's oldest Christmas markets." } }, // TODO: add 2026 dates
  ],
  bremen: [
    { id: "marktplatz-bremen", name: "Marktplatz mit Roland", category: "landmark", price: 0,
      desc: { de: "UNESCO-Welterbe: Rathaus und Roland-Statue.", en: "UNESCO World Heritage Site: town hall and Roland statue." } },
    { id: "schnoor", name: "Schnoor", category: "landmark", price: 0,
      desc: { de: "Ältestes Viertel mit winzigen Gassen.", en: "Oldest quarter with tiny alleys." } },
    { id: "boettcherstrasse", name: "Böttcherstraße", category: "landmark", price: 0,
      desc: { de: "Kurze Straße mit Backsteinarchitektur und Glockenspiel.", en: "Short street with brick architecture and a glockenspiel." } },
    { id: "schlachte", name: "Schlachte", category: "nightlife", price: null,
      desc: { de: "Weserpromenade mit Bars und Biergärten.", en: "Weser promenade with bars and beer gardens." } },
  ],
  hanover: [
    { id: "herrenhaeuser-gaerten", name: "Herrenhäuser Gärten", category: "nature", price: null,
      desc: { de: "Barocke Gartenanlage, eine der schönsten Europas.", en: "Baroque gardens, among the most beautiful in Europe." } },
    { id: "maschsee", name: "Maschsee", category: "nature", price: 0,
      desc: { de: "See in der Stadt mit Rundweg.", en: "Lake in the city with a walking loop." } },
    { id: "neues-rathaus", name: "Neues Rathaus", category: "landmark", price: 0,
      desc: { de: "Prachtbau am Maschpark. Der Kuppelaufzug kostet extra.", en: "Grand building by the Maschpark. The dome lift costs extra." } },
  ],
  nuremberg: [
    { id: "kaiserburg", name: "Kaiserburg", category: "landmark", price: null,
      desc: { de: "Mittelalterliche Burg mit Blick über die Altstadt.", en: "Medieval castle with a view over the old town." } },
    { id: "christkindlesmarkt", name: "Christkindlesmarkt", category: "christmas", price: 0,
      desc: { de: "Einer der bekanntesten Weihnachtsmärkte der Welt.", en: "One of the world's most famous Christmas markets." } }, // TODO: add 2026 dates
    { id: "hauptmarkt", name: "Hauptmarkt", category: "market", price: 0,
      desc: { de: "Zentraler Platz mit dem Schönen Brunnen.", en: "Central square with the Schöner Brunnen fountain." } },
    { id: "dokuzentrum", name: "Dokumentationszentrum Reichsparteitagsgelände", category: "museum", price: null,
      desc: { de: "Museum zur NS-Geschichte auf dem ehemaligen Parteitagsgelände.", en: "Museum on Nazi history at the former party rally grounds." } },
  ], 
    stuttgart: [
    {
      id: "mercedes-benz-museum",
      name: "Mercedes-Benz Museum",
      category: "museum",
      price: 16,
      desc: {
        de: "130 Jahre Autogeschichte auf 9 Ebenen in Bad Cannstatt.",
        en: "130 years of automotive history on 9 levels in Bad Cannstatt.",
      },
    },
    {
      id: "porsche-museum",
      name: "Porsche Museum",
      category: "museum",
      price: null, // TODO: add price
      desc: {
        de: "Über 80 Sportwagen in Zuffenhausen.",
        en: "Over 80 sports cars in Zuffenhausen.",
      },
    },
    {
      id: "wilhelma",
      name: "Wilhelma",
      category: "zoo",
      price: null, // TODO: add price, summer and winter prices differ
      desc: {
        de: "Zoologisch-botanischer Garten mit historischen Gewächshäusern.",
        en: "Zoological and botanical garden with historic greenhouses.",
      },
      url: "https://www.wilhelma.de",
    },
    {
      id: "fernsehturm-stuttgart",
      name: "Fernsehturm Stuttgart",
      category: "view",
      price: null, // TODO: add price
      desc: {
        de: "Der erste Fernsehturm der Welt, mit Aussichtsplattform.",
        en: "The world's first TV tower, with a viewing platform.",
      },
    },
    {
      id: "schlossplatz",
      name: "Schlossplatz",
      category: "landmark",
      price: 0,
      desc: {
        de: "Zentraler Platz mit Neuem Schloss und Königsbau.",
        en: "Central square with the New Palace and Königsbau.",
      },
    },
    {
      id: "killesberg",
      name: "Höhenpark Killesberg",
      category: "nature",
      price: 0,
      desc: {
        de: "Großer Park mit Aussichtsturm und Blick über die Stadt.",
        en: "Large park with an observation tower and a view over the city.",
      },
    },
    {
      id: "weihnachtsmarkt-stuttgart",
      name: "Stuttgarter Weihnachtsmarkt",
      category: "christmas",
      price: 0,
      desc: {
        de: "Einer der größten Weihnachtsmärkte Europas, 25. Nov. – 23. Dez. 2026.",
        en: "One of Europe's largest Christmas markets, 25 Nov – 23 Dec 2026.",
      },
      url: "https://www.stuttgarter-weihnachtsmarkt.de",
    },
    {
      id: "mineralbad-leuze",
      name: "Mineralbad Leuze",
      category: "pool",
      price: null, // TODO: add price
      desc: {
        de: "Mineralbad mit Thermalwasser am Neckar.",
        en: "Mineral bath with thermal water on the Neckar.",
      },
    },
  ],
  duesseldorf: [
    {
      id: "koenigsallee",
      name: "Königsallee",
      category: "landmark",
      price: 0,
      desc: {
        de: "Die berühmte Einkaufsstraße „Kö“ am Stadtgraben.",
        en: "The famous shopping boulevard \"Kö\" along the canal.",
      },
    },
    {
      id: "rheinuferpromenade",
      name: "Rheinuferpromenade",
      category: "nature",
      price: 0,
      desc: {
        de: "Promenade am Rhein zwischen Altstadt und Medienhafen.",
        en: "Promenade on the Rhine between the old town and the Media Harbour.",
      },
    },
    {
      id: "rheinturm",
      name: "Rheinturm",
      category: "view",
      price: null, // TODO: add price from rheinturm.de/en/tickets
      desc: {
        de: "Aussichtsplattform über dem Rhein, mit Restaurant.",
        en: "Viewing platform above the Rhine, with a restaurant.",
      },
      url: "https://rheinturm.de/en",
    },
    {
      id: "medienhafen",
      name: "MedienHafen",
      category: "landmark",
      price: 0,
      desc: {
        de: "Ehemaliger Hafen mit moderner Architektur, u. a. von Frank Gehry.",
        en: "Former harbour with modern architecture, including by Frank Gehry.",
      },
    },
    {
      id: "k20",
      name: "K20 Kunstsammlung",
      category: "museum",
      price: null, // TODO: add price
      desc: {
        de: "Kunst des 20. Jahrhunderts am Grabbeplatz.",
        en: "20th-century art at Grabbeplatz.",
      },
    },
    {
      id: "aquazoo",
      name: "Aquazoo Löbbecke Museum",
      category: "zoo",
      price: null, // TODO: add price
      desc: {
        de: "Aquarium und Naturkundemuseum im Nordpark.",
        en: "Aquarium and natural history museum in the Nordpark.",
      },
    },
    {
      id: "altstadt-duesseldorf",
      name: "Altstadt",
      category: "nightlife",
      price: null,
      desc: {
        de: "Die „längste Theke der Welt“: hunderte Kneipen und Altbier-Brauereien.",
        en: "\"The longest bar in the world\": hundreds of pubs and Altbier breweries.",
      },
    },
    {
      id: "weihnachtsmarkt-duesseldorf",
      name: "Düsseldorfer Weihnachtsmarkt",
      category: "christmas",
      price: 0,
      desc: {
        de: "19. Nov. – 30. Dez. 2026, geschlossen am 22.11. und 25.12.",
        en: "19 Nov – 30 Dec 2026, closed on 22 Nov and 25 Dec.",
      },
    },
  ],
  frankfurt: [
    {
      id: "weihnachtsmarkt-frankfurt",
      name: "Frankfurter Weihnachtsmarkt",
      category: "christmas",
      price: 0,
      desc: {
        de: "Auf dem Römerberg und den Plätzen drumherum, 23. Nov. – 22. Dez. 2026.",
        en: "On Römerberg and the squares around it, 23 Nov – 22 Dec 2026.",
      },
    },
    {
      id: "titus-thermen",
      name: "Titus Thermen",
      category: "pool",
      price: 5.5,
      priceFrom: true,
      desc: {
        de: "Hallenbad mit Sauna im Nordwestzentrum. 1,5 Std. ab 5,50 €.",
        en: "Indoor pool with sauna at Nordwestzentrum. 1.5 h from €5.50.",
      },
      url: "https://frankfurter-baeder.de/en/baeder/titus-thermen/",
    },
    {
      id: "alt-sachsenhausen",
      name: "Alt-Sachsenhausen",
      category: "nightlife",
      price: null,
      desc: {
        de: "Kneipenviertel mit traditionellen Apfelweinwirtschaften.",
        en: "Pub quarter with traditional apple wine taverns.",
      },
    },
    {
      id: "berger-strasse",
      name: "Berger Straße",
      category: "nightlife",
      price: null,
      desc: {
        de: "Lange Straße im Nordend und in Bornheim mit Bars und Cafés.",
        en: "Long street in Nordend and Bornheim with bars and cafés.",
      },
    },
  ],
  berlin: [
    {
      id: "weihnachtsmarkt-gedaechtniskirche",
      name: "Weihnachtsmarkt an der Gedächtniskirche",
      category: "christmas",
      price: 0,
      desc: {
        // TODO: add 2026 dates
        de: "Großer Markt am Breitscheidplatz. Achtung: hier gibt es den teuersten Glühwein Deutschlands.",
        en: "Large market at Breitscheidplatz. Note: the most expensive Glühwein in Germany.",
      },
    },
    {
      id: "stadtbad-neukoelln",
      name: "Stadtbad Neukölln",
      category: "pool",
      price: 7.5,
      desc: {
        de: "Historisches Hallenbad von 1914 mit Säulen, Mosaiken und Kuppel.",
        en: "Historic indoor pool from 1914 with columns, mosaics and a dome.",
      },
    },
    {
      id: "raw-gelaende",
      name: "RAW-Gelände",
      category: "nightlife",
      price: null,
      desc: {
        de: "Ehemaliges Bahngelände in Friedrichshain mit Clubs, Bars und Streetart.",
        en: "Former railway site in Friedrichshain with clubs, bars and street art.",
      },
    },
    {
      id: "kreuzberg",
      name: "Kreuzberg",
      category: "nightlife",
      price: null,
      desc: {
        de: "Bars und Kneipen rund um Oranienstraße und Kottbusser Tor.",
        en: "Bars and pubs around Oranienstraße and Kottbusser Tor.",
      },
    },
  ],
  munich: [
    {
      id: "christkindlmarkt",
      name: "Christkindlmarkt am Marienplatz",
      category: "christmas",
      price: 0,
      desc: {
        de: "20. Nov. – 24. Dez. 2026, am 24. nur bis 14 Uhr.",
        en: "20 Nov – 24 Dec 2026, on the 24th only until 2 pm.",
      },
    },
    {
      id: "muellersches-volksbad",
      name: "Müller'sches Volksbad",
      category: "pool",
      price: 5.8,
      desc: {
        de: "Jugendstil-Hallenbad an der Isar, eines der schönsten Bäder Deutschlands.",
        en: "Art Nouveau indoor pool on the Isar, one of Germany's most beautiful baths.",
      },
      url: "https://www.swm.de/baeder/muellersches-volksbad",
    },
    {
      id: "glockenbachviertel",
      name: "Glockenbachviertel",
      category: "nightlife",
      price: null,
      desc: {
        de: "Szeneviertel mit Bars, Cafés und Clubs nahe der Isar.",
        en: "Trendy district with bars, cafés and clubs near the Isar.",
      },
    },
    {
      id: "hofbraeuhaus",
      name: "Hofbräuhaus",
      category: "nightlife",
      price: null,
      desc: {
        de: "Das bekannteste Bierhaus der Welt, mit Blasmusik. Eintritt frei.",
        en: "The world's most famous beer hall, with brass music. Free entry.",
      },
    },
  ],
  hamburg: [
    {
      id: "weihnachtsmarkt-rathausmarkt",
      name: "Weihnachtsmarkt am Rathausmarkt",
      category: "christmas",
      price: 0,
      desc: {
        // TODO: add 2026 dates
        de: "Traditioneller Markt vor dem Rathaus.",
        en: "Traditional market in front of the town hall.",
      },
    },
    {
      id: "winterdom",
      name: "Hamburger Winterdom",
      category: "fun",
      price: 0,
      desc: {
        // TODO: add 2026 dates
        de: "Großes Volksfest auf dem Heiligengeistfeld, Eintritt frei. Fahrgeschäfte kosten extra.",
        en: "Large funfair at Heiligengeistfeld, free entry. Rides cost extra.",
      },
    },
    {
      id: "holthusenbad",
      name: "Holthusenbad",
      category: "pool",
      price: 13, // TODO: verify, source from Nov 2025
      desc: {
        de: "Jugendstilbad mit Wellenbad in Eppendorf, Tageskarte.",
        en: "Art Nouveau bath with wave pool in Eppendorf, day ticket.",
      },
    },
    {
      id: "reeperbahn",
      name: "Reeperbahn",
      category: "nightlife",
      price: null,
      desc: {
        de: "Hamburgs bekannteste Ausgehmeile in St. Pauli.",
        en: "Hamburg's most famous nightlife street in St. Pauli.",
      },
    },
    {
      id: "schanzenviertel",
      name: "Schanzenviertel",
      category: "nightlife",
      price: null,
      desc: {
        de: "Alternatives Viertel mit vielen Bars und Kneipen.",
        en: "Alternative district with many bars and pubs.",
      },
    },
  ],
  cologne: [
    {
      id: "weihnachtsmarkt-dom",
      name: "Weihnachtsmarkt am Kölner Dom",
      category: "christmas",
      price: 0,
      desc: {
        de: "Direkt am Dom auf dem Roncalliplatz, 16. Nov. – 23. Dez. 2026 (vorläufig).",
        en: "Right by the cathedral on Roncalliplatz, 16 Nov – 23 Dec 2026 (provisional).",
      },
    },
    {
      id: "claudius-therme",
      name: "Claudius Therme",
      category: "pool",
      price: 19.5,
      priceFrom: true,
      desc: {
        de: "Thermalbad im Rheinpark. 2 Std. ab 19,50 € (wochentags), Sauna +8 €.",
        en: "Thermal bath in the Rheinpark. 2 h from €19.50 (weekdays), sauna +€8.",
      },
      url: "https://www.claudius-therme.de",
    },
    {
      id: "kwartier-lateng",
      name: "Kwartier Latäng",
      category: "nightlife",
      price: null,
      desc: {
        de: "Studentenviertel rund um die Zülpicher Straße mit vielen Kneipen.",
        en: "Student quarter around Zülpicher Straße with many pubs.",
      },
    },
    {
      id: "brauhaeuser",
      name: "Kölsch-Brauhäuser",
      category: "nightlife",
      price: null,
      desc: {
        de: "Traditionelle Brauhäuser in der Altstadt, Kölsch in 0,2-l-Stangen.",
        en: "Traditional brewhouses in the old town, Kölsch served in 0.2 l glasses.",
      },
    },
  ],
  // ---- Wave 2 (Dec 2026). price null = not checked yet (see the official website) ----
  kassel: [
    { id: "bergpark-wilhelmshoehe", name: "Bergpark Wilhelmshöhe", category: "nature", price: 0,
      desc: { de: "UNESCO-Welterbe mit Herkules und Wasserspielen. Park frei, Herkules und Schloss kosten Eintritt.", en: "UNESCO World Heritage park with the Hercules statue and water features. Park free, Hercules and the palace charge entry." } },
  ],
  muelheim: [
    { id: "schloss-broich", name: "Schloss Broich", category: "landmark", price: null,
      desc: { de: "Eine der ältesten Burganlagen am Niederrhein, direkt an der Ruhr.", en: "One of the oldest castle complexes on the Lower Rhine, right on the Ruhr." } },
    { id: "ruhrpromenade", name: "Ruhrpromenade", category: "nature", price: 0,
      desc: { de: "Uferweg an der Ruhr mitten in der Stadt.", en: "Riverside walk along the Ruhr in the city centre." } },
  ],
  ludwigshafen: [
    { id: "wilhelm-hack-museum", name: "Wilhelm-Hack-Museum", category: "museum", price: null,
      desc: { de: "Moderne Kunst hinter einer bunten Miró-Fassade.", en: "Modern art behind a colourful Miró façade." } },
    { id: "ebertpark", name: "Ebertpark", category: "nature", price: 0,
      desc: { de: "Großer Stadtpark mit Seen und Rosengarten.", en: "Large city park with ponds and a rose garden." } },
  ],
  oldenburg: [
    { id: "schlossgarten-oldenburg", name: "Schlossgarten", category: "nature", price: 0,
      desc: { de: "Englischer Landschaftspark neben dem Schloss.", en: "English landscape garden next to the palace." } },
    { id: "schloss-oldenburg", name: "Oldenburger Schloss", category: "museum", price: null,
      desc: { de: "Landesmuseum im früheren Residenzschloss.", en: "State museum in the former ducal palace." } },
  ],
  leverkusen: [
    { id: "japanischer-garten", name: "Japanischer Garten", category: "nature", price: 0,
      desc: { de: "Japanischer Garten mit Teichen und Pavillons.", en: "Japanese garden with ponds and pavilions." } },
  ],
  osnabrueck: [
    { id: "rathaus-osnabrueck", name: "Marktplatz & Rathaus", category: "landmark", price: 0,
      desc: { de: "Rathaus des Westfälischen Friedens mit dem Friedenssaal.", en: "Town hall of the Peace of Westphalia with its Hall of Peace." } },
    { id: "zoo-osnabrueck", name: "Zoo Osnabrück", category: "zoo", price: null,
      desc: { de: "Zoo am Schölerberg mit unterirdischer Tierwelt.", en: "Zoo on the Schölerberg with an underground animal world." } },
  ],
  solingen: [
    { id: "muengstener-bruecke", name: "Müngstener Brücke", category: "landmark", price: 0,
      desc: { de: "Höchste Eisenbahnbrücke Deutschlands, darunter ein frei zugänglicher Brückenpark.", en: "Germany's highest railway bridge, with a free park below it." } },
    { id: "schloss-burg", name: "Schloss Burg", category: "landmark", price: null,
      desc: { de: "Wiederaufgebaute Burg über der Wupper.", en: "Rebuilt castle above the Wupper valley." } },
  ],
  heidelberg: [
    { id: "schloss-heidelberg", name: "Heidelberger Schloss", category: "landmark", price: 11,
      url: "https://www.schloss-heidelberg.de/en/visitor-information",
      desc: { de: "Schlossticket mit Bergbahn, Schlosshof, Großem Fass und Apothekenmuseum. Ab 2027: 12 €.", en: "Castle ticket incl. funicular, courtyard, Great Tun and Apothecary Museum. From 2027: €12." } },
    { id: "alte-bruecke", name: "Alte Brücke", category: "landmark", price: 0,
      desc: { de: "Steinbrücke über den Neckar mit Blick aufs Schloss.", en: "Stone bridge over the Neckar with a view of the castle." } },
    { id: "philosophenweg", name: "Philosophenweg", category: "view", price: 0,
      desc: { de: "Spazierweg am Hang mit Blick auf Altstadt und Schloss.", en: "Hillside path with views of the old town and castle." } },
  ],
  herne: [
    { id: "gysenbergpark", name: "Gysenbergpark", category: "nature", price: 0,
      desc: { de: "Großer Freizeitpark im Grünen mit Tiergehege.", en: "Large green park with an animal enclosure." } },
    { id: "lwl-archaeologie", name: "LWL-Museum für Archäologie", category: "museum", price: null,
      desc: { de: "Landesmuseum für Archäologie in Westfalen.", en: "Westphalia's state museum of archaeology." } },
  ],
  neuss: [
    { id: "quirinus-muenster", name: "Quirinus-Münster", category: "landmark", price: 0,
      desc: { de: "Romanische Kirche, Wahrzeichen der Stadt.", en: "Romanesque church, the city's landmark." } },
    { id: "insel-hombroich", name: "Museum Insel Hombroich", category: "museum", price: null,
      desc: { de: "Kunst in Pavillons inmitten einer Auenlandschaft.", en: "Art in pavilions spread across a riverside landscape." } },
  ],
  regensburg: [
    { id: "steinerne-bruecke", name: "Steinerne Brücke", category: "landmark", price: 0,
      desc: { de: "Mittelalterliche Brücke über die Donau, UNESCO-Altstadt.", en: "Medieval bridge over the Danube, UNESCO old town." } },
    { id: "dom-regensburg", name: "Regensburger Dom", category: "landmark", price: 0,
      desc: { de: "Gotische Kathedrale St. Peter.", en: "Gothic St. Peter's Cathedral." } },
  ],
  paderborn: [
    { id: "hnf", name: "Heinz Nixdorf MuseumsForum", category: "museum", price: 10,
      url: "https://www.hnf.de/en/visiting.html",
      desc: { de: "Eines der größten Computermuseen der Welt.", en: "One of the world's largest computer museums." } },
    { id: "paderquellen", name: "Paderquellen", category: "nature", price: 0,
      desc: { de: "Über 200 Quellen mitten in der Altstadt.", en: "More than 200 springs in the middle of the old town." } },
  ],
  ingolstadt: [
    { id: "kreuztor", name: "Kreuztor & Altstadt", category: "landmark", price: 0,
      desc: { de: "Gotisches Stadttor, Wahrzeichen der Stadt.", en: "Gothic city gate, the city's landmark." } },
    { id: "audi-museum", name: "Audi museum mobile", category: "museum", price: null,
      desc: { de: "Automuseum im Audi Forum.", en: "Car museum at the Audi Forum." } },
  ],
  offenbach: [
    { id: "ledermuseum", name: "Deutsches Ledermuseum", category: "museum", price: null,
      desc: { de: "Museum für Leder, Design und Schuhe.", en: "Museum of leather, design and shoes." } },
    { id: "mainufer-offenbach", name: "Mainufer", category: "nature", price: 0,
      desc: { de: "Uferweg am Main mit Blick auf die Frankfurter Skyline.", en: "Riverside walk on the Main with a view of the Frankfurt skyline." } },
  ],
  wuerzburg: [
    { id: "residenz-wuerzburg", name: "Würzburger Residenz", category: "landmark", price: 10,
      url: "https://www.schloss.bayern.de/englisch/service/tourism/preise2026_engl.pdf",
      desc: { de: "UNESCO-Welterbe mit Treppenhaus von Tiepolo. Hofgarten frei.", en: "UNESCO World Heritage palace with Tiepolo's staircase. Court garden free." } },
    { id: "alte-mainbruecke", name: "Alte Mainbrücke", category: "landmark", price: 0,
      desc: { de: "Brücke mit Heiligenfiguren, beliebt für ein Glas Wein.", en: "Bridge lined with statues, popular for a glass of wine." } },
  ],
  fuerth: [
    { id: "gruener-markt", name: "Grüner Markt & Altstadt", category: "landmark", price: 0,
      desc: { de: "Altstadt mit Fachwerk und Gauklerbrunnen.", en: "Old town with half-timbered houses and the jester fountain." } },
    { id: "stadtpark-fuerth", name: "Stadtpark", category: "nature", price: 0,
      desc: { de: "Großer Park mit Rosengarten an der Pegnitz.", en: "Large park with a rose garden by the Pegnitz." } },
  ],
  ulm: [
    { id: "ulmer-muenster", name: "Ulmer Münster", category: "landmark", price: 0,
      desc: { de: "Höchster Kirchturm der Welt. Kirche frei, die Turmbesteigung kostet extra.", en: "World's tallest church spire. Church free, climbing the tower costs extra." } },
    { id: "fischerviertel", name: "Fischerviertel", category: "landmark", price: 0,
      desc: { de: "Altstadtviertel mit Fachwerk und Schiefem Haus.", en: "Old quarter with half-timbered houses and the Crooked House." } },
  ],
  heilbronn: [
    { id: "experimenta", name: "experimenta", category: "museum", price: null,
      desc: { de: "Großes Science Center mit Sternwarte.", en: "Large science centre with an observatory." } },
    { id: "marktplatz-heilbronn", name: "Marktplatz & Rathaus", category: "landmark", price: 0,
      desc: { de: "Renaissance-Rathaus mit astronomischer Uhr.", en: "Renaissance town hall with an astronomical clock." } },
  ],
  pforzheim: [
    { id: "schmuckmuseum", name: "Schmuckmuseum", category: "museum", price: null,
      desc: { de: "Schmuck aus fünf Jahrtausenden in der Goldstadt.", en: "Five thousand years of jewellery in the 'Golden City'." } },
    { id: "gasometer-pforzheim", name: "Gasometer", category: "museum", price: null,
      desc: { de: "Riesiges 360°-Panorama im alten Gasbehälter.", en: "Huge 360° panorama inside an old gas holder." } },
  ],
  wolfsburg: [
    { id: "autostadt", name: "Autostadt", category: "museum", price: 21,
      url: "https://autostadt.de/service-kontakt/preise",
      desc: { de: "Erlebniswelt von Volkswagen mit Pavillons und Autotürmen.", en: "Volkswagen's theme park with pavilions and car towers." } },
    { id: "phaeno", name: "phaeno", category: "museum", price: null,
      desc: { de: "Science Center mit vielen Experimenten zum Mitmachen.", en: "Science centre with many hands-on experiments." } },
  ],
  goettingen: [
    { id: "gaenseliesel", name: "Gänseliesel", category: "landmark", price: 0,
      desc: { de: "Brunnen vor dem Alten Rathaus, das meistgeküsste Mädchen der Welt.", en: "Fountain in front of the old town hall, 'the most kissed girl in the world'." } },
    { id: "stadtwall-goettingen", name: "Stadtwall", category: "nature", price: 0,
      desc: { de: "Grüner Rundweg auf dem alten Wall um die Altstadt.", en: "Green walk on the old rampart around the old town." } },
  ],
  bottrop: [
    { id: "tetraeder", name: "Tetraeder", category: "view", price: 0,
      desc: { de: "Begehbare Stahlpyramide auf einer Halde mit Blick übers Ruhrgebiet.", en: "Walk-in steel pyramid on a slag heap with views over the Ruhr." } },
    { id: "movie-park", name: "Movie Park Germany", category: "fun", price: null,
      desc: { de: "Freizeitpark in Kirchhellen.", en: "Theme park in Kirchhellen." } },
  ],
  reutlingen: [
    { id: "spreuerhofstrasse", name: "Spreuerhofstraße", category: "landmark", price: 0,
      desc: { de: "Eine der engsten Straßen der Welt, an der schmalsten Stelle 31 cm.", en: "One of the world's narrowest streets, 31 cm at its narrowest point." } },
    { id: "achalm", name: "Achalm", category: "view", price: 0,
      desc: { de: "Hausberg mit Aussichtsturm über der Stadt.", en: "The city's hill with a lookout tower." } },
  ],
  koblenz: [
    { id: "deutsches-eck", name: "Deutsches Eck", category: "landmark", price: 0,
      desc: { de: "Landzunge am Zusammenfluss von Rhein und Mosel.", en: "Headland where the Rhine and Moselle meet." } },
    { id: "seilbahn-koblenz", name: "Seilbahn Koblenz", category: "tour", price: null,
      desc: { de: "Seilbahn über den Rhein zur Festung Ehrenbreitstein.", en: "Cable car across the Rhine up to Ehrenbreitstein Fortress." } },
  ],
  bremerhaven: [
    { id: "klimahaus", name: "Klimahaus Bremerhaven", category: "museum", price: 25.5,
      url: "https://www.klimahaus-bremerhaven.de/en/opening-hours-admission-fees/",
      desc: { de: "Reise entlang des 8. Längengrads durch die Klimazonen der Erde.", en: "Journey along the 8th meridian through the world's climate zones." } },
    { id: "auswandererhaus", name: "Deutsches Auswandererhaus", category: "museum", price: 22,
      url: "https://dah-bremerhaven.de/en/prices-info/",
      desc: { de: "Museum zur Auswanderung von Bremerhaven nach Amerika.", en: "Museum about emigration from Bremerhaven to America." } },
    { id: "havenwelten", name: "Havenwelten", category: "landmark", price: 0,
      desc: { de: "Hafenpromenade mit Blick auf die Weser.", en: "Harbour promenade with views over the Weser." } },
  ],
  recklinghausen: [
    { id: "ikonen-museum", name: "Ikonen-Museum", category: "museum", price: null,
      desc: { de: "Bedeutendstes Museum ostkirchlicher Kunst außerhalb der orthodoxen Länder.", en: "Leading museum of Eastern Church art outside Orthodox countries." } },
    { id: "stadtgarten-recklinghausen", name: "Stadtgarten", category: "nature", price: 0,
      desc: { de: "Parkanlage mit Ruhrfestspielhaus.", en: "Park with the Ruhr Festival house." } },
  ],
  erlangen: [
    { id: "schlossgarten-erlangen", name: "Schlossgarten", category: "nature", price: 0,
      desc: { de: "Barockgarten hinter dem Markgrafenschloss.", en: "Baroque garden behind the margrave's palace." } },
  ],
  bergischgladbach: [
    { id: "papiermuseum", name: "Papiermuseum Alte Dombach", category: "museum", price: null,
      desc: { de: "LVR-Industriemuseum zur Papierherstellung.", en: "Industrial museum about papermaking." } },
  ],
  jena: [
    { id: "zeiss-planetarium", name: "Zeiss-Planetarium", category: "museum", price: null,
      desc: { de: "Ältestes noch betriebenes Planetarium der Welt.", en: "The world's oldest planetarium still in operation." } },
    { id: "markt-jena", name: "Marktplatz", category: "landmark", price: 0,
      desc: { de: "Historischer Marktplatz mit Rathaus.", en: "Historic market square with the town hall." } },
  ],
  trier: [
    { id: "porta-nigra", name: "Porta Nigra", category: "landmark", price: 6,
      url: "https://www.trier-info.de/en/places-of-interest/porta-nigra",
      desc: { de: "Römisches Stadttor, UNESCO-Welterbe.", en: "Roman city gate, UNESCO World Heritage Site." } },
    { id: "dom-trier", name: "Trierer Dom", category: "landmark", price: 0,
      desc: { de: "Älteste Bischofskirche Deutschlands.", en: "Germany's oldest cathedral." } },
    { id: "hauptmarkt-trier", name: "Hauptmarkt", category: "landmark", price: 0,
      desc: { de: "Historischer Marktplatz mit Marktkreuz.", en: "Historic market square with the market cross." } },
  ],
  // ---- Wave 3 (Dec 2026). price null = not checked yet (see the official website) ----
  remscheid: [
    { id: "roentgen-museum", name: "Deutsches Röntgen-Museum", category: "museum", price: null,
      desc: { de: "Museum zu Wilhelm Conrad Röntgen in seiner Geburtsstadt.", en: "Museum about Wilhelm Conrad Röntgen in his home town." } },
  ],
  salzgitter: [
    { id: "salzgittersee", name: "Salzgittersee", category: "nature", price: 0,
      desc: { de: "See mit Rundweg mitten in Lebenstedt.", en: "Lake with a walking loop in Lebenstedt." } },
    { id: "schloss-salder", name: "Schloss Salder", category: "museum", price: null,
      desc: { de: "Renaissanceschloss mit Städtischem Museum.", en: "Renaissance palace with the city museum." } },
  ],
  moers: [
    { id: "schlosspark-moers", name: "Schlosspark & Grafschafter Museum", category: "nature", price: 0,
      desc: { de: "Park rund um das Moerser Schloss. Park frei, das Museum kostet Eintritt.", en: "Park around Moers Castle. Park free, the museum charges entry." } },
  ],
  siegen: [
    { id: "oberes-schloss-siegen", name: "Oberes Schloss", category: "museum", price: null,
      desc: { de: "Schloss mit Siegerlandmuseum und Rubens-Bildern.", en: "Castle with the Siegerland Museum and Rubens paintings." } },
  ],
  hildesheim: [
    { id: "hildesheimer-dom", name: "Hildesheimer Dom", category: "landmark", price: 0,
      desc: { de: "UNESCO-Welterbe mit dem tausendjährigen Rosenstock.", en: "UNESCO World Heritage Site with the thousand-year-old rose bush." } },
    { id: "marktplatz-hildesheim", name: "Marktplatz", category: "landmark", price: 0,
      desc: { de: "Wiederaufgebauter Marktplatz mit dem Knochenhaueramtshaus.", en: "Rebuilt market square with the Butchers' Guild Hall." } },
  ],
  cottbus: [
    { id: "branitzer-park", name: "Branitzer Park", category: "nature", price: 0,
      desc: { de: "Landschaftspark des Fürsten Pückler mit Erdpyramiden. Park frei, Schloss kostet Eintritt.", en: "Prince Pückler's landscape park with earth pyramids. Park free, the palace charges entry." } },
    { id: "staatstheater-cottbus", name: "Staatstheater Cottbus", category: "landmark", price: 0,
      desc: { de: "Jugendstil-Theaterbau, von außen ein Hingucker.", en: "Art Nouveau theatre building, a sight from the outside." } },
  ],
  guetersloh: [
    { id: "botanischer-garten-guetersloh", name: "Botanischer Garten", category: "nature", price: 0,
      desc: { de: "Stadtpark mit Botanischem Garten.", en: "City park with a botanical garden." } },
  ],
  kaiserslautern: [
    { id: "japanischer-garten-kl", name: "Japanischer Garten", category: "nature", price: null,
      desc: { de: "Einer der größten Japanischen Gärten Europas.", en: "One of Europe's largest Japanese gardens." } },
    { id: "gartenschau-kl", name: "Gartenschau Kaiserslautern", category: "nature", price: null,
      desc: { de: "Parkgelände mit Dinosaurier-Park.", en: "Park grounds with a dinosaur park." } },
  ],
  schwerin: [
    { id: "schweriner-schloss", name: "Schweriner Schloss", category: "landmark", price: null,
      desc: { de: "Märchenschloss auf einer Insel im Schweriner See. Burggarten frei, das Museum kostet Eintritt.", en: "Fairy-tale palace on an island in Lake Schwerin. Garden free, the museum charges entry." } },
    { id: "schweriner-dom", name: "Schweriner Dom", category: "landmark", price: 0,
      desc: { de: "Backsteingotischer Dom in der Altstadt.", en: "Brick Gothic cathedral in the old town." } },
  ],
  witten: [
    { id: "zeche-nachtigall", name: "Zeche Nachtigall", category: "museum", price: null,
      desc: { de: "LWL-Industriemuseum im Muttental, Wiege des Ruhrbergbaus.", en: "Industrial museum in the Mutten valley, cradle of Ruhr coal mining." } },
    { id: "hohenstein-witten", name: "Hohenstein", category: "view", price: 0,
      desc: { de: "Aussichtspunkt über dem Ruhrtal.", en: "Viewpoint above the Ruhr valley." } },
  ],
  hanau: [
    { id: "schloss-philippsruhe", name: "Schloss Philippsruhe", category: "museum", price: null,
      desc: { de: "Barockschloss am Main mit Historischem Museum. Park frei.", en: "Baroque palace on the Main with the history museum. Park free." } },
    { id: "brueder-grimm-denkmal", name: "Brüder-Grimm-Denkmal", category: "landmark", price: 0,
      desc: { de: "Denkmal der Märchensammler auf dem Marktplatz ihrer Geburtsstadt.", en: "Monument to the fairy-tale brothers in their birth town's market square." } },
  ],
  gera: [
    { id: "hoehler-gera", name: "Geraer Höhler", category: "tour", price: null,
      desc: { de: "Unterirdische Bierkeller unter der Altstadt, nur mit Führung.", en: "Underground beer cellars beneath the old town, guided tours only." } },
    { id: "markt-gera", name: "Markt & Rathaus", category: "landmark", price: 0,
      desc: { de: "Renaissance-Marktplatz mit Rathaus und Simsonbrunnen.", en: "Renaissance market square with the town hall and Samson fountain." } },
  ],
  iserlohn: [
    { id: "dechenhoehle", name: "Dechenhöhle", category: "nature", price: null,
      desc: { de: "Tropfsteinhöhle mit Deutschem Höhlenmuseum.", en: "Stalactite cave with the German Cave Museum." } },
  ],
  esslingen: [
    { id: "altstadt-esslingen", name: "Altstadt & Burg", category: "landmark", price: 0,
      desc: { de: "Fachwerk-Altstadt mit Burgstaffel hoch zur Burg.", en: "Half-timbered old town with steps up to the castle." } },
  ],
  ludwigsburg: [
    { id: "residenzschloss-ludwigsburg", name: "Residenzschloss Ludwigsburg", category: "landmark", price: null,
      desc: { de: "Eines der größten Barockschlösser Deutschlands, nur mit Führung.", en: "One of Germany's largest Baroque palaces, guided tours only." } },
    { id: "bluehendes-barock", name: "Blühendes Barock", category: "nature", price: null,
      desc: { de: "Gartenschau am Schloss mit Märchengarten.", en: "Garden show at the palace with a fairy-tale garden." } },
  ],
  dueren: [
    { id: "leopold-hoesch-museum", name: "Leopold-Hoesch-Museum", category: "museum", price: null,
      desc: { de: "Kunstmuseum mit Papiermuseum.", en: "Art museum with a paper museum." } },
  ],
  zwickau: [
    { id: "august-horch-museum", name: "August Horch Museum", category: "museum", price: null,
      desc: { de: "Automuseum im früheren Audi-Werk.", en: "Car museum in the former Audi factory." } },
    { id: "zwickauer-dom", name: "Dom St. Marien", category: "landmark", price: 0,
      desc: { de: "Spätgotische Hallenkirche in der Altstadt.", en: "Late Gothic hall church in the old town." } },
  ],
  tuebingen: [
    { id: "neckarfront", name: "Neckarfront & Hölderlinturm", category: "landmark", price: 0,
      desc: { de: "Bunte Häuser am Neckar, Stocherkahnfahrten im Sommer.", en: "Colourful houses on the Neckar, punting in summer." } },
    { id: "schloss-hohentuebingen", name: "Schloss Hohentübingen", category: "museum", price: null,
      desc: { de: "Schloss mit Museum Alte Kulturen, Aussicht über die Altstadt.", en: "Castle with the museum of ancient cultures, views over the old town." } },
  ],
  flensburg: [
    { id: "flensburger-hafen", name: "Hafen & Museumshafen", category: "landmark", price: 0,
      desc: { de: "Hafen an der Förde mit historischen Segelschiffen.", en: "Harbour on the fjord with historic sailing ships." } },
    { id: "phaenomenta-flensburg", name: "Phänomenta", category: "museum", price: null,
      desc: { de: "Science Center zum Mitmachen.", en: "Hands-on science centre." } },
  ],
  ratingen: [
    { id: "textilfabrik-cromford", name: "Textilfabrik Cromford", category: "museum", price: null,
      desc: { de: "LVR-Industriemuseum in der ersten Fabrik des Kontinents.", en: "Industrial museum in the first factory on the continent." } },
    { id: "blauer-see", name: "Blauer See", category: "nature", price: 0,
      desc: { de: "See im alten Steinbruch mit Wanderwegen.", en: "Lake in an old quarry with walking trails." } },
  ],
};

// More places so every city has at least 4 (city data audit, 10 Dec 2026).
// price 0 = free to visit, null = entry fee (see website). No prices guessed.
const m = (
  id: string, name: string, category: ActivityCategory, price: 0 | null,
  de: string, en: string, always = false,
): Activity => ({ id, name, category, price, desc: { de, en }, ...(always ? { hours: ALWAYS } : {}) });

const MORE: Record<string, Activity[]> = {
  wuppertal: [
    m("von-der-heydt-museum", "Von der Heydt-Museum", "museum", null, "Kunstmuseum mit Werken von Monet bis Picasso.", "Art museum with works from Monet to Picasso."),
    m("zoo-wuppertal", "Grüner Zoo Wuppertal", "zoo", null, "Zoo am Hang mit großem Pinguin-Unterwasser-Tunnel.", "Hillside zoo with a large underwater penguin tunnel."),
    m("nordbahntrasse", "Nordbahntrasse", "nature", 0, "Rad- und Fußweg auf alter Bahnstrecke mit Tunneln und Viadukten.", "Cycling and walking path on an old railway line with tunnels and viaducts.", true),
  ],
  bielefeld: [
    m("kunsthalle-bielefeld", "Kunsthalle Bielefeld", "museum", null, "Museum für moderne und zeitgenössische Kunst.", "Museum of modern and contemporary art."),
    m("tierpark-olderdissen", "Tierpark Olderdissen", "zoo", 0, "Kostenloser Heimattierpark im Teutoburger Wald.", "Free local-animals park in the Teutoburg Forest."),
    m("altstadt-bielefeld", "Altstadt & Alter Markt", "landmark", 0, "Historische Altstadt mit Giebelhäusern am Alten Markt.", "Historic old town with gabled houses on the Old Market.", true),
  ],
  bonn: [
    m("haus-der-geschichte", "Haus der Geschichte", "museum", 0, "Museum zur deutschen Geschichte nach 1945, Eintritt frei.", "Museum of German history since 1945, free entry."),
    m("bonner-muenster", "Bonner Münster", "landmark", 0, "Romanische Kirche im Stadtzentrum.", "Romanesque church in the city centre."),
  ],
  muenster: [
    m("lambertikirche", "St. Lamberti", "landmark", 0, "Kirche am Prinzipalmarkt mit den drei Wiedertäufer-Käfigen am Turm.", "Church on the Prinzipalmarkt with the three Anabaptist cages on its tower."),
    m("lwl-museum-kunst-kultur", "LWL-Museum für Kunst und Kultur", "museum", null, "Großes Kunstmuseum am Domplatz.", "Large art museum on the cathedral square."),
  ],
  mannheim: [
    m("kunsthalle-mannheim", "Kunsthalle Mannheim", "museum", null, "Museum für moderne Kunst am Friedrichsplatz.", "Modern art museum on Friedrichsplatz."),
    m("technoseum", "Technoseum", "museum", null, "Technikmuseum zum Mitmachen.", "Hands-on museum of technology."),
  ],
  karlsruhe: [
    m("zkm", "ZKM | Zentrum für Kunst und Medien", "museum", null, "Museum für Medienkunst in einer alten Munitionsfabrik.", "Media art museum in a former munitions factory."),
    m("zoo-karlsruhe", "Zoologischer Stadtgarten", "zoo", null, "Zoo und Park direkt am Hauptbahnhof.", "Zoo and park right by the main station."),
    m("marktplatz-pyramide", "Marktplatz & Pyramide", "landmark", 0, "Zentraler Platz mit der Pyramide, dem Wahrzeichen der Stadt.", "Central square with the pyramid, the city's landmark.", true),
  ],
  augsburg: [
    m("augsburger-puppenkiste", "Augsburger Puppenkiste", "museum", null, "Marionettentheater mit Museum „Die Kiste“.", "Puppet theatre with the museum \"Die Kiste\"."),
    m("augsburger-dom", "Augsburger Dom", "landmark", 0, "Dom mit den ältesten Glasfenstern der Welt.", "Cathedral with the oldest stained-glass windows in the world."),
  ],
  freiburg: [
    m("muensterplatz-freiburg", "Münsterplatz & Markt", "market", 0, "Täglicher Markt rund ums Münster (außer sonntags).", "Daily market around the minster (not on Sundays)."),
    m("baechle", "Bächle & Altstadt", "landmark", 0, "Die typischen kleinen Wasserläufe in den Gassen der Altstadt.", "The typical little water channels in the old town lanes.", true),
  ],
  luebeck: [
    m("marienkirche-luebeck", "St. Marien", "landmark", null, "Gotische Backsteinkirche, Vorbild für viele Kirchen im Ostseeraum.", "Gothic brick church, the model for many Baltic churches."),
    m("europaeisches-hansemuseum", "Europäisches Hansemuseum", "museum", null, "Museum zur Geschichte der Hanse.", "Museum on the history of the Hanseatic League."),
    m("travemuende", "Travemünde Strand", "nature", 0, "Ostseestrand im Stadtteil Travemünde.", "Baltic Sea beach in the Travemünde district.", true),
  ],
  rostock: [
    m("marienkirche-rostock", "Marienkirche Rostock", "landmark", null, "Backsteinkirche mit astronomischer Uhr von 1472.", "Brick church with an astronomical clock from 1472."),
    m("zoo-rostock", "Zoo Rostock", "zoo", null, "Zoo mit dem Darwineum.", "Zoo with the Darwineum."),
    m("stadthafen-rostock", "Stadthafen", "landmark", 0, "Hafenpromenade an der Warnow.", "Harbour promenade on the Warnow river.", true),
  ],
  potsdam: [
    m("schloss-sanssouci", "Schloss Sanssouci", "landmark", null, "Sommerschloss Friedrichs des Großen.", "Frederick the Great's summer palace."),
    m("museum-barberini", "Museum Barberini", "museum", null, "Kunstmuseum am Alten Markt, bekannt für Impressionisten.", "Art museum on the Old Market, known for Impressionists."),
  ],
  erfurt: [
    m("petersberg-erfurt", "Zitadelle Petersberg", "view", 0, "Barocke Festung mit Blick über die Altstadt.", "Baroque fortress with views over the old town.", true),
    m("egapark", "egapark", "nature", null, "Großer Garten- und Ausstellungspark.", "Large garden and exhibition park."),
  ],
  aachen: [
    m("rathaus-aachen", "Rathaus Aachen", "landmark", null, "Gotisches Rathaus mit dem Krönungssaal.", "Gothic town hall with the coronation hall."),
    m("centre-charlemagne", "Centre Charlemagne", "museum", null, "Stadtmuseum zu Karl dem Großen.", "City museum about Charlemagne."),
  ],
  kiel: [
    m("kieler-schifffahrtsmuseum", "Schifffahrtsmuseum Kiel", "museum", null, "Museum in der alten Fischhalle am Hafen.", "Museum in the old fish hall at the harbour."),
    m("falckensteiner-strand", "Falckensteiner Strand", "nature", 0, "Ostseestrand im Norden von Kiel.", "Baltic Sea beach in the north of Kiel.", true),
    m("botanischer-garten-kiel", "Botanischer Garten Kiel", "nature", 0, "Großer Botanischer Garten der Universität.", "Large university botanic garden."),
  ],
  dortmund: [
    m("dortmunder-u", "Dortmunder U", "museum", null, "Kunst- und Kreativzentrum in einer alten Brauerei.", "Art and creative centre in a former brewery."),
    m("westfalenpark", "Westfalenpark", "nature", null, "Großer Park mit dem Florianturm.", "Large park with the Florian TV tower."),
  ],
  essen: [
    m("museum-folkwang", "Museum Folkwang", "museum", 0, "Kunstmuseum, die Sammlung ist kostenlos.", "Art museum, the collection is free."),
    m("grugapark", "Grugapark", "nature", null, "Großer Park mit Botanischem Garten.", "Large park with a botanic garden."),
  ],
  duisburg: [
    m("lehmbruck-museum", "Lehmbruck Museum", "museum", null, "Museum für Skulptur.", "Sculpture museum."),
    m("zoo-duisburg", "Zoo Duisburg", "zoo", null, "Zoo mit Koalas und Delfinarium.", "Zoo with koalas and a dolphinarium."),
  ],
  bochum: [
    m("planetarium-bochum", "Zeiss Planetarium Bochum", "museum", null, "Eines der modernsten Planetarien Europas.", "One of Europe's most modern planetariums."),
    m("jahrhunderthalle", "Jahrhunderthalle & Westpark", "landmark", 0, "Alte Industriehalle mit Park drumherum.", "Old industrial hall with a park around it.", true),
  ],
  wiesbaden: [
    m("museum-wiesbaden", "Museum Wiesbaden", "museum", null, "Kunst- und Naturkundemuseum.", "Art and natural history museum."),
    m("kaiser-friedrich-therme", "Kaiser-Friedrich-Therme", "pool", null, "Historisches Thermalbad (Sauna) in der Innenstadt.", "Historic thermal bath (sauna) in the city centre."),
  ],
  mainz: [
    m("zitadelle-mainz", "Zitadelle Mainz", "view", 0, "Festung über der Stadt mit Grünflächen.", "Fortress above the city with green spaces.", true),
  ],
  darmstadt: [
    m("hessisches-landesmuseum", "Hessisches Landesmuseum", "museum", null, "Großes Museum für Kunst und Naturgeschichte.", "Large museum of art and natural history."),
    m("luisenplatz", "Luisenplatz & Langer Ludwig", "landmark", 0, "Zentraler Platz mit der Ludwigssäule.", "Central square with the Ludwig column.", true),
  ],
  hanover: [
    m("sprengel-museum", "Sprengel Museum", "museum", null, "Museum für Kunst des 20. und 21. Jahrhunderts am Maschsee.", "Museum of 20th and 21st century art by the Maschsee."),
  ],
  moenchengladbach: [
    m("hardter-wald", "Hardter Wald", "nature", 0, "Großes Waldgebiet mit Wanderwegen.", "Large forest with walking trails.", true),
  ],
  hagen: [
    m("emil-schumacher-museum", "Emil Schumacher Museum", "museum", null, "Museum für den Maler Emil Schumacher im Kunstquartier.", "Museum for the painter Emil Schumacher in the art quarter."),
  ],
  kassel: [
    m("grimmwelt", "GRIMMWELT Kassel", "museum", null, "Ausstellung über die Brüder Grimm.", "Exhibition about the Brothers Grimm."),
    m("karlsaue", "Staatspark Karlsaue", "nature", 0, "Großer Barockpark an der Fulda.", "Large Baroque park on the Fulda river.", true),
    m("fridericianum", "Fridericianum", "museum", null, "Ausstellungshaus der documenta.", "Exhibition hall of the documenta."),
  ],
  muelheim: [
    m("camera-obscura", "Camera Obscura", "museum", null, "Museum zur Vorgeschichte des Films in einem alten Wasserturm.", "Museum of pre-cinema in an old water tower."),
    m("aquarius-wassermuseum", "Aquarius Wassermuseum", "museum", null, "Wassermuseum in einem Wasserturm mit Aussicht.", "Water museum in a water tower with a view."),
  ],
  ludwigshafen: [
    m("rheinufer-sued", "Rheinufer Süd", "nature", 0, "Promenade am Rhein.", "Promenade on the Rhine.", true),
    m("parkinsel", "Parkinsel", "nature", 0, "Grüne Halbinsel im Rhein zum Spazierengehen.", "Green peninsula in the Rhine for walks.", true),
  ],
  oldenburg: [
    m("landesmuseum-natur-mensch", "Landesmuseum Natur und Mensch", "museum", null, "Naturkundemuseum mit Aquarien.", "Natural history museum with aquariums."),
    m("lambertikirche-oldenburg", "St. Lamberti", "landmark", 0, "Kirche am Markt mit klassizistischem Innenraum.", "Church on the market square with a neoclassical interior."),
  ],
  leverkusen: [
    m("schloss-morsbroich", "Museum Morsbroich", "museum", null, "Museum für moderne Kunst in einem Barockschloss.", "Modern art museum in a Baroque palace."),
    m("neulandpark", "Neulandpark", "nature", 0, "Park am Rhein auf einer früheren Deponie.", "Park on the Rhine on a former landfill.", true),
    m("wildpark-reuschenberg", "Wildpark Reuschenberg", "zoo", 0, "Kleiner Wildpark ohne Eintritt.", "Small wildlife park with free entry."),
  ],
  osnabrueck: [
    m("felix-nussbaum-haus", "Felix-Nussbaum-Haus", "museum", null, "Museum für den Maler Felix Nussbaum, Bau von Daniel Libeskind.", "Museum for the painter Felix Nussbaum, designed by Daniel Libeskind."),
    m("dom-osnabrueck", "Dom St. Peter", "landmark", 0, "Romanischer Dom in der Altstadt.", "Romanesque cathedral in the old town."),
  ],
  solingen: [
    m("klingenmuseum", "Deutsches Klingenmuseum", "museum", null, "Museum zur Geschichte von Messern, Scheren und Schwertern.", "Museum on the history of knives, scissors and swords."),
    m("gruener-zoo-solingen", "Vogel- und Tierpark Solingen", "zoo", null, "Kleiner Tierpark im Ortsteil Ohligs.", "Small animal park in the Ohligs district."),
  ],
  heidelberg: [
    m("hauptstrasse-heidelberg", "Hauptstraße & Altstadt", "landmark", 0, "Lange Fußgängerzone durch die Altstadt.", "Long pedestrian street through the old town.", true),
  ],
  herne: [
    m("schloss-struenkede", "Schloss Strünkede", "museum", null, "Wasserschloss mit Emschertal-Museum.", "Moated castle with the Emscher valley museum."),
    m("flottmann-hallen", "Flottmann-Hallen", "landmark", 0, "Alte Industriehallen, heute Kulturzentrum.", "Old industrial halls, now a cultural centre."),
  ],
  neuss: [
    m("clemens-sels-museum", "Clemens Sels Museum", "museum", null, "Kunst- und Stadtmuseum am Obertor.", "Art and city museum at the Obertor gate."),
    m("stadtgarten-neuss", "Stadtgarten Neuss", "nature", 0, "Park am Rand der Innenstadt.", "Park on the edge of the centre.", true),
  ],
  regensburg: [
    m("haus-der-bayerischen-geschichte", "Haus der Bayerischen Geschichte", "museum", null, "Museum zur Geschichte Bayerns an der Donau.", "Museum of Bavarian history on the Danube."),
    m("schloss-thurn-und-taxis", "Schloss Thurn und Taxis", "landmark", null, "Schloss der Fürstenfamilie, nur mit Führung.", "Palace of the princely family, guided tours only."),
  ],
  paderborn: [
    m("paderborner-dom", "Paderborner Dom", "landmark", 0, "Dom mit dem Dreihasenfenster.", "Cathedral with the Three Hares window."),
    m("schloss-neuhaus", "Schloss Neuhaus", "nature", 0, "Wasserschloss mit Schlosspark.", "Moated castle with a palace park.", true),
  ],
  ingolstadt: [
    m("medizinhistorisches-museum", "Deutsches Medizinhistorisches Museum", "museum", null, "Museum zur Geschichte der Medizin in der Alten Anatomie.", "Museum of the history of medicine in the Old Anatomy building."),
    m("asamkirche-ingolstadt", "Asamkirche Maria de Victoria", "landmark", null, "Barocksaal mit großem Deckenfresko.", "Baroque hall with a huge ceiling fresco."),
  ],
  offenbach: [
    m("buesing-park", "Büsing-Park", "nature", 0, "Park mit Palais in der Innenstadt.", "Park with a palace in the city centre.", true),
    m("isenburger-schloss", "Isenburger Schloss", "landmark", 0, "Renaissanceschloss am Main, von außen anzusehen.", "Renaissance palace on the Main, to see from outside.", true),
  ],
  wuerzburg: [
    m("festung-marienberg", "Festung Marienberg", "view", 0, "Festung über dem Main, das Gelände ist frei zugänglich.", "Fortress above the Main, the grounds are free to enter."),
    m("wuerzburger-dom", "Würzburger Dom", "landmark", 0, "Romanischer Dom St. Kilian.", "Romanesque St. Kilian's Cathedral."),
  ],
  fuerth: [
    m("rundfunkmuseum-fuerth", "Rundfunkmuseum Fürth", "museum", null, "Radio- und Fernsehmuseum im alten Grundig-Gebäude.", "Radio and TV museum in the old Grundig building."),
    m("juedisches-museum-franken", "Jüdisches Museum Franken", "museum", null, "Museum zur jüdischen Geschichte Frankens.", "Museum of Jewish history in Franconia."),
  ],
  ulm: [
    m("museum-brot-kunst", "Museum Brot und Kunst", "museum", null, "Museum über Brot und Ernährung.", "Museum about bread and food."),
    m("donauufer-ulm", "Donauufer & Stadtmauer", "landmark", 0, "Spaziergang auf der alten Stadtmauer an der Donau.", "Walk along the old city wall on the Danube.", true),
  ],
  heilbronn: [
    m("kilianskirche", "Kilianskirche", "landmark", 0, "Kirche mit Renaissance-Turm am Marktplatz.", "Church with a Renaissance tower on the market square."),
    m("wertwiesenpark", "Wertwiesenpark", "nature", 0, "Großer Park am Neckar.", "Large park on the Neckar.", true),
  ],
  pforzheim: [
    m("wildpark-pforzheim", "Wildpark Pforzheim", "zoo", 0, "Wildpark am Stadtrand, Eintritt frei.", "Wildlife park on the edge of town, free entry."),
    m("technisches-museum-pforzheim", "Technisches Museum", "museum", null, "Museum der Schmuck- und Uhrenindustrie.", "Museum of the jewellery and watch industry."),
  ],
  wolfsburg: [
    m("kunstmuseum-wolfsburg", "Kunstmuseum Wolfsburg", "museum", null, "Museum für moderne und zeitgenössische Kunst.", "Museum of modern and contemporary art."),
    m("allerpark", "Allerpark", "nature", 0, "Großer Freizeitpark mit See.", "Large leisure park with a lake.", true),
  ],
  goettingen: [
    m("altes-rathaus-goettingen", "Altes Rathaus", "landmark", 0, "Gotisches Rathaus am Markt.", "Gothic town hall on the market square."),
    m("forum-wissen", "Forum Wissen", "museum", 0, "Wissensmuseum der Universität.", "University museum of knowledge."),
  ],
  bottrop: [
    m("josef-albers-museum", "Josef Albers Museum Quadrat", "museum", null, "Museum für den Künstler Josef Albers.", "Museum for the artist Josef Albers."),
    m("alpincenter-bottrop", "alpincenter Bottrop", "sport", null, "Indoor-Skihalle auf einer Halde.", "Indoor ski slope on a spoil tip."),
  ],
  reutlingen: [
    m("marienkirche-reutlingen", "Marienkirche", "landmark", 0, "Gotische Kirche, Wahrzeichen der Stadt.", "Gothic church, the city's landmark."),
    m("tuebinger-tor", "Tübinger Tor", "landmark", 0, "Mittelalterliches Stadttor.", "Medieval city gate.", true),
  ],
  koblenz: [
    m("festung-ehrenbreitstein", "Festung Ehrenbreitstein", "view", null, "Große Festung über dem Rhein.", "Large fortress above the Rhine."),
    m("altstadt-koblenz", "Altstadt & Schängelbrunnen", "landmark", 0, "Altstadt mit dem bekannten Spuckbrunnen.", "Old town with the famous spitting fountain.", true),
  ],
  bremerhaven: [
    m("zoo-am-meer", "Zoo am Meer", "zoo", null, "Kleiner Zoo direkt am Weserdeich.", "Small zoo right on the Weser dyke."),
  ],
  recklinghausen: [
    m("ruhrfestspielhaus", "Ruhrfestspielhaus & Stadtgarten", "landmark", 0, "Festspielhaus der Ruhrfestspiele im Park.", "Ruhr Festival theatre in the park."),
    m("tiergarten-recklinghausen", "Tiergarten Recklinghausen", "zoo", null, "Kleiner Tierpark im Stadtgarten.", "Small zoo in the city park."),
  ],
  erlangen: [
    m("hugenottenplatz", "Hugenottenplatz & Altstadt", "landmark", 0, "Barocke Planstadt mit Hugenottenkirche.", "Baroque planned town with the Huguenot church.", true),
    m("botanischer-garten-erlangen", "Botanischer Garten Erlangen", "nature", 0, "Botanischer Garten der Universität.", "University botanic garden."),
    m("burgberg-erlangen", "Burgberg", "view", 0, "Hügel mit Blick über die Stadt, Ort der Bergkirchweih.", "Hill with views over the city, home of the Bergkirchweih fair.", true),
  ],
  bergischgladbach: [
    m("saaler-muehlensee", "Saaler Mühlensee", "nature", 0, "See mit Rundweg im Stadtteil Bensberg.", "Lake with a path around it in the Bensberg district.", true),
    m("schloss-bensberg", "Schloss Bensberg", "landmark", 0, "Barockschloss (heute Hotel), von außen anzusehen.", "Baroque palace (now a hotel), to see from outside.", true),
    m("villa-zanders", "Villa Zanders", "museum", null, "Städtische Galerie in einer Fabrikantenvilla.", "City art gallery in a factory owner's villa."),
  ],
  jena: [
    m("jentower", "JenTower", "view", null, "Hochhaus mit Aussichtsplattform.", "High-rise with a viewing platform."),
    m("optisches-museum", "Deutsches Optisches Museum", "museum", null, "Museum zur Geschichte der Optik.", "Museum of the history of optics."),
  ],
  trier: [
    m("kaiserthermen", "Kaiserthermen", "landmark", null, "Ruinen römischer Thermen (UNESCO-Welterbe).", "Ruins of Roman baths (UNESCO World Heritage)."),
  ],
  remscheid: [
    m("stadtpark-remscheid", "Stadtpark Remscheid", "nature", 0, "Großer Park am Rand der Innenstadt.", "Large park on the edge of the centre.", true),
    m("deutsches-werkzeugmuseum", "Deutsches Werkzeugmuseum", "museum", null, "Museum zur Geschichte der Werkzeuge.", "Museum of the history of tools."),
    m("lenneper-altstadt", "Lenneper Altstadt", "landmark", 0, "Altstadt mit bergischen Schieferhäusern.", "Old town with slate-clad Bergisch houses.", true),
  ],
  salzgitter: [
    m("salzgitter-bad-altstadt", "Altstadt Salzgitter-Bad", "landmark", 0, "Fachwerk-Altstadt mit Kurpark.", "Half-timbered old town with a spa park.", true),
    m("salzgitter-hoehenzug", "Salzgitter-Höhenzug", "nature", 0, "Bewaldeter Höhenzug mit Wanderwegen.", "Wooded ridge with hiking trails.", true),
  ],
  moers: [
    m("freizeitpark-moers", "Freizeitpark Moers", "nature", 0, "Großer Park mit Spielplätzen und See.", "Large park with playgrounds and a lake.", true),
    m("altstadt-moers", "Altstadt Moers", "landmark", 0, "Altstadt mit Fußgängerzone rund ums Schloss.", "Old town with a pedestrian zone around the castle.", true),
    m("halde-rheinpreussen", "Halde Rheinpreußen & Geleucht", "view", 0, "Halde mit begehbarer Grubenlampe als Aussichtspunkt.", "Spoil tip with a walk-in miner's lamp as a viewpoint."),
  ],
  siegen: [
    m("unteres-schloss", "Unteres Schloss", "landmark", 0, "Barockes Schloss in der Altstadt.", "Baroque palace in the old town."),
    m("nikolaikirche-siegen", "Nikolaikirche", "landmark", 0, "Kirche mit dem goldenen Krönchen auf dem Turm.", "Church with the golden crown on its tower."),
    m("museum-gegenwartskunst-siegen", "Museum für Gegenwartskunst", "museum", null, "Museum für zeitgenössische Kunst.", "Museum of contemporary art."),
  ],
  hildesheim: [
    m("roemer-pelizaeus-museum", "Roemer- und Pelizaeus-Museum", "museum", null, "Bekannt für seine Ägypten-Sammlung.", "Known for its Egyptian collection."),
    m("st-michaelis-hildesheim", "St. Michaelis", "landmark", 0, "Romanische Kirche (UNESCO-Welterbe).", "Romanesque church (UNESCO World Heritage)."),
  ],
  cottbus: [
    m("altmarkt-cottbus", "Altmarkt", "landmark", 0, "Historischer Marktplatz mit Barockhäusern.", "Historic market square with Baroque houses.", true),
    m("tierpark-cottbus", "Tierpark Cottbus", "zoo", null, "Tierpark im Spreeauenpark.", "Zoo in the Spree meadows park."),
  ],
  guetersloh: [
    m("stadtpark-guetersloh", "Stadtpark Gütersloh", "nature", 0, "Großer Park am Rand der Innenstadt.", "Large park on the edge of the centre.", true),
    m("stadtmuseum-guetersloh", "Stadtmuseum Gütersloh", "museum", null, "Museum zur Stadt- und Industriegeschichte.", "Museum of city and industrial history."),
    m("dreiecksplatz", "Dreiecksplatz & Theater", "landmark", 0, "Zentraler Platz mit dem Theater Gütersloh.", "Central square with the Gütersloh theatre.", true),
  ],
  kaiserslautern: [
    m("pfalzgalerie", "mpk – Museum Pfalzgalerie", "museum", null, "Kunstmuseum der Pfalz.", "Palatinate art museum."),
    m("humbergturm", "Humbergturm", "view", null, "Aussichtsturm im Pfälzerwald.", "Lookout tower in the Palatinate Forest."),
  ],
  schwerin: [
    m("staatliches-museum-schwerin", "Staatliches Museum Schwerin", "museum", null, "Kunstmuseum mit niederländischen Malern.", "Art museum with Dutch masters."),
    m("pfaffenteich", "Pfaffenteich", "nature", 0, "See mitten in der Altstadt mit Rundweg.", "Lake in the old town with a path around it.", true),
  ],
  witten: [
    m("ruhrtal-witten", "Ruhrtal & Burgruine Hardenstein", "nature", 0, "Wanderweg an der Ruhr zur Burgruine.", "Trail along the Ruhr to a castle ruin.", true),
    m("maerkisches-museum-witten", "Märkisches Museum", "museum", null, "Kunstmuseum für deutsche Kunst des 20. Jahrhunderts.", "Museum of 20th century German art."),
  ],
  hanau: [
    m("wilhelmsbad", "Staatspark Wilhelmsbad", "nature", 0, "Historischer Kurpark mit Burgruine und Karussell.", "Historic spa park with a castle ruin and carousel.", true),
    m("deutsches-goldschmiedehaus", "Deutsches Goldschmiedehaus", "museum", null, "Ausstellungen zu Gold- und Silberschmiedekunst.", "Exhibitions of gold and silver craft."),
  ],
  gera: [
    m("otto-dix-haus", "Otto-Dix-Haus", "museum", null, "Geburtshaus des Malers Otto Dix.", "Birthplace of the painter Otto Dix."),
    m("hofwiesenpark", "Hofwiesenpark", "nature", 0, "Großer Park an der Weißen Elster.", "Large park on the White Elster river.", true),
  ],
  iserlohn: [
    m("seilersee", "Seilersee", "nature", 0, "See mit Rundweg am Stadtrand.", "Lake with a path around it on the edge of town.", true),
    m("danzturm", "Danzturm", "view", null, "Aussichtsturm im Stadtwald.", "Lookout tower in the city forest."),
    m("altstadt-iserlohn", "Altstadt & Bauernkirche", "landmark", 0, "Kleine Altstadt mit der alten Bauernkirche.", "Small old town with the old farmers' church.", true),
  ],
  esslingen: [
    m("stadtkirche-st-dionys", "Stadtkirche St. Dionys", "landmark", 0, "Gotische Kirche mit zwei durch eine Brücke verbundenen Türmen.", "Gothic church with two towers linked by a bridge."),
    m("altes-rathaus-esslingen", "Altes Rathaus", "landmark", 0, "Fachwerk-Rathaus mit Renaissance-Fassade und Glockenspiel.", "Half-timbered town hall with a Renaissance front and chimes.", true),
    m("esslinger-weinberge", "Weinberge & Neckarhalde", "nature", 0, "Wanderwege durch die Weinberge über der Stadt.", "Trails through the vineyards above the city.", true),
  ],
  ludwigsburg: [
    m("marktplatz-ludwigsburg", "Marktplatz Ludwigsburg", "landmark", 0, "Barocker Marktplatz mit zwei Kirchen.", "Baroque market square with two churches.", true),
    m("schloss-favorite-ludwigsburg", "Schloss Favorite", "landmark", null, "Kleines Jagdschloss im Favoritepark.", "Small hunting lodge in Favorite Park."),
  ],
  dueren: [
    m("annakirche-dueren", "St. Anna", "landmark", 0, "Hauptkirche der Stadt, Wallfahrtsort.", "The city's main church and a pilgrimage site."),
    m("dueren-stadtpark", "Stadtpark & Theodor-Heuss-Park", "nature", 0, "Parks in der Innenstadt.", "Parks in the city centre.", true),
    m("burgau", "Schloss Burgau", "landmark", 0, "Wasserschloss am Stadtrand, von außen anzusehen.", "Moated castle on the edge of town, to see from outside.", true),
  ],
  zwickau: [
    m("robert-schumann-haus", "Robert-Schumann-Haus", "museum", null, "Geburtshaus des Komponisten Robert Schumann.", "Birthplace of the composer Robert Schumann."),
    m("schwanenteich-zwickau", "Schwanenteich", "nature", 0, "Park mit See nahe der Innenstadt.", "Park with a lake near the centre.", true),
  ],
  tuebingen: [
    m("stiftskirche-tuebingen", "Stiftskirche", "landmark", 0, "Spätgotische Kirche am Holzmarkt.", "Late Gothic church on the Holzmarkt."),
    m("marktplatz-tuebingen", "Marktplatz & Rathaus", "landmark", 0, "Marktplatz mit bemaltem Rathaus.", "Market square with the painted town hall.", true),
  ],
  flensburg: [
    m("nordertor", "Nordertor", "landmark", 0, "Stadttor von 1595, Wahrzeichen der Stadt.", "City gate from 1595, the city's landmark.", true),
    m("schifffahrtsmuseum-flensburg", "Flensburger Schifffahrtsmuseum", "museum", null, "Museum zur Seefahrt und zum Rumhandel.", "Museum of seafaring and the rum trade."),
  ],
  ratingen: [
    m("ratinger-altstadt", "Altstadt & Dumeklemmer", "landmark", 0, "Kleine Altstadt mit Stadtmauer und Dumeklemmer-Brunnen.", "Small old town with city walls and the Dumeklemmer fountain.", true),
    m("haus-zum-haus", "Wasserburg Haus zum Haus", "landmark", 0, "Mittelalterliche Wasserburg, von außen anzusehen.", "Medieval moated castle, to see from outside.", true),
  ],
  // ---- Wave 4 (10 Dec 2026): 4 places per city. 0 = free, null = entry fee. ----
  hamm: [
    m("maximilianpark-hamm", "Maximilianpark", "nature", null, "Park auf altem Zechengelände mit dem Glaselefanten.", "Park on a former colliery site with the glass elephant."),
    m("gustav-luebcke-museum", "Gustav-Lübcke-Museum", "museum", null, "Stadtmuseum mit Ägypten-Sammlung und Kunst.", "City museum with an Egyptian collection and art."),
    m("sri-kamadchi-ampal-tempel", "Sri-Kamadchi-Ampal-Tempel", "landmark", 0, "Großer hinduistischer Tempel im südindischen Stil.", "Large Hindu temple in South Indian style."),
    m("pauluskirche-hamm", "Pauluskirche", "landmark", 0, "Gotische Hauptkirche am Marktplatz.", "Gothic main church on the market square."),
  ],
  luenen: [
    m("seepark-luenen", "Seepark Lünen", "nature", 0, "Park mit See auf dem Gelände der Landesgartenschau 1996.", "Park with a lake on the 1996 garden show site.", true),
    m("horstmarer-see", "Horstmarer See", "nature", 0, "See mit Rundweg im Norden der Stadt.", "Lake with a walking loop in the north of the city.", true),
    m("schloss-schwansbell", "Schloss Schwansbell", "landmark", 0, "Wasserschloss im Park, von außen anzusehen.", "Moated castle in a park, to see from outside.", true),
    m("museum-luenen", "Museum der Stadt Lünen", "museum", null, "Stadtgeschichte im Haus Schwansbell.", "City history museum at Schwansbell."),
  ],
  unna: [
    m("lichtkunst-unna", "Zentrum für Internationale Lichtkunst", "museum", null, "Lichtkunst in den Kellern einer alten Brauerei.", "Light art in the cellars of an old brewery."),
    m("altstadt-unna", "Altstadt & Marktplatz", "landmark", 0, "Fachwerk-Altstadt rund um den Markt.", "Half-timbered old town around the market.", true),
    m("kurpark-koenigsborn", "Kurpark Königsborn", "nature", 0, "Park am alten Gradierwerk.", "Park by the old salt graduation house.", true),
    m("stadtkirche-unna", "Evangelische Stadtkirche", "landmark", 0, "Gotische Hallenkirche in der Altstadt.", "Gothic hall church in the old town."),
  ],
  marl: [
    m("skulpturenmuseum-glaskasten", "Skulpturenmuseum Glaskasten", "museum", null, "Museum für Skulpturen, viele Werke stehen draußen in der Stadt.", "Sculpture museum, many works stand outside in the city."),
    m("rathaus-marl", "Rathaus Marl", "landmark", 0, "Denkmalgeschütztes Rathaus der 1960er mit Hängehochhäusern.", "Listed 1960s town hall with suspended towers.", true),
    m("citysee-marl", "City-See", "nature", 0, "See zwischen Rathaus und Marler Stern.", "Lake between the town hall and the Marler Stern.", true),
    m("haard-marl", "Die Haard", "nature", 0, "Großes Waldgebiet mit Wanderwegen.", "Large forest with hiking trails.", true),
  ],
  gladbeck: [
    m("wasserschloss-wittringen", "Wasserschloss Wittringen", "landmark", 0, "Wasserschloss im Park, von außen anzusehen.", "Moated castle in a park, to see from outside.", true),
    m("museum-gladbeck", "Museum der Stadt Gladbeck", "museum", null, "Stadtmuseum im Schloss Wittringen.", "City museum inside Wittringen castle."),
    m("halde-mottbruch", "Halde Mottbruch", "view", 0, "Bergbauhalde mit Blick über das Ruhrgebiet.", "Mining heap with a view over the Ruhr area.", true),
    m("freizeitstaette-wittringen", "Freizeitstätte Wittringen", "nature", 0, "Großer Park mit Teichen rund um das Schloss.", "Large park with ponds around the castle.", true),
  ],
  dorsten: [
    m("juedisches-museum-westfalen", "Jüdisches Museum Westfalen", "museum", null, "Museum zu jüdischem Leben in Westfalen.", "Museum of Jewish life in Westphalia."),
    m("altstadt-dorsten", "Altstadt Dorsten", "landmark", 0, "Kleine Altstadt mit Marktplatz und St. Agatha.", "Small old town with market square and St. Agatha.", true),
    m("schloss-lembeck", "Schloss Lembeck", "landmark", null, "Wasserschloss mit Museum und Park.", "Moated castle with a museum and park."),
    m("tueshaus-muehle", "Tüshaus-Mühle", "landmark", 0, "Historische Wassermühle in Deuten.", "Historic watermill in Deuten.", true),
  ],
  castroprauxel: [
    m("schloss-bladenhorst", "Schloss Bladenhorst", "landmark", 0, "Wasserschloss, von außen anzusehen.", "Moated castle, to see from outside.", true),
    m("haus-goldschmieding", "Haus Goldschmieding", "landmark", 0, "Renaissance-Wasserschloss, heute Restaurant.", "Renaissance moated house, now a restaurant.", true),
    m("halde-schwerin", "Halde Schwerin", "view", 0, "Halde mit großer Sonnenuhr und Rundblick.", "Mining heap with a big sundial and panorama.", true),
    m("europaplatz-castrop", "Europaplatz", "landmark", 0, "Platz mit Rathaus und Stadthalle von Arne Jacobsen.", "Square with town hall and city hall by Arne Jacobsen.", true),
  ],
  herten: [
    m("schloss-herten", "Schloss Herten & Schlosspark", "nature", 0, "Wasserschloss mit großem Park.", "Moated castle with a large park.", true),
    m("halde-hoheward", "Halde Hoheward", "view", 0, "Große Halde mit Horizontobservatorium und Rundblick.", "Large heap with a horizon observatory and panorama.", true),
    m("zeche-ewald", "Zeche Ewald", "landmark", 0, "Alte Zeche mit Fördertürmen, heute Freizeitort.", "Former colliery with headframes, now a leisure site.", true),
    m("copa-ca-backum", "Copa Ca Backum", "pool", null, "Hallen- und Freibad mit Rutschen.", "Indoor and outdoor pool with slides."),
  ],
  velbert: [
    m("schloss-beschlaegemuseum", "Deutsches Schloss- und Beschlägemuseum", "museum", null, "Museum zu Schlössern und Schlüsseln aus 4.000 Jahren.", "Museum of locks and keys from 4,000 years."),
    m("panoramaradweg-niederbergbahn", "Panoramaradweg Niederbergbahn", "nature", 0, "Rad- und Fußweg auf alter Bahntrasse.", "Cycling and walking path on an old railway line.", true),
    m("schloss-hardenberg", "Schloss Hardenberg", "landmark", 0, "Wasserschloss in Neviges, von außen anzusehen.", "Moated castle in Neviges, to see from outside.", true),
    m("mariendom-neviges", "Mariendom Neviges", "landmark", 0, "Wallfahrtskirche aus Beton von Gottfried Böhm.", "Concrete pilgrimage church by Gottfried Böhm."),
  ],
  hilden: [
    m("wilhelm-fabry-museum", "Wilhelm-Fabry-Museum", "museum", null, "Museum zur Geschichte der Medizin und Kunst.", "Museum of medical history and art."),
    m("stadtpark-hilden", "Stadtpark Hilden", "nature", 0, "Park am Rand der Innenstadt.", "Park on the edge of the centre.", true),
    m("elbsee", "Elbsee", "nature", 0, "Baggersee mit Wanderweg im Hildener Süden.", "Former gravel lake with a walking path.", true),
    m("alter-markt-hilden", "Alter Markt & Reformationskirche", "landmark", 0, "Altstadtplatz mit romanischer Kirche.", "Old town square with a Romanesque church.", true),
  ],
  langenfeld: [
    m("haus-graven", "Wasserburg Haus Graven", "landmark", 0, "Mittelalterliche Wasserburg, von außen anzusehen.", "Medieval moated castle, to see from outside.", true),
    m("freizeitpark-langfort", "Freizeitpark Langfort", "nature", 0, "Park mit Seen und Spielplätzen.", "Park with lakes and playgrounds.", true),
    m("wasserski-langenfeld", "Wasserski Langenfeld", "sport", null, "Wasserskianlage auf einem Baggersee.", "Cable water-ski park on a lake."),
    m("hauptstrasse-langenfeld", "Hauptstraße & Marktplatz", "landmark", 0, "Fußgängerzone mit Marktplatz.", "Pedestrian zone with the market square.", true),
  ],
  minden: [
    m("dom-minden", "Dom zu Minden", "landmark", 0, "Romanisch-gotischer Dom mit Domschatz.", "Romanesque-Gothic cathedral with a treasury."),
    m("wasserstrassenkreuz-minden", "Wasserstraßenkreuz Minden", "landmark", 0, "Kanalbrücke, auf der der Mittellandkanal die Weser überquert.", "Canal bridge where the Mittelland Canal crosses the Weser.", true),
    m("preussenmuseum-minden", "LWL-Preußenmuseum", "museum", null, "Museum zur Geschichte Preußens in Westfalen.", "Museum of Prussian history in Westphalia."),
    m("kaiser-wilhelm-denkmal-porta", "Kaiser-Wilhelm-Denkmal (Porta Westfalica)", "view", 0, "Großes Denkmal mit Blick über das Wesertal, nahe Minden.", "Large monument with a view over the Weser valley, near Minden.", true),
  ],
  viersen: [
    m("skulpturensammlung-viersen", "Skulpturensammlung Viersen", "museum", 0, "Skulpturenpark im Casinogarten.", "Sculpture park in the Casino garden.", true),
    m("hoher-busch", "Hoher Busch & Aussichtsturm", "view", 0, "Wald mit Aussichtsturm über die Stadt.", "Forest with a lookout tower over the city.", true),
    m("galerie-im-park-viersen", "Städtische Galerie im Park", "museum", null, "Kunstgalerie im Park.", "Art gallery in the park."),
    m("remigiuskirche-viersen", "St. Remigius", "landmark", 0, "Gotische Hauptkirche der Stadt.", "Gothic main church of the city."),
  ],
  rheine: [
    m("saline-gottesgabe", "Saline Gottesgabe", "landmark", 0, "Alte Saline mit Gradierwerk im Salinenpark.", "Old saltworks with a graduation house in a park.", true),
    m("naturzoo-rheine", "NaturZoo Rheine", "zoo", null, "Zoo mit Affenwald und Storchenkolonie.", "Zoo with a monkey forest and a stork colony."),
    m("kloster-bentlage", "Kloster Bentlage", "museum", null, "Altes Kloster mit Museum und Kunst.", "Former monastery with a museum and art."),
    m("emswehr-rheine", "Emswehr & Altstadt", "landmark", 0, "Altstadt am Wehr der Ems.", "Old town by the weir on the Ems.", true),
  ],
  arnsberg: [
    m("altstadt-arnsberg", "Altstadt & Glockenturm", "landmark", 0, "Altstadt auf dem Bergrücken mit Glockenturm.", "Old town on a ridge with a bell tower.", true),
    m("schlossruine-arnsberg", "Schlossruine Arnsberg", "view", 0, "Burgruine mit Blick über das Ruhrtal.", "Castle ruins with a view over the Ruhr valley.", true),
    m("sauerland-museum", "Sauerland-Museum", "museum", null, "Regionalmuseum zur Geschichte des Sauerlands.", "Regional museum of Sauerland history."),
    m("wildwald-vosswinkel", "Wildwald Vosswinkel", "zoo", null, "Wildpark mit Rotwild und Wildschweinen.", "Wildlife park with red deer and wild boar."),
  ],
  lippstadt: [
    m("marienkirche-lippstadt", "Große Marienkirche", "landmark", 0, "Gotische Kirche in der Altstadt.", "Gothic church in the old town."),
    m("stiftsruine-lippstadt", "Stiftsruine", "landmark", 0, "Ruine einer gotischen Stiftskirche.", "Ruins of a Gothic collegiate church.", true),
    m("gruener-winkel-lippstadt", "Grüner Winkel", "nature", 0, "Park an der Lippe am Rand der Altstadt.", "Park on the Lippe at the edge of the old town.", true),
    m("altstadt-lippstadt", "Altstadt & Rathaus", "landmark", 0, "Altstadt mit Rathaus und Wasserläufen.", "Old town with town hall and small canals.", true),
  ],
  troisdorf: [
    m("burg-wissem", "Burg Wissem & Bilderbuchmuseum", "museum", null, "Bilderbuchmuseum in einer Wasserburg mit Park.", "Picture-book museum in a moated castle with a park."),
    m("wahner-heide", "Wahner Heide", "nature", 0, "Heidelandschaft mit Wanderwegen.", "Heathland with hiking trails.", true),
    m("siegaue-troisdorf", "Siegaue", "nature", 0, "Flussauen an der Sieg mit Radwegen.", "Floodplains of the Sieg with cycle paths.", true),
    m("fischereimuseum-bergheim", "Fischereimuseum Bergheim an der Sieg", "museum", null, "Kleines Museum zur Fischerei an der Sieg.", "Small museum on fishing on the Sieg."),
  ],
  sanktaugustin: [
    m("hangelarer-heide", "Hangelarer Heide", "nature", 0, "Naturschutzgebiet mit Heide und Sanddünen.", "Nature reserve with heath and sand dunes.", true),
    m("siegaue-sankt-augustin", "Siegaue", "nature", 0, "Flussauen an der Sieg mit Radwegen.", "Floodplains of the Sieg with cycle paths.", true),
    m("flugplatz-hangelar", "Flugplatz Bonn/Hangelar", "landmark", 0, "Kleiner Flugplatz, Starts und Landungen von außen zu sehen.", "Small airfield, watch take-offs from outside.", true),
    m("kloster-sankt-augustin", "Steyler Missionare & Klosterkirche", "landmark", 0, "Klosteranlage mit Kirche im Ortszentrum.", "Monastery with a church in the centre."),
  ],
  bocholt: [
    m("textilwerk-bocholt", "TextilWerk Bocholt", "museum", null, "LWL-Museum in einer alten Weberei.", "LWL museum in an old weaving mill."),
    m("historisches-rathaus-bocholt", "Historisches Rathaus", "landmark", 0, "Rathaus im Stil der Renaissance am Markt.", "Renaissance town hall on the market.", true),
    m("aasee-bocholt", "Aasee Bocholt", "nature", 0, "See mit Rundweg am Stadtrand.", "Lake with a walking loop on the edge of town.", true),
    m("st-georg-bocholt", "St. Georg", "landmark", 0, "Gotische Hauptkirche der Stadt.", "Gothic main church of the city."),
  ],
  detmold: [
    m("hermannsdenkmal", "Hermannsdenkmal", "view", null, "Großes Denkmal im Teutoburger Wald, Aufstieg kostet Eintritt.", "Large monument in the Teutoburg Forest, climbing it costs a fee."),
    m("freilichtmuseum-detmold", "LWL-Freilichtmuseum Detmold", "museum", null, "Großes Freilichtmuseum mit alten Höfen.", "Large open-air museum with old farms."),
    m("adlerwarte-berlebeck", "Adlerwarte Berlebeck", "zoo", null, "Greifvogelpark mit Flugvorführungen.", "Bird of prey park with flight shows."),
    m("residenzschloss-detmold", "Fürstliches Residenzschloss", "museum", null, "Renaissance-Schloss mit Führungen.", "Renaissance palace with guided tours."),
  ],
  badsalzuflen: [
    m("kurpark-bad-salzuflen", "Kurpark & Gradierwerke", "nature", 0, "Kurpark mit Gradierwerken zum Durchatmen.", "Spa park with salt graduation houses."),
    m("altstadt-bad-salzuflen", "Altstadt Bad Salzuflen", "landmark", 0, "Fachwerk-Altstadt mit Salzhof.", "Half-timbered old town with the Salzhof.", true),
    m("vitasol-therme", "VitaSol Therme", "pool", null, "Thermalbad mit Sole und Sauna.", "Thermal brine pool with sauna."),
    m("leopoldsprudel", "Leopoldsprudel", "landmark", 0, "Solequelle im Kurpark.", "Brine spring in the spa park."),
  ],
  luedenscheid: [
    m("phaenomenta-luedenscheid", "Phänomenta Lüdenscheid", "museum", null, "Mitmach-Museum für Physik und Technik.", "Hands-on science and technology museum."),
    m("museen-luedenscheid", "Museen der Stadt Lüdenscheid", "museum", null, "Stadtgeschichte und Kunst.", "City history and art."),
    m("altstadt-luedenscheid", "Altstadt & Erlöserkirche", "landmark", 0, "Kleine Altstadt rund um die Erlöserkirche.", "Small old town around the Church of the Redeemer.", true),
    m("stadtpark-luedenscheid", "Stadtpark Lüdenscheid", "nature", 0, "Park am Rand der Innenstadt.", "Park on the edge of the centre.", true),
  ],
  dinslaken: [
    m("burg-dinslaken", "Burg Dinslaken", "landmark", 0, "Alte Burg, heute Rathaus, mit Burgtheater.", "Old castle, now the town hall, with an open-air theatre.", true),
    m("rotbachtal", "Rotbachtal", "nature", 0, "Bachtal mit Wanderwegen.", "Stream valley with hiking trails.", true),
    m("bergpark-lohberg", "Bergpark Lohberg", "nature", 0, "Park auf altem Zechengelände mit Halde.", "Park on a former colliery site with a heap.", true),
    m("museum-voswinckelshof", "Museum Voswinckelshof", "museum", null, "Stadtmuseum in einem alten Hof.", "City museum in an old farmstead."),
  ],
  wesel: [
    m("willibrordi-dom", "Willibrordi-Dom", "landmark", 0, "Große spätgotische Kirche.", "Large late Gothic church."),
    m("berliner-tor-wesel", "Berliner Tor", "landmark", 0, "Barockes Festungstor.", "Baroque fortress gate.", true),
    m("zitadelle-wesel", "Zitadelle Wesel & Preußen-Museum", "museum", null, "Festung mit Museum zur preußischen Geschichte.", "Fortress with a museum of Prussian history."),
    m("rheinpromenade-wesel", "Rheinpromenade", "nature", 0, "Uferweg am Rhein mit Blick auf die Brücke.", "Riverside path on the Rhine with a view of the bridge.", true),
  ],
  herford: [
    m("marta-herford", "MARTa Herford", "museum", null, "Museum für Kunst und Design von Frank Gehry.", "Art and design museum by Frank Gehry."),
    m("muensterkirche-herford", "Münsterkirche", "landmark", 0, "Eine der ältesten Hallenkirchen Westfalens.", "One of the oldest hall churches in Westphalia."),
    m("altstadt-herford", "Altstadt & Linnenbauerplatz", "landmark", 0, "Altstadt mit Fachwerk und Plätzen.", "Old town with half-timbered houses and squares.", true),
    m("h2o-herford", "H2O Herford", "pool", null, "Erlebnisbad mit Sauna.", "Leisure pool with sauna."),
  ],
  kerpen: [
    m("kartbahn-kerpen", "Erftlandring Kartbahn Kerpen", "fun", null, "Kartbahn, auf der Michael Schumacher anfing.", "Go-kart track where Michael Schumacher started."),
    m("kerpener-bruch", "Kerpener Bruch", "nature", 0, "Naturschutzgebiet mit Wanderwegen.", "Nature reserve with hiking trails.", true),
    m("st-martinus-kerpen", "St. Martinus", "landmark", 0, "Kirche im Ortskern von Kerpen.", "Church in the centre of Kerpen."),
    m("terra-nova-hambach", "Aussichtspunkt :terra nova", "view", 0, "Blick in den Tagebau Hambach, nahe Kerpen.", "View into the Hambach open-pit mine, near Kerpen.", true),
  ],
  bergheim: [
    m("aachener-tor-bergheim", "Aachener Tor & Altstadt", "landmark", 0, "Altes Stadttor in der kleinen Altstadt.", "Old city gate in the small old town.", true),
    m("schloss-paffendorf", "Schloss Paffendorf", "landmark", 0, "Wasserschloss mit freiem Park.", "Moated castle with a free park.", true),
    m("glessener-hoehe", "Glessener Höhe", "view", 0, "Aufgeforstete Halde mit Rundblick.", "Reforested heap with a panorama.", true),
    m("erftaue-bergheim", "Erftaue", "nature", 0, "Flussaue der Erft mit Radwegen.", "Erft floodplain with cycle paths.", true),
  ],
  huerth: [
    m("otto-maigler-see", "Otto-Maigler-See", "nature", 0, "Badesee und Wandergebiet in der Ville.", "Swimming lake and hiking area in the Ville.", true),
    m("ville-seen", "Naturpark Rheinland (Ville-Seen)", "nature", 0, "Seenplatte im Wald mit Wanderwegen.", "Forest lakes with hiking trails.", true),
    m("knapsacker-huegel", "Knapsacker Hügel", "view", 0, "Aussichtspunkt über das Chemie- und Braunkohlerevier.", "Lookout over the chemical and lignite area.", true),
    m("burg-efferen", "Burg Efferen", "landmark", 0, "Kleine Wasserburg, von außen anzusehen.", "Small moated castle, to see from outside.", true),
  ],
  dormagen: [
    m("zons", "Zons", "landmark", 0, "Mittelalterliche Zollfeste mit Stadtmauer am Rhein.", "Medieval customs town with walls on the Rhine.", true),
    m("kloster-knechtsteden", "Kloster Knechtsteden", "landmark", 0, "Romanische Klosterbasilika im Wald.", "Romanesque monastery basilica in the woods."),
    m("tierpark-tannenbusch", "Tierpark Tannenbusch", "zoo", 0, "Kostenloser Tierpark mit heimischen Tieren.", "Free animal park with native animals."),
    m("kreismuseum-zons", "Kreismuseum Zons", "museum", null, "Museum in der Zollfeste Zons.", "Museum inside the Zons fortress."),
  ],
  grevenbroich: [
    m("villa-erckens", "Museum Villa Erckens", "museum", null, "Stadtmuseum in einer Fabrikantenvilla.", "City museum in a manufacturer's villa."),
    m("schloss-huelchrath", "Schloss Hülchrath", "landmark", 0, "Burg, von außen anzusehen.", "Castle, to see from outside.", true),
    m("wildfreigehege-bend", "Wildfreigehege Bend", "zoo", 0, "Wildgehege im Bend-Park.", "Wildlife enclosure in Bend park.", true),
    m("kloster-langwaden", "Kloster Langwaden", "landmark", 0, "Zisterzienserkloster mit Kirche.", "Cistercian monastery with a church."),
  ],
  meerbusch: [
    m("haus-meer", "Haus Meer", "nature", 0, "Park mit Resten eines alten Klosters.", "Park with remains of an old convent.", true),
    m("lanker-rheinufer", "Rheinufer Langst-Kierst", "nature", 0, "Rheinwiesen und Fähre nach Kaiserswerth.", "Rhine meadows and the ferry to Kaiserswerth.", true),
    m("ilvericher-altrheinschlinge", "Ilvericher Altrheinschlinge", "nature", 0, "Naturschutzgebiet an einem alten Rheinarm.", "Nature reserve on an old Rhine arm.", true),
    m("alter-kirchturm-buederich", "Alter Kirchturm Büderich", "landmark", 0, "Romanischer Turm mit Gedenkstätte.", "Romanesque tower with a memorial.", true),
  ],
  euskirchen: [
    m("tuchfabrik-mueller", "LVR-Industriemuseum Tuchfabrik Müller", "museum", null, "Tuchfabrik, die seit 1961 fast unverändert ist.", "Cloth factory almost unchanged since 1961."),
    m("st-martin-euskirchen", "Altstadt & St. Martin", "landmark", 0, "Altstadt mit romanischer Kirche.", "Old town with a Romanesque church."),
    m("thermen-euskirchen", "Thermen & Badewelt Euskirchen", "pool", null, "Große Therme mit Palmen.", "Large spa with palm trees."),
    m("freilichtmuseum-kommern", "LVR-Freilichtmuseum Kommern", "museum", null, "Freilichtmuseum mit alten Häusern, nahe Euskirchen.", "Open-air museum with old houses, near Euskirchen."),
  ],
  stolberg: [
    m("burg-stolberg", "Burg Stolberg", "landmark", 0, "Burg über der Altstadt, Innenhof frei.", "Castle above the old town, courtyard free."),
    m("altstadt-stolberg", "Altstadt & Kupferhöfe", "landmark", 0, "Altstadt mit alten Kupferhöfen.", "Old town with historic copper works.", true),
    m("zinkhuetter-hof", "Museum Zinkhütter Hof", "museum", null, "Museum zur Industrie- und Sozialgeschichte.", "Museum of industrial and social history."),
    m("schlangenberg-stolberg", "Schlangenberg", "nature", 0, "Naturschutzgebiet mit Galmeiflora.", "Nature reserve with rare zinc-soil plants.", true),
  ],
  eschweiler: [
    m("blausteinsee", "Blausteinsee", "nature", 0, "See in einem alten Tagebau mit Rundweg.", "Lake in a former open-pit mine with a loop path.", true),
    m("indemann", "Indemann", "view", null, "Aussichtsturm in Form eines Roboters, nahe Eschweiler.", "Robot-shaped lookout tower, near Eschweiler."),
    m("burg-roethgen", "Burg Röthgen", "landmark", 0, "Alte Burg, von außen anzusehen.", "Old castle, to see from outside.", true),
    m("st-peter-paul-eschweiler", "St. Peter und Paul", "landmark", 0, "Hauptkirche am Markt.", "Main church on the market."),
  ],
  hattingen: [
    m("altstadt-hattingen", "Altstadt Hattingen", "landmark", 0, "Fachwerk-Altstadt mit Bügeleisenhaus.", "Half-timbered old town with the 'flat-iron house'.", true),
    m("henrichshuette", "LWL-Museum Henrichshütte", "museum", null, "Hochofen-Museum zum Begehen.", "Blast furnace museum you can walk through."),
    m("burg-blankenstein", "Burg Blankenstein", "view", 0, "Burg mit Blick ins Ruhrtal, Gelände frei.", "Castle with a view of the Ruhr valley, grounds free."),
    m("isenburg-hattingen", "Isenburg", "landmark", 0, "Burgruine im Wald über der Ruhr.", "Castle ruins in the woods above the Ruhr.", true),
  ],
  bayreuth: [
    m("markgraefliches-opernhaus", "Markgräfliches Opernhaus", "landmark", null, "Barockes Opernhaus, UNESCO-Welterbe.", "Baroque opera house, UNESCO World Heritage."),
    m("hofgarten-bayreuth", "Hofgarten", "nature", 0, "Park am Neuen Schloss.", "Park by the New Palace.", true),
    m("eremitage-bayreuth", "Eremitage", "nature", 0, "Barocker Park mit Wasserspielen.", "Baroque park with fountains.", true),
    m("haus-wahnfried", "Richard Wagner Museum (Haus Wahnfried)", "museum", null, "Wohnhaus von Richard Wagner.", "Richard Wagner's home."),
  ],
  bamberg: [
    m("altes-rathaus-bamberg", "Altes Rathaus", "landmark", 0, "Rathaus mitten in der Regnitz, UNESCO-Altstadt.", "Town hall in the middle of the Regnitz river, UNESCO old town.", true),
    m("bamberger-dom", "Bamberger Dom", "landmark", 0, "Kaiserdom mit dem Bamberger Reiter.", "Imperial cathedral with the Bamberg Horseman."),
    m("rosengarten-bamberg", "Rosengarten der Neuen Residenz", "nature", 0, "Rosengarten mit Blick über die Altstadt.", "Rose garden with a view over the old town."),
    m("klein-venedig", "Klein-Venedig", "landmark", 0, "Alte Fischerhäuser am Fluss.", "Old fishermen's houses on the river.", true),
  ],
  landshut: [
    m("burg-trausnitz", "Burg Trausnitz", "museum", null, "Burg über der Stadt mit Kunstkammer.", "Castle above the city with a cabinet of curiosities."),
    m("st-martin-landshut", "St. Martin", "landmark", 0, "Höchster Backsteinturm der Welt.", "Tallest brick church tower in the world."),
    m("altstadt-landshut", "Altstadt Landshut", "landmark", 0, "Breite Straße mit bunten Giebelhäusern.", "Wide street with colourful gabled houses.", true),
    m("stadtresidenz-landshut", "Stadtresidenz", "museum", null, "Renaissance-Palast in der Altstadt.", "Renaissance palace in the old town."),
  ],
  aschaffenburg: [
    m("schloss-johannisburg", "Schloss Johannisburg", "museum", null, "Rotes Sandsteinschloss am Main.", "Red sandstone palace on the Main."),
    m("pompejanum", "Pompejanum", "museum", null, "Nachbau eines römischen Hauses.", "Replica of a Roman villa."),
    m("park-schoenbusch", "Park Schönbusch", "nature", 0, "Englischer Landschaftspark.", "English landscape park.", true),
    m("stiftsbasilika-aschaffenburg", "Stiftsbasilika St. Peter und Alexander", "landmark", 0, "Romanische Kirche über der Altstadt.", "Romanesque church above the old town."),
  ],
  kempten: [
    m("residenz-kempten", "Residenz Kempten", "museum", null, "Barocke Fürstabtei mit Prunkräumen.", "Baroque prince-abbots' palace with state rooms."),
    m("basilika-st-lorenz", "Basilika St. Lorenz", "landmark", 0, "Barocke Basilika am Residenzplatz.", "Baroque basilica on the Residenzplatz."),
    m("cambodunum", "Archäologischer Park Cambodunum", "museum", null, "Reste der Römerstadt Cambodunum.", "Remains of the Roman town of Cambodunum."),
    m("burghalde-kempten", "Burghalde", "view", 0, "Hügel mit Burgresten und Blick über die Iller.", "Hill with castle remains and a view over the Iller.", true),
  ],
  rosenheim: [
    m("lokschuppen-rosenheim", "Ausstellungszentrum Lokschuppen", "museum", null, "Große Wechselausstellungen in altem Lokschuppen.", "Big changing exhibitions in an old engine shed."),
    m("max-josefs-platz", "Max-Josefs-Platz", "landmark", 0, "Altstadtplatz mit Laubengängen.", "Old town square with arcades.", true),
    m("riedergarten", "Riedergarten", "nature", 0, "Kleiner Park am Rand der Altstadt.", "Small park at the edge of the old town.", true),
    m("staedtische-galerie-rosenheim", "Städtische Galerie", "museum", null, "Kunst aus Bayern seit dem 19. Jahrhundert.", "Bavarian art since the 19th century."),
  ],
  passau: [
    m("dom-st-stephan-passau", "Dom St. Stephan", "landmark", 0, "Barocker Dom mit einer der größten Kirchenorgeln.", "Baroque cathedral with one of the largest church organs."),
    m("veste-oberhaus", "Veste Oberhaus", "museum", null, "Burg über der Stadt mit Museum.", "Castle above the city with a museum."),
    m("dreifluesseeck", "Dreiflüsseeck", "view", 0, "Spitze, an der Donau, Inn und Ilz zusammenfließen.", "Point where the Danube, Inn and Ilz meet.", true),
    m("glasmuseum-passau", "Glasmuseum Passau", "museum", null, "Große Sammlung böhmischen Glases.", "Large collection of Bohemian glass."),
  ],
  konstanz: [
    m("muenster-konstanz", "Konstanzer Münster", "landmark", 0, "Romanisch-gotisches Münster in der Altstadt.", "Romanesque-Gothic minster in the old town."),
    m("imperia", "Imperia", "landmark", 0, "Drehende Statue an der Hafeneinfahrt.", "Rotating statue at the harbour entrance.", true),
    m("insel-mainau", "Insel Mainau", "nature", null, "Blumeninsel im Bodensee.", "Flower island in Lake Constance."),
    m("niederburg", "Niederburg", "landmark", 0, "Ältester Teil der Altstadt mit engen Gassen.", "Oldest part of the old town with narrow lanes.", true),
  ],
  villingenschwenningen: [
    m("muenster-villingen", "Villinger Münster", "landmark", 0, "Münster mit zwei ungleichen Türmen.", "Minster with two different towers."),
    m("stadtmauer-villingen", "Stadtmauer & Tore", "landmark", 0, "Fast vollständige mittelalterliche Stadtmauer.", "Almost complete medieval city wall.", true),
    m("uhrenindustriemuseum", "Uhrenindustriemuseum", "museum", null, "Museum in einer alten Uhrenfabrik.", "Museum in an old clock factory."),
    m("schwenninger-moos", "Schwenninger Moos", "nature", 0, "Moor mit dem Ursprung des Neckars.", "Bog with the source of the Neckar.", true),
  ],
  friedrichshafen: [
    m("zeppelin-museum", "Zeppelin Museum", "museum", null, "Museum zur Geschichte der Zeppeline.", "Museum of Zeppelin airship history."),
    m("dornier-museum", "Dornier Museum", "museum", null, "Luft- und Raumfahrtmuseum am Flughafen.", "Aerospace museum at the airport."),
    m("uferpromenade-friedrichshafen", "Uferpromenade", "nature", 0, "Promenade am Bodensee mit Blick auf die Alpen.", "Lakeside promenade with a view of the Alps.", true),
    m("moleturm-friedrichshafen", "Moleturm", "view", 0, "Aussichtsturm am Hafen.", "Lookout tower at the harbour.", true),
  ],
  giessen: [
    m("mathematikum", "Mathematikum", "museum", null, "Mitmach-Museum für Mathematik.", "Hands-on mathematics museum."),
    m("botanischer-garten-giessen", "Botanischer Garten Gießen", "nature", 0, "Ältester Botanischer Garten Deutschlands am ursprünglichen Ort.", "Oldest botanical garden in Germany still at its original site."),
    m("liebig-museum", "Liebig-Museum", "museum", null, "Labor des Chemikers Justus von Liebig.", "Laboratory of the chemist Justus von Liebig."),
    m("schiffenberg", "Schiffenberg", "landmark", 0, "Altes Kloster auf einem Hügel mit Wald.", "Old monastery on a wooded hill.", true),
  ],
  marburg: [
    m("landgrafenschloss-marburg", "Landgrafenschloss", "museum", null, "Schloss über der Altstadt mit Museum.", "Castle above the old town with a museum."),
    m("elisabethkirche", "Elisabethkirche", "landmark", 0, "Eine der ersten gotischen Kirchen Deutschlands.", "One of the first Gothic churches in Germany."),
    m("oberstadt-marburg", "Oberstadt & Marktplatz", "landmark", 0, "Steile Fachwerk-Altstadt mit Rathaus.", "Steep half-timbered old town with town hall.", true),
    m("alter-botanischer-garten-marburg", "Alter Botanischer Garten", "nature", 0, "Park in der Innenstadt.", "Park in the city centre.", true),
  ],
  fulda: [
    m("dom-fulda", "Dom zu Fulda", "landmark", 0, "Barocker Dom mit dem Grab des heiligen Bonifatius.", "Baroque cathedral with the tomb of St Boniface."),
    m("schlossgarten-fulda", "Schlossgarten", "nature", 0, "Barockgarten mit Orangerie.", "Baroque garden with an orangery.", true),
    m("stadtschloss-fulda", "Stadtschloss (Historische Räume)", "museum", null, "Barocke Räume im Stadtschloss.", "Baroque rooms in the city palace."),
    m("michaelskirche-fulda", "Michaelskirche", "landmark", 0, "Karolingische Kirche aus dem 9. Jahrhundert.", "Carolingian church from the 9th century."),
  ],
  lueneburg: [
    m("am-sande", "Am Sande", "landmark", 0, "Großer Platz mit Backstein-Giebelhäusern.", "Large square with brick gabled houses.", true),
    m("salzmuseum", "Deutsches Salzmuseum", "museum", null, "Museum in der alten Saline.", "Museum in the old saltworks."),
    m("wasserturm-lueneburg", "Wasserturm Lüneburg", "view", null, "Alter Wasserturm mit Aussichtsplattform.", "Old water tower with a viewing platform."),
    m("kurpark-lueneburg", "Kurpark", "nature", 0, "Park mit Gradierwerk.", "Park with a salt graduation house.", true),
  ],
  delmenhorst: [
    m("nordwolle", "Nordwestdeutsches Museum für IndustrieKultur", "museum", null, "Museum auf dem Gelände der Nordwolle.", "Museum on the former Nordwolle wool factory site."),
    m("wasserturm-delmenhorst", "Wasserturm", "view", null, "Wahrzeichen mit Aussichtsplattform.", "Landmark with a viewing platform."),
    m("graft-delmenhorst", "Graft", "nature", 0, "Park mit Teichen in der Innenstadt.", "Park with ponds in the city centre.", true),
    m("haus-coburg", "Städtische Galerie Haus Coburg", "museum", null, "Galerie für zeitgenössische Kunst.", "Gallery for contemporary art."),
  ],
  wilhelmshaven: [
    m("marinemuseum", "Deutsches Marinemuseum", "museum", null, "Museum mit Schiffen zum Begehen.", "Museum with ships you can go on board."),
    m("suedstrand", "Südstrand", "nature", 0, "Stadtstrand am Jadebusen.", "City beach on the Jade Bight.", true),
    m("kaiser-wilhelm-bruecke", "Kaiser-Wilhelm-Brücke", "landmark", 0, "Große Drehbrücke, Wahrzeichen der Stadt.", "Large swing bridge, the city's landmark.", true),
    m("wattenmeer-besucherzentrum", "Wattenmeer Besucherzentrum", "museum", null, "Ausstellung zum Wattenmeer.", "Exhibition on the Wadden Sea."),
  ],
  celle: [
    m("schloss-celle", "Schloss Celle", "museum", null, "Welfenschloss mit Barocktheater.", "Guelph palace with a baroque theatre."),
    m("altstadt-celle", "Fachwerk-Altstadt", "landmark", 0, "Über 400 Fachwerkhäuser.", "Over 400 half-timbered houses.", true),
    m("bomann-museum", "Bomann-Museum", "museum", null, "Museum für Kultur und Geschichte.", "Museum of culture and history."),
    m("franzoesischer-garten-celle", "Französischer Garten", "nature", 0, "Barocker Garten am Rand der Altstadt.", "Baroque garden at the edge of the old town.", true),
  ],
  worms: [
    m("wormser-dom", "Wormser Dom", "landmark", 0, "Romanischer Kaiserdom.", "Romanesque imperial cathedral."),
    m("nibelungenmuseum", "Nibelungenmuseum", "museum", null, "Museum zur Nibelungensage in der Stadtmauer.", "Museum of the Nibelung saga in the city wall."),
    m("heiliger-sand", "Jüdischer Friedhof Heiliger Sand", "landmark", 0, "Ältester erhaltener jüdischer Friedhof Europas, UNESCO.", "Oldest surviving Jewish cemetery in Europe, UNESCO."),
    m("lutherdenkmal-worms", "Lutherdenkmal", "landmark", 0, "Großes Reformationsdenkmal.", "Large Reformation monument.", true),
  ],
  weimar: [
    m("goethes-wohnhaus", "Goethes Wohnhaus", "museum", null, "Wohnhaus von Goethe mit Goethe-Nationalmuseum.", "Goethe's home with the Goethe National Museum."),
    m("park-an-der-ilm", "Park an der Ilm", "nature", 0, "Landschaftspark mit Goethes Gartenhaus.", "Landscape park with Goethe's garden house.", true),
    m("bauhaus-museum-weimar", "Bauhaus-Museum Weimar", "museum", null, "Museum zur Bauhaus-Schule.", "Museum of the Bauhaus school."),
    m("herderkirche", "Herderkirche", "landmark", 0, "Stadtkirche mit Cranach-Altar.", "City church with a Cranach altarpiece."),
  ],
  dessau: [
    m("bauhaus-dessau", "Bauhausgebäude", "landmark", null, "Bauhaus-Schulgebäude, UNESCO-Welterbe.", "Bauhaus school building, UNESCO World Heritage."),
    m("meisterhaeuser", "Meisterhäuser", "museum", null, "Wohnhäuser der Bauhaus-Meister.", "Homes of the Bauhaus masters."),
    m("woerlitzer-park", "Wörlitzer Park", "nature", 0, "Englischer Garten im Gartenreich, Eintritt frei.", "English garden in the Garden Realm, free entry.", true),
    m("georgium", "Georgium", "nature", 0, "Landschaftspark mit Schloss.", "Landscape park with a palace.", true),
  ],
  neumuenster: [
    m("tierpark-neumuenster", "Tierpark Neumünster", "zoo", null, "Tierpark mit heimischen Tieren.", "Animal park with native animals."),
    m("tuch-technik", "Museum Tuch + Technik", "museum", null, "Museum zur Tuchindustrie.", "Museum of the cloth industry."),
    m("grossflecken", "Großflecken", "landmark", 0, "Zentraler Platz der Innenstadt.", "Main square of the city centre.", true),
    m("einfelder-see", "Einfelder See", "nature", 0, "See mit Wanderweg im Norden der Stadt.", "Lake with a walking path in the north of the city.", true),
  ],
  brandenburg: [
    m("dom-brandenburg", "Dom St. Peter und Paul", "landmark", null, "Ältester Dom der Mark Brandenburg mit Museum.", "Oldest cathedral in the Mark Brandenburg, with a museum."),
    m("marienberg-brandenburg", "Marienberg", "nature", 0, "Park auf dem Hügel mit Friedenswarte.", "Hilltop park with the peace tower.", true),
    m("industriemuseum-brandenburg", "Industriemuseum", "museum", null, "Letzter Siemens-Martin-Ofen Westeuropas.", "Last Siemens-Martin furnace in Western Europe."),
    m("altstaedtisches-rathaus", "Altstädtisches Rathaus & Roland", "landmark", 0, "Gotisches Rathaus mit Roland-Statue.", "Gothic town hall with a Roland statue.", true),
  ],
  neubrandenburg: [
    m("stadtmauer-neubrandenburg", "Stadtmauer & vier Tore", "landmark", 0, "Fast vollständige Stadtmauer mit vier gotischen Toren.", "Almost complete city wall with four Gothic gates.", true),
    m("tollensesee", "Tollensesee", "nature", 0, "Großer See am Stadtrand.", "Large lake on the edge of the city.", true),
    m("konzertkirche-neubrandenburg", "Konzertkirche", "landmark", null, "Gotische Marienkirche, heute Konzertsaal.", "Gothic church, now a concert hall."),
    m("belvedere-neubrandenburg", "Belvedere", "view", 0, "Tempel mit Blick über den Tollensesee.", "Temple with a view over Lake Tollense.", true),
  ],
  stralsund: [
    m("ozeaneum", "Ozeaneum", "museum", null, "Meeresmuseum mit großen Aquarien.", "Marine museum with large aquariums."),
    m("altstadt-stralsund", "Altstadt (UNESCO)", "landmark", 0, "Backsteingotik-Altstadt, UNESCO-Welterbe.", "Brick Gothic old town, UNESCO World Heritage.", true),
    m("marienkirche-stralsund", "St. Marien & Turm", "view", null, "Kirche mit Aussichtsturm.", "Church with a lookout tower."),
    m("gorch-fock-stralsund", "Gorch Fock I", "museum", null, "Segelschulschiff im Hafen.", "Sail training ship in the harbour."),
  ],
  greifswald: [
    m("markt-greifswald", "Marktplatz & Altstadt", "landmark", 0, "Marktplatz mit Giebelhäusern.", "Market square with gabled houses.", true),
    m("dom-st-nikolai-greifswald", "Dom St. Nikolai", "landmark", 0, "Gotischer Dom, Turm gegen Eintritt.", "Gothic cathedral, tower for a fee."),
    m("klosterruine-eldena", "Klosterruine Eldena", "landmark", 0, "Klosterruine, bekannt aus Bildern von C. D. Friedrich.", "Monastery ruins known from C. D. Friedrich's paintings.", true),
    m("pommersches-landesmuseum", "Pommersches Landesmuseum", "museum", null, "Kunst und Geschichte Pommerns.", "Art and history of Pomerania."),
  ],
  plauen: [
    m("goeltzschtalbruecke", "Göltzschtalbrücke", "landmark", 0, "Größte Ziegelsteinbrücke der Welt, nahe Plauen.", "Largest brick bridge in the world, near Plauen.", true),
    m("spitzenmuseum-plauen", "Plauener Spitzenmuseum", "museum", null, "Museum zur Plauener Spitze im Alten Rathaus.", "Museum of Plauen lace in the Old Town Hall."),
    m("friedensbruecke-plauen", "Friedensbrücke", "landmark", 0, "Große Steinbogenbrücke über die Syra.", "Large stone arch bridge over the Syra.", true),
    m("erich-ohser-haus", "Erich-Ohser-e.o.plauen-Haus", "museum", null, "Museum zum Zeichner von 'Vater und Sohn'.", "Museum on the artist of 'Father and Son'."),
  ],
  // ---- Wave 5 (11 Dec 2026) ----
  aalen: [
    m("limesmuseum-aalen", "Limesmuseum", "museum", null, "Römermuseum am Standort des größten Reiterkastells am Limes.", "Roman museum at the largest cavalry fort on the Limes."),
    m("tiefer-stollen", "Besucherbergwerk Tiefer Stollen", "museum", null, "Ehemaliges Erzbergwerk mit Grubenbahn.", "Former iron ore mine with a mine train."),
    m("limes-thermen", "Limes-Thermen", "pool", null, "Thermalbad über der Stadt.", "Thermal baths above the town."),
    m("altes-rathaus-aalen", "Marktplatz & Altes Rathaus", "landmark", 0, "Historischer Marktplatz mit dem Alten Rathaus.", "Historic market square with the old town hall.", true),
  ],
  schwaebischgmuend: [
    m("heilig-kreuz-muenster", "Heilig-Kreuz-Münster", "landmark", 0, "Große gotische Hallenkirche in der Altstadt.", "Large Gothic hall church in the old town."),
    m("remspark", "Remspark", "nature", 0, "Park an der Rems, entstanden zur Landesgartenschau.", "Park on the River Rems, built for the garden show.", true),
    m("museum-im-prediger", "Museum im Prediger", "museum", null, "Stadtmuseum und Galerie in einem ehemaligen Kloster.", "Town museum and gallery in a former monastery."),
    m("marktplatz-gmuend", "Marktplatz mit Marienbrunnen", "landmark", 0, "Barocker Marktplatz im Zentrum.", "Baroque market square in the centre.", true),
  ],
  sindelfingen: [
    m("altstadt-sindelfingen", "Altstadt Sindelfingen", "landmark", 0, "Fachwerk-Altstadt rund um den Marktplatz.", "Half-timbered old town around the market square.", true),
    m("klostersee", "Klostersee", "nature", 0, "Kleiner See mit Park am Rand der Innenstadt.", "Small lake with a park next to the centre.", true),
    m("galerie-sindelfingen", "Galerie der Stadt Sindelfingen", "museum", null, "Städtische Galerie für moderne Kunst.", "Municipal gallery for modern art."),
    m("badezentrum-sindelfingen", "Badezentrum Sindelfingen", "pool", null, "Hallen- und Freibad.", "Indoor and outdoor pool."),
  ],
  boeblingen: [
    m("motorworld-boeblingen", "Motorworld Region Stuttgart", "fun", 0, "Oldtimer und Sportwagen in einer alten Flugzeughalle, Eintritt frei.", "Classic and sports cars in an old airport hangar, free entry."),
    m("seen-boeblingen", "Oberer & Unterer See", "nature", 0, "Zwei Seen mit Parkanlage mitten in der Stadt.", "Two lakes with a park in the town centre.", true),
    m("fleischermuseum", "Deutsches Fleischermuseum", "museum", null, "Museum zur Geschichte des Fleischerhandwerks.", "Museum on the history of the butcher's trade."),
    m("mineraltherme-boeblingen", "Mineraltherme Böblingen", "pool", null, "Thermalbad mit Saunalandschaft.", "Thermal baths with saunas."),
  ],
  offenburg: [
    m("museum-ritterhaus", "Museum im Ritterhaus", "museum", null, "Stadt- und Regionalmuseum.", "Town and regional museum."),
    m("salmen-offenburg", "Salmen", "landmark", null, "Gedenkort der Demokratiebewegung von 1847.", "Memorial of the 1847 democracy movement."),
    m("buergerpark-offenburg", "Bürgerpark", "nature", 0, "Großer Stadtpark.", "Large city park.", true),
    m("altstadt-offenburg", "Altstadt & Rathaus", "landmark", 0, "Barocke Altstadt mit Rathaus.", "Baroque old town with the town hall.", true),
  ],
  goeppingen: [
    m("maerklineum", "Märklineum", "museum", null, "Erlebniswelt des Modellbahnherstellers Märklin.", "World of the model railway maker Märklin."),
    m("hohenstaufen", "Hohenstaufen", "nature", 0, "Kaiserberg mit Burgruine und Weitblick.", "Mountain with castle ruins and wide views.", true),
    m("schloss-filseck", "Schloss Filseck", "landmark", null, "Schloss über dem Filstal.", "Palace above the Fils valley."),
    m("barbarossa-therme", "Barbarossa-Thermen", "pool", null, "Hallenbad mit Thermalbereich.", "Indoor pool with thermal area."),
  ],
  waiblingen: [
    m("altstadt-waiblingen", "Altstadt Waiblingen", "landmark", 0, "Fachwerk-Altstadt mit Stadtmauer.", "Half-timbered old town with town walls.", true),
    m("galerie-stihl", "Galerie Stihl Waiblingen", "museum", null, "Kunstmuseum an der Rems.", "Art museum on the River Rems."),
    m("talaue-waiblingen", "Talaue", "nature", 0, "Grünanlage an der Rems.", "Green park along the River Rems.", true),
    m("haus-stadtgeschichte-waiblingen", "Haus der Stadtgeschichte", "museum", null, "Museum zur Stadtgeschichte.", "Museum of local history."),
  ],
  badenbaden: [
    m("caracalla-therme", "Caracalla Therme", "pool", null, "Bekannte Thermalbad-Anlage.", "Well-known thermal baths."),
    m("friedrichsbad", "Friedrichsbad", "pool", null, "Römisch-irisches Bad von 1877.", "Roman-Irish bath from 1877."),
    m("museum-frieder-burda", "Museum Frieder Burda", "museum", null, "Museum für moderne Kunst.", "Museum of modern art."),
    m("lichtentaler-allee", "Lichtentaler Allee", "nature", 0, "Park-Allee entlang der Oos.", "Park avenue along the River Oos.", true),
    m("merkur-bergbahn", "Merkurbergbahn", "view", null, "Standseilbahn auf den Merkur mit Aussicht.", "Funicular up Mount Merkur with views."),
  ],
  ravensburg: [
    m("museum-ravensburger", "Museum Ravensburger", "museum", null, "Museum des Spieleverlags.", "Museum of the games publisher."),
    m("mehlsack", "Mehlsack", "landmark", 0, "Weißer Turm, Wahrzeichen der Stadt.", "White tower, the town's landmark.", true),
    m("kunstmuseum-ravensburg", "Kunstmuseum Ravensburg", "museum", null, "Museum für Kunst der Moderne.", "Museum of modern art."),
    m("veitsburg", "Veitsburg", "view", 0, "Aussichtspunkt über der Altstadt.", "Lookout point above the old town.", true),
  ],
  heidenheim: [
    m("schloss-hellenstein", "Schloss Hellenstein", "landmark", null, "Schloss über der Stadt mit Museen.", "Palace above the town with museums."),
    m("wildpark-eichert", "Wildpark Eichert", "zoo", 0, "Wildgehege am Schlossberg.", "Wildlife park on the castle hill.", true),
    m("kunstmuseum-heidenheim", "Kunstmuseum Heidenheim", "museum", null, "Kunstmuseum in einem Jugendstilbad.", "Art museum in an Art Nouveau bath house."),
    m("brenzpark", "Brenzpark", "nature", null, "Park der Landesgartenschau 2006.", "Park from the 2006 garden show."),
  ],
  loerrach: [
    m("burg-roetteln", "Burg Rötteln", "landmark", null, "Große Burgruine über dem Wiesental.", "Large castle ruin above the Wiese valley."),
    m("dreilaendermuseum", "Dreiländermuseum", "museum", null, "Museum zu Deutschland, Frankreich und der Schweiz.", "Museum on Germany, France and Switzerland."),
    m("gruett-park", "Grüttpark", "nature", 0, "Park der Landesgartenschau 1983.", "Park from the 1983 garden show.", true),
    m("marktplatz-loerrach", "Marktplatz Lörrach", "landmark", 0, "Zentraler Platz in der Innenstadt.", "Central square in the town centre.", true),
  ],
  schweinfurt: [
    m("museum-georg-schaefer", "Museum Georg Schäfer", "museum", null, "Große Sammlung deutscher Malerei des 19. Jahrhunderts.", "Large collection of 19th-century German painting."),
    m("kunsthalle-schweinfurt", "Kunsthalle Schweinfurt", "museum", null, "Kunsthalle im ehemaligen Ernst-Sachs-Bad.", "Art gallery in a former swimming bath."),
    m("altes-rathaus-schweinfurt", "Altes Rathaus", "landmark", 0, "Renaissance-Rathaus am Marktplatz.", "Renaissance town hall on the market square.", true),
    m("wildpark-eichen", "Wildpark an den Eichen", "zoo", 0, "Wildpark am Stadtrand.", "Wildlife park on the edge of town.", true),
  ],
  neuulm: [
    m("glacis-park", "Glacis-Park", "nature", 0, "Park auf den alten Festungsanlagen.", "Park on the old fortifications.", true),
    m("edwin-scharff-museum", "Edwin Scharff Museum", "museum", null, "Kunst- und Kindermuseum.", "Art and children's museum."),
    m("donauufer-neuulm", "Donauufer", "nature", 0, "Uferweg mit Blick auf das Ulmer Münster.", "Riverside path with a view of Ulm Minster.", true),
    m("bundesfestung-neuulm", "Bundesfestung (Neu-Ulmer Teil)", "landmark", 0, "Reste der großen Festung Ulm/Neu-Ulm.", "Remains of the large Ulm/Neu-Ulm fortress.", true),
  ],
  freising: [
    m("mariendom-freising", "Mariendom", "landmark", 0, "Dom auf dem Domberg.", "Cathedral on the cathedral hill."),
    m("domberg-freising", "Domberg", "view", 0, "Hügel mit Blick über die Stadt.", "Hill with a view over the town.", true),
    m("weihenstephaner-gaerten", "Weihenstephaner Gärten", "nature", 0, "Schau- und Lehrgärten der Hochschule.", "Show gardens of the university."),
    m("dioezesanmuseum-freising", "Diözesanmuseum Freising", "museum", null, "Museum für kirchliche Kunst.", "Museum of religious art."),
  ],
  badhomburg: [
    m("kurpark-badhomburg", "Kurpark", "nature", 0, "Großer Kurpark mit Brunnen und Thai-Sala.", "Large spa park with springs and a Thai pavilion.", true),
    m("schloss-badhomburg", "Schloss Bad Homburg", "landmark", null, "Landgrafenschloss mit Schlosspark.", "Landgraves' palace with gardens."),
    m("taunus-therme", "Taunus Therme", "pool", null, "Thermalbad mit Saunen.", "Thermal baths with saunas."),
    m("saalburg", "Römerkastell Saalburg", "museum", null, "Rekonstruiertes Römerkastell am Limes.", "Reconstructed Roman fort on the Limes."),
  ],
  wetzlar: [
    m("dom-wetzlar", "Wetzlarer Dom", "landmark", 0, "Dom mit Bauteilen aus mehreren Epochen.", "Cathedral built over several centuries."),
    m("lottehaus", "Lottehaus", "museum", null, "Museum zu Goethes 'Werther'.", "Museum on Goethe's 'Werther'."),
    m("leica-welt", "Leica Welt (Leitz-Park)", "museum", null, "Ausstellung des Kameraherstellers Leica.", "Exhibition of the camera maker Leica."),
    m("alte-lahnbruecke", "Alte Lahnbrücke", "landmark", 0, "Mittelalterliche Steinbrücke über die Lahn.", "Medieval stone bridge over the Lahn.", true),
  ],
  hameln: [
    m("hochzeitshaus-hameln", "Hochzeitshaus", "landmark", 0, "Weserrenaissance-Bau mit Glockenspiel.", "Weser Renaissance building with a carillon.", true),
    m("rattenfaengerhaus", "Rattenfängerhaus", "landmark", 0, "Prächtiges Bürgerhaus der Weserrenaissance.", "Ornate Weser Renaissance townhouse.", true),
    m("museum-hameln", "Museum Hameln", "museum", null, "Stadtmuseum mit Rattenfänger-Theater.", "Town museum with a Pied Piper show."),
    m("weserpromenade-hameln", "Weserpromenade", "nature", 0, "Uferweg an der Weser.", "Riverside path along the Weser.", true),
  ],
  lingen: [
    m("emslandmuseum", "Emslandmuseum Lingen", "museum", null, "Regionalmuseum für das Emsland.", "Regional museum of the Emsland."),
    m("marktplatz-lingen", "Marktplatz & Altes Rathaus", "landmark", 0, "Historischer Marktplatz.", "Historic market square.", true),
    m("wilhelmshoehe-lingen", "Wilhelmshöhe", "nature", 0, "Waldgebiet mit Ausflugslokal.", "Woodland with a café.", true),
    m("linus-bad", "LINUS Bad", "pool", null, "Hallen- und Freizeitbad.", "Indoor leisure pool."),
  ],
  nordhorn: [
    m("tierpark-nordhorn", "Tierpark Nordhorn", "zoo", null, "Familienzoo an der Vechte.", "Family zoo on the River Vechte."),
    m("povelturm", "Stadtmuseum im Povelturm", "museum", null, "Museum zur Textilgeschichte der Stadt.", "Museum on the town's textile history."),
    m("vechtesee", "Vechtesee", "nature", 0, "Badesee mit Rundweg.", "Lake with a circular path.", true),
    m("galerie-nordhorn", "Städtische Galerie Nordhorn", "museum", null, "Galerie für Gegenwartskunst.", "Gallery for contemporary art."),
  ],
  goslar: [
    m("kaiserpfalz-goslar", "Kaiserpfalz Goslar", "landmark", null, "Romanischer Kaiserpalast, UNESCO-Welterbe.", "Romanesque imperial palace, UNESCO World Heritage."),
    m("rammelsberg", "Erzbergwerk Rammelsberg", "museum", null, "Besucherbergwerk, UNESCO-Welterbe.", "Historic mine, UNESCO World Heritage."),
    m("marktplatz-goslar", "Marktplatz Goslar", "landmark", 0, "Marktplatz mit Kaiserworth und Glockenspiel.", "Market square with the Kaiserworth and carillon.", true),
    m("moenchehaus", "Mönchehaus Museum", "museum", null, "Museum für moderne Kunst.", "Museum of modern art."),
  ],
  emden: [
    m("kunsthalle-emden", "Kunsthalle Emden", "museum", null, "Museum für Kunst des 20. und 21. Jahrhunderts.", "Museum of 20th and 21st century art."),
    m("landesmuseum-emden", "Ostfriesisches Landesmuseum", "museum", null, "Museum mit Rüstkammer im Rathaus.", "Museum with an armoury in the town hall."),
    m("otto-huus", "Dat Otto Huus", "museum", null, "Museum zum Komiker Otto Waalkes.", "Museum on the comedian Otto Waalkes."),
    m("ratsdelft", "Ratsdelft", "landmark", 0, "Alter Hafen mit Museumsschiffen.", "Old harbour with museum ships.", true),
  ],
  wolfenbuettel: [
    m("herzog-august-bibliothek", "Herzog August Bibliothek", "museum", null, "Berühmte historische Bibliothek.", "Famous historic library."),
    m("schloss-wolfenbuettel", "Schloss Wolfenbüttel", "museum", null, "Schloss mit Museum.", "Palace with a museum."),
    m("lessinghaus", "Lessinghaus", "museum", null, "Wohnhaus des Dichters Lessing.", "Home of the writer Lessing."),
    m("altstadt-wolfenbuettel", "Altstadt Wolfenbüttel", "landmark", 0, "Fachwerk-Altstadt mit Stadtmarkt.", "Half-timbered old town with market.", true),
  ],
  peine: [
    m("kreismuseum-peine", "Kreismuseum Peine", "museum", null, "Museum zur Geschichte des Landkreises.", "Museum of district history."),
    m("altstadt-peine", "Altstadt Peine", "landmark", 0, "Innenstadt rund um die Breite Straße.", "Town centre around Breite Straße.", true),
    m("herzberg-peine", "Herzberg", "nature", 0, "Park am Rand der Innenstadt.", "Park next to the town centre.", true),
    m("mittellandkanal-peine", "Mittellandkanal", "nature", 0, "Rad- und Fußweg am Kanal.", "Cycle and walking path along the canal.", true),
  ],
  garbsen: [
    m("blauer-see-garbsen", "Blauer See", "nature", 0, "Badesee mit Rundweg.", "Lake with a circular path.", true),
    m("garbsener-schweiz", "Garbsener Schweiz", "nature", 0, "Naherholungsgebiet mit Wald und Teichen.", "Recreation area with woods and ponds.", true),
    m("mittellandkanal-garbsen", "Mittellandkanal", "nature", 0, "Rad- und Fußweg am Kanal.", "Cycle and walking path along the canal.", true),
    m("steinhuder-meer", "Steinhuder Meer (nahe Garbsen)", "nature", 0, "Größter See Nordwestdeutschlands.", "Largest lake in north-west Germany.", true),
  ],
  langenhagen: [
    m("silbersee-langenhagen", "Silbersee", "nature", 0, "Badesee mit Rundweg.", "Lake with a circular path.", true),
    m("wietzepark", "Wietzepark", "nature", 0, "Park entlang der Wietze.", "Park along the River Wietze.", true),
    m("besucherterrasse-haj", "Besucherterrasse Flughafen Hannover", "view", null, "Blick auf Start- und Landebahn.", "View of the runways."),
    m("neue-bult", "Rennbahn Neue Bult", "sport", null, "Galopprennbahn.", "Horse racing track."),
  ],
  neuwied: [
    m("zoo-neuwied", "Zoo Neuwied", "zoo", null, "Einer der größten Zoos in Rheinland-Pfalz.", "One of the largest zoos in Rhineland-Palatinate."),
    m("roentgen-museum", "Roentgen-Museum Neuwied", "museum", null, "Museum zu den Kunsttischlern Roentgen.", "Museum on the Roentgen cabinet makers."),
    m("deich-neuwied", "Deichpromenade", "nature", 0, "Rheinufer-Promenade auf dem Deich.", "Rhine promenade on the dyke.", true),
    m("schloss-neuwied", "Schloss Neuwied", "landmark", 0, "Fürstliches Schloss am Rhein (von außen).", "Princely palace on the Rhine (outside).", true),
  ],
  neustadtweinstrasse: [
    m("hambacher-schloss", "Hambacher Schloss", "landmark", null, "Wiege der deutschen Demokratie.", "Cradle of German democracy."),
    m("altstadt-neustadt", "Altstadt Neustadt", "landmark", 0, "Fachwerk-Altstadt mit Marktplatz.", "Half-timbered old town with market square.", true),
    m("kuckucksbaehnel", "Kuckucksbähnel", "tour", null, "Historische Dampfbahn ins Elmsteiner Tal.", "Historic steam train into the Elmstein valley."),
    m("weinbiet", "Weinbiet", "view", 0, "Aussichtsberg im Pfälzerwald.", "Viewpoint hill in the Palatinate Forest.", true),
  ],
  speyer: [
    m("kaiserdom-speyer", "Kaiserdom zu Speyer", "landmark", 0, "Romanischer Dom, UNESCO-Welterbe.", "Romanesque cathedral, UNESCO World Heritage."),
    m("technik-museum-speyer", "Technik Museum Speyer", "museum", null, "Großes Museum mit Flugzeugen und Raumfahrt.", "Large museum with aircraft and space travel."),
    m("historisches-museum-pfalz", "Historisches Museum der Pfalz", "museum", null, "Großes Geschichtsmuseum neben dem Dom.", "Large history museum next to the cathedral."),
    m("altpoertel", "Altpörtel", "view", null, "Stadttor mit Aussichtsplattform.", "City gate with a viewing platform."),
  ],
  badkreuznach: [
    m("roemerhalle", "Römerhalle", "museum", null, "Römische Mosaiken.", "Roman mosaics."),
    m("brueckenhaeuser", "Brückenhäuser", "landmark", 0, "Häuser auf der alten Nahebrücke.", "Houses on the old bridge over the Nahe.", true),
    m("salinental", "Salinental", "nature", 0, "Gradierwerke und Kurpark.", "Graduation towers and spa park.", true),
    m("crucenia-thermen", "Crucenia Thermen", "pool", null, "Thermalbad.", "Thermal baths."),
  ],
  frankenthal: [
    m("erkenbert-museum", "Erkenbert-Museum", "museum", null, "Stadtmuseum.", "Town museum."),
    m("wormser-tor", "Wormser Tor", "landmark", 0, "Barockes Stadttor.", "Baroque city gate.", true),
    m("speyerer-tor", "Speyerer Tor", "landmark", 0, "Barockes Stadttor.", "Baroque city gate.", true),
    m("erkenbert-ruine", "Erkenbert-Ruine", "landmark", 0, "Ruine der romanischen Klosterkirche.", "Ruins of the Romanesque abbey church.", true),
  ],
  landau: [
    m("zoo-landau", "Zoo Landau", "zoo", null, "Kleiner Zoo in der Stadt.", "Small zoo in town."),
    m("frank-loebsches-haus", "Frank-Loebsches Haus", "museum", null, "Gedenk- und Kulturstätte.", "Memorial and culture centre."),
    m("festung-landau", "Festungsanlagen", "landmark", 0, "Reste der Vauban-Festung.", "Remains of the Vauban fortress.", true),
    m("rathausplatz-landau", "Rathausplatz", "landmark", 0, "Zentraler Platz der Innenstadt.", "Central square in the town centre.", true),
  ],
  goerlitz: [
    m("altstadt-goerlitz", "Altstadt Görlitz", "landmark", 0, "Große, gut erhaltene historische Altstadt.", "Large, well-preserved historic old town.", true),
    m("peterskirche-goerlitz", "Pfarrkirche St. Peter und Paul", "landmark", null, "Spätgotische Kirche mit Sonnenorgel.", "Late Gothic church with the Sun Organ."),
    m("schlesisches-museum", "Schlesisches Museum zu Görlitz", "museum", null, "Museum zur Kultur Schlesiens.", "Museum of Silesian culture."),
    m("landeskrone", "Landeskrone", "view", 0, "Hausberg mit Blick über die Stadt.", "Local mountain with views over the town.", true),
  ],
  wittenberg: [
    m("lutherhaus-wittenberg", "Lutherhaus", "museum", null, "Größtes Museum zur Reformation.", "Largest museum on the Reformation."),
    m("schlosskirche-wittenberg", "Schlosskirche", "landmark", null, "Kirche mit der Thesentür.", "Church with the Theses Door."),
    m("stadtkirche-wittenberg", "Stadtkirche St. Marien", "landmark", null, "Predigtkirche Luthers mit Cranach-Altar.", "Luther's church with the Cranach altar."),
    m("panorama-luther-1517", "Panorama Luther 1517", "museum", null, "360°-Panorama von Yadegar Asisi.", "360° panorama by Yadegar Asisi."),
  ],
  gotha: [
    m("schloss-friedenstein", "Schloss Friedenstein", "museum", null, "Barockschloss mit Museen.", "Baroque palace with museums."),
    m("herzogliches-museum", "Herzogliches Museum", "museum", null, "Kunstmuseum am Schlosspark.", "Art museum next to the palace park."),
    m("hauptmarkt-gotha", "Hauptmarkt & Rathaus", "landmark", 0, "Historischer Markt mit Wasserkunst.", "Historic market with water cascade.", true),
    m("schlosspark-gotha", "Schlosspark Gotha", "nature", 0, "Englischer Landschaftspark.", "English landscape park.", true),
  ],
  eisenach: [
    m("wartburg", "Wartburg", "landmark", null, "Burg, UNESCO-Welterbe.", "Castle, UNESCO World Heritage."),
    m("lutherhaus-eisenach", "Lutherhaus Eisenach", "museum", null, "Museum zu Luther und der Bibel.", "Museum on Luther and the Bible."),
    m("bachhaus", "Bachhaus Eisenach", "museum", null, "Museum zu Johann Sebastian Bach.", "Museum on Johann Sebastian Bach."),
    m("drachenschlucht", "Drachenschlucht", "nature", 0, "Enge Felsschlucht mit Wanderweg.", "Narrow gorge with a hiking path.", true),
  ],
  frankfurtoder: [
    m("oderpromenade", "Oderpromenade", "nature", 0, "Uferweg an der Oder.", "Riverside path along the Oder.", true),
    m("marienkirche-ffo", "St.-Marien-Kirche", "landmark", null, "Kirche mit mittelalterlichen Glasfenstern.", "Church with medieval stained glass."),
    m("kleist-museum", "Kleist-Museum", "museum", null, "Museum zum Dichter Heinrich von Kleist.", "Museum on the writer Heinrich von Kleist."),
    m("stadtbruecke-slubice", "Stadtbrücke nach Słubice", "landmark", 0, "Brücke über die Oder nach Polen.", "Bridge over the Oder to Poland.", true),
  ],
  oranienburg: [
    m("schloss-oranienburg", "Schloss Oranienburg", "museum", null, "Barockschloss mit Museum.", "Baroque palace with a museum."),
    m("gedenkstaette-sachsenhausen", "Gedenkstätte Sachsenhausen", "museum", 0, "Gedenkstätte im ehemaligen KZ, Eintritt frei.", "Memorial at the former concentration camp, free entry."),
    m("schlosspark-oranienburg", "Schlosspark Oranienburg", "nature", null, "Park der Landesgartenschau 2009.", "Park from the 2009 garden show."),
    m("lehnitzsee", "Lehnitzsee", "nature", 0, "See am Stadtrand.", "Lake on the edge of town.", true),
  ],
  wismar: [
    m("altstadt-wismar", "Altstadt (UNESCO)", "landmark", 0, "Hansestadt-Altstadt, UNESCO-Welterbe.", "Hanseatic old town, UNESCO World Heritage.", true),
    m("st-georgen-wismar", "St.-Georgen-Kirche", "landmark", null, "Große Backsteinkirche.", "Large brick Gothic church."),
    m("alter-hafen-wismar", "Alter Hafen", "landmark", 0, "Historischer Hafen.", "Historic harbour.", true),
    m("phantechnikum", "PHANTECHNIKUM", "museum", null, "Technikmuseum.", "Technology museum."),
  ],
  elmshorn: [
    m("industriemuseum-elmshorn", "Industriemuseum Elmshorn", "museum", null, "Museum zur Industriegeschichte.", "Museum of industrial history."),
    m("steindammpark", "Steindammpark", "nature", 0, "Stadtpark.", "City park.", true),
    m("nikolaikirche-elmshorn", "St. Nikolai", "landmark", 0, "Älteste Kirche der Stadt.", "The town's oldest church."),
    m("hafen-elmshorn", "Hafen an der Krückau", "landmark", 0, "Kleiner Hafen in der Innenstadt.", "Small harbour in the town centre.", true),
  ],
  neunkirchen: [
    m("zoo-neunkirchen", "Neunkircher Zoo", "zoo", null, "Zoo mit vielen Tierarten.", "Zoo with many animal species."),
    m("huettenpark", "Hüttenpark", "landmark", 0, "Industriedenkmal mit Hochöfen.", "Industrial heritage site with blast furnaces.", true),
    m("neue-geblaesehalle", "Neue Gebläsehalle", "landmark", null, "Veranstaltungshalle im Hüttenpark.", "Event hall in the Hüttenpark."),
    m("stumm-denkmal", "Stumm-Denkmal", "landmark", 0, "Denkmal für den Industriellen Stumm.", "Monument to the industrialist Stumm.", true),
  ],
  homburg: [
    m("schlossberghoehlen", "Schlossberghöhlen", "museum", null, "Größte Buntsandsteinhöhlen Europas.", "Largest red sandstone caves in Europe."),
    m("roemermuseum-schwarzenacker", "Römermuseum Schwarzenacker", "museum", null, "Freilichtmuseum mit römischer Siedlung.", "Open-air museum with a Roman settlement."),
    m("schlossberg-homburg", "Schlossberg", "view", 0, "Burgruine mit Blick über die Stadt.", "Castle ruin with a view over the town.", true),
    m("marktplatz-homburg", "Marktplatz", "landmark", 0, "Historischer Marktplatz.", "Historic market square.", true),
  ],
  ahlen: [
    m("kunstmuseum-ahlen", "Kunstmuseum Ahlen", "museum", null, "Museum für Kunst des 20. Jahrhunderts.", "Museum of 20th-century art."),
    m("fritz-winter-haus", "Fritz-Winter-Haus", "museum", null, "Museum zum Maler Fritz Winter.", "Museum on the painter Fritz Winter."),
    m("zeche-westfalen", "Zechengelände Westfalen", "landmark", 0, "Ehemalige Zeche mit Fördertürmen.", "Former coal mine with headframes.", true),
    m("marktplatz-ahlen", "Marktplatz & St. Bartholomäus", "landmark", 0, "Zentraler Platz mit Kirche.", "Central square with church.", true),
  ],
  menden: [
    m("museum-menden", "Museum für Stadt- und Kulturgeschichte", "museum", null, "Stadtmuseum in einem alten Adelshof.", "Town museum in an old manor house."),
    m("teufelsturm-menden", "Teufelsturm", "landmark", 0, "Turm der alten Stadtmauer.", "Tower of the old town wall.", true),
    m("hoennetal", "Hönnetal", "nature", 0, "Felsental mit Wanderwegen.", "Rocky valley with hiking trails.", true),
    m("sorpesee", "Sorpesee (nahe Menden)", "nature", 0, "Stausee im Sauerland.", "Reservoir in the Sauerland.", true),
  ],
  gummersbach: [
    m("halle-32", "Halle 32 (Steinmüllergelände)", "landmark", 0, "Umgebautes Industriegelände in der Innenstadt.", "Converted industrial site in the centre.", true),
    m("aggertalsperre", "Aggertalsperre", "nature", 0, "Stausee mit Rundweg.", "Reservoir with a circular path.", true),
    m("aggertalhoehle", "Aggertalhöhle", "museum", null, "Tropfsteinhöhle bei Engelskirchen.", "Limestone cave near Engelskirchen."),
    m("schwalbe-arena", "Schwalbe Arena", "sport", null, "Halle des Handball-Clubs VfL Gummersbach.", "Arena of the VfL Gummersbach handball club."),
  ],
  kleve: [
    m("museum-kurhaus-kleve", "Museum Kurhaus Kleve", "museum", null, "Kunstmuseum im alten Kurhaus.", "Art museum in the old spa house."),
    m("schwanenburg", "Schwanenburg", "landmark", null, "Burg mit Aussichtsturm.", "Castle with a lookout tower."),
    m("forstgarten-kleve", "Forstgarten", "nature", 0, "Historischer Park.", "Historic park.", true),
    m("tiergarten-kleve", "Tiergarten Kleve", "zoo", null, "Kleiner Zoo.", "Small zoo."),
  ],
  willich: [
    m("schloss-neersen", "Schloss Neersen", "landmark", 0, "Wasserschloss, Sitz der Stadtverwaltung (von außen).", "Moated palace, now the town hall (outside).", true),
    m("niersauen-willich", "Niersauen", "nature", 0, "Flussauen an der Niers.", "River meadows along the Niers.", true),
    m("festspiele-neersen", "Schlossfestspiele Neersen", "tour", null, "Sommer-Theater im Schlosshof.", "Summer theatre in the palace courtyard."),
    m("de-buett", "Freizeitbad De Bütt", "pool", null, "Hallen- und Freibad.", "Indoor and outdoor pool."),
  ],
  frechen: [
    m("keramion", "Keramion", "museum", null, "Museum für Keramik.", "Museum of ceramics."),
    m("ville-seen", "Ville-Seen", "nature", 0, "Seenplatte im Naturpark Rheinland.", "Lake district in the Rhineland nature park.", true),
    m("hauptstrasse-frechen", "Hauptstraße Frechen", "landmark", 0, "Einkaufsstraße in der Innenstadt.", "Shopping street in the town centre.", true),
    m("st-audomar", "St. Audomar", "landmark", 0, "Katholische Hauptkirche der Stadt.", "The town's main Catholic church."),
  ],
  erftstadt: [
    m("schloss-gracht", "Schloss Gracht", "landmark", 0, "Wasserschloss in Liblar (von außen).", "Moated palace in Liblar (outside).", true),
    m("liblarer-see", "Liblarer See", "nature", 0, "See in der Ville.", "Lake in the Ville hills.", true),
    m("altstadt-lechenich", "Altstadt Lechenich", "landmark", 0, "Historischer Ortskern mit Stadttoren.", "Historic centre with town gates.", true),
    m("roemerkanal-wanderweg", "Römerkanal-Wanderweg", "nature", 0, "Wanderweg entlang der römischen Wasserleitung.", "Hiking trail along the Roman aqueduct.", true),
  ],
  badoeynhausen: [
    m("kurpark-badoeynhausen", "Kurpark", "nature", 0, "Großer Kurpark mit Kurhaus.", "Large spa park with the spa house.", true),
    m("bali-therme", "Bali Therme", "pool", null, "Thermalbad im Kurpark.", "Thermal baths in the spa park."),
    m("maerchenmuseum", "Deutsches Märchen- und Wesersagenmuseum", "museum", null, "Museum zu Märchen und Sagen.", "Museum of fairy tales and legends."),
    m("porta-westfalica", "Kaiser-Wilhelm-Denkmal Porta Westfalica", "view", 0, "Denkmal mit Weitblick, nahe Bad Oeynhausen.", "Monument with wide views, near Bad Oeynhausen.", true),
  ],
  bergkamen: [
    m("marina-ruenthe", "Marina Rünthe", "landmark", 0, "Sportboothafen am Kanal.", "Marina on the canal.", true),
    m("roemerpark-bergkamen", "Römerpark Bergkamen", "museum", null, "Nachbau eines Römerlagers.", "Reconstruction of a Roman camp."),
    m("stadtmuseum-bergkamen", "Stadtmuseum Bergkamen", "museum", null, "Museum zu Bergbau und Römern.", "Museum on mining and the Romans."),
    m("halde-grosses-holz", "Halde Großes Holz", "view", 0, "Bergehalde mit Aussicht.", "Spoil tip with a view.", true),
  ],
};

// Glühwein prices from the 2025 season (2026 prices not published yet).
const EXTRA_PRICES: Record<string, TypicalPrice[]> = {
  frankfurt: [{ label: { de: "Glühwein (ohne Pfand)", en: "Mulled wine (no deposit)" }, min: 4.5, max: 5 }],
  berlin: [{ label: { de: "Glühwein (ohne Pfand)", en: "Mulled wine (no deposit)" }, min: 5, max: 7.5 }], // TODO: min is an estimate
  munich: [{ label: { de: "Glühwein (ohne Pfand)", en: "Mulled wine (no deposit)" }, min: 5, max: 6 }],
  hamburg: [{ label: { de: "Glühwein (ohne Pfand)", en: "Mulled wine (no deposit)" }, min: 4.5, max: 5 }],
  cologne: [{ label: { de: "Glühwein (ohne Pfand)", en: "Mulled wine (no deposit)" }, min: 5, max: 5.5 }], // TODO: max is an estimate
};

export function getActivities(cityId?: string): CityActivities | undefined {
  if (!cityId) return undefined;
  const base = ACTIVITIES[cityId];
  const extra = [...(EXTRA[cityId] ?? []), ...(MORE[cityId] ?? [])];
  const extraPrices = EXTRA_PRICES[cityId] ?? [];

  // No data at all for this city
  if (!base && extra.length === 0) return undefined;

  // Combine the main list with the extra places and prices
  return {
    validFrom: base?.validFrom ?? "2026-11-03",
    card: base?.card,
    activities: [...(base?.activities ?? []), ...extra],
    typicalPrices: [...(base?.typicalPrices ?? []), ...extraPrices],
  };
}