import { distanceKm } from "@/lib/geo";
import type { Place, PlaceSummary } from "./types";

/**
 * Demo provider: clearly fictional restaurants spread around Frankfurt.
 * Every name carries a Demo/Muster/Beispiel prefix, reviews are written
 * as obvious sample content and photos are generated placeholders in
 * public/demo/. No real business is described or rated here.
 */

type Lang = "de" | "en";

const ATTRIBUTION = {
  de: "Demo-Daten – frei erfundene Beispiel-Restaurants",
  en: "Demo data – entirely fictional example restaurants",
} as const;

type DemoPlace = Omit<
  Place,
  "description" | "reviews" | "source" | "attribution"
> & {
  description: Record<Lang, string>;
  reviews: {
    author: string;
    rating: number;
    text: Record<Lang, string>;
    relativeTime: Record<Lang, string>;
  }[];
};

const demoPlaces: DemoPlace[] = [
  {
    id: "demo-bistro-mainufer",
    name: "Demo-Bistro Mainufer",
    address: "Beispielweg 1, 60594 Frankfurt (Demo)",
    lat: 50.1055,
    lng: 8.6724,
    cuisine: ["Deutsch", "Bistro"],
    priceLevel: 2,
    rating: 4.4,
    ratingCount: 128,
    openNow: true,
    openingHours: ["Mo–Fr 11:30–22:00", "Sa–So 10:00–23:00"],
    description: {
      de: "Erfundenes Bistro am Mainufer, das zeigt, wie ein Eintrag mit echten Daten aussehen würde.",
      en: "Invented riverside bistro that shows how an entry looks once real data is connected.",
    },
    photos: [{ url: "/demo/demo-bistro-mainufer.svg" }],
    reviews: [
      {
        author: "Demo-Gast A",
        rating: 5,
        text: {
          de: "Beispielbewertung: So würde eine echte Rezension an dieser Stelle aussehen.",
          en: "Sample review: this is where a real review would appear.",
        },
        relativeTime: { de: "vor 2 Wochen", en: "2 weeks ago" },
      },
      {
        author: "Demo-Gast B",
        rating: 4,
        text: {
          de: "Zweite Beispielbewertung mit etwas längerem Text, damit das Layout geprüft werden kann.",
          en: "Second sample review with a slightly longer text so the layout can be checked.",
        },
        relativeTime: { de: "vor 1 Monat", en: "a month ago" },
      },
    ],
  },
  {
    id: "demo-trattoria-altstadt",
    name: "Beispiel-Trattoria Altstadt",
    address: "Musterstraße 12, 60311 Frankfurt (Demo)",
    lat: 50.1104,
    lng: 8.6831,
    cuisine: ["Italienisch", "Pizza"],
    priceLevel: 2,
    rating: 4.6,
    ratingCount: 342,
    openNow: true,
    openingHours: ["Di–So 12:00–23:00", "Mo Ruhetag"],
    description: {
      de: "Fiktive Trattoria in der Altstadt – Demo-Eintrag für den Restaurantvergleich.",
      en: "Fictional old-town trattoria – a demo entry for the restaurant comparison.",
    },
    photos: [{ url: "/demo/demo-trattoria-altstadt.svg" }],
    reviews: [
      {
        author: "Demo-Gast C",
        rating: 5,
        text: {
          de: "Beispieltext: Bewertungen stammen später aus der gewählten Datenquelle.",
          en: "Sample text: reviews will come from the configured data source later.",
        },
        relativeTime: { de: "vor 3 Tagen", en: "3 days ago" },
      },
    ],
  },
  {
    id: "demo-cafe-palmengarten",
    name: "Muster-Café Palmengarten",
    address: "Demoallee 7, 60325 Frankfurt (Demo)",
    lat: 50.1228,
    lng: 8.6583,
    cuisine: ["Café", "Kuchen"],
    priceLevel: 1,
    rating: 4.2,
    ratingCount: 87,
    openNow: false,
    openingHours: ["Mo–So 09:00–18:00"],
    description: {
      de: "Erfundenes Café nahe Palmengarten mit Demo-Inhalten für Fotos und Bewertungen.",
      en: "Invented café near the Palmengarten with demo photos and reviews.",
    },
    photos: [{ url: "/demo/demo-cafe-palmengarten.svg" }],
    reviews: [
      {
        author: "Demo-Gast D",
        rating: 4,
        text: {
          de: "Beispielbewertung für ein Café – kein echtes Geschäft.",
          en: "Sample review for a café – not a real business.",
        },
        relativeTime: { de: "vor 5 Tagen", en: "5 days ago" },
      },
    ],
  },
  {
    id: "demo-sushi-westend",
    name: "Test-Sushi Westend",
    address: "Beispielgasse 3, 60323 Frankfurt (Demo)",
    lat: 50.1172,
    lng: 8.6652,
    cuisine: ["Japanisch", "Sushi"],
    priceLevel: 3,
    rating: 4.7,
    ratingCount: 210,
    openNow: true,
    openingHours: ["Mo–Sa 17:00–23:00"],
    description: {
      de: "Fiktives Sushi-Restaurant im Westend – zeigt die höhere Preisklasse im Vergleich.",
      en: "Fictional Westend sushi spot – shows the higher price level in the comparison.",
    },
    photos: [{ url: "/demo/demo-sushi-westend.svg" }],
    reviews: [
      {
        author: "Demo-Gast E",
        rating: 5,
        text: {
          de: "Demo-Rezension: Platzhaltertext ohne Bezug zu einem echten Lokal.",
          en: "Demo review: placeholder text with no relation to a real place.",
        },
        relativeTime: { de: "vor 1 Woche", en: "a week ago" },
      },
    ],
  },
  {
    id: "demo-curry-bornheim",
    name: "Demo-Curryhaus Bornheim",
    address: "Mustergasse 44, 60385 Frankfurt (Demo)",
    lat: 50.1286,
    lng: 8.7103,
    cuisine: ["Indisch", "Curry"],
    priceLevel: 2,
    rating: 4.3,
    ratingCount: 156,
    openNow: true,
    openingHours: ["Mo–So 11:30–22:30"],
    description: {
      de: "Erfundenes Curryhaus in Bornheim als Beispiel für die Umkreissuche.",
      en: "Invented Bornheim curry house, an example result for the radius search.",
    },
    photos: [{ url: "/demo/demo-curry-bornheim.svg" }],
    reviews: [
      {
        author: "Demo-Gast F",
        rating: 4,
        text: {
          de: "Beispielbewertung Nummer sechs – Inhalte sind frei erfunden.",
          en: "Sample review number six – contents are entirely made up.",
        },
        relativeTime: { de: "vor 2 Monaten", en: "2 months ago" },
      },
    ],
  },
  {
    id: "demo-brauhaus-sachsenhausen",
    name: "Beispiel-Brauhaus Sachsenhausen",
    address: "Demoplatz 9, 60594 Frankfurt (Demo)",
    lat: 50.1023,
    lng: 8.6868,
    cuisine: ["Deutsch", "Apfelwein"],
    priceLevel: 2,
    rating: 4.1,
    ratingCount: 420,
    openNow: true,
    openingHours: ["Mo–So 16:00–00:00"],
    description: {
      de: "Fiktives Brauhaus in Sachsenhausen mit vielen Demo-Bewertungen.",
      en: "Fictional Sachsenhausen brewhouse with a large demo review count.",
    },
    photos: [{ url: "/demo/demo-brauhaus-sachsenhausen.svg" }],
    reviews: [
      {
        author: "Demo-Gast G",
        rating: 4,
        text: {
          de: "Platzhalter-Rezension für das Demo-Brauhaus.",
          en: "Placeholder review for the demo brewhouse.",
        },
        relativeTime: { de: "vor 3 Wochen", en: "3 weeks ago" },
      },
      {
        author: "Demo-Gast H",
        rating: 3,
        text: {
          de: "Auch mittlere Bewertungen gehören in eine Demo, damit alles getestet ist.",
          en: "A demo also needs middling ratings so everything is tested.",
        },
        relativeTime: { de: "vor 2 Monaten", en: "2 months ago" },
      },
    ],
  },
  {
    id: "demo-mezze-bockenheim",
    name: "Muster-Mezze Bockenheim",
    address: "Beispielring 21, 60487 Frankfurt (Demo)",
    lat: 50.1241,
    lng: 8.6389,
    cuisine: ["Libanesisch", "Mezze", "Vegetarisch"],
    priceLevel: 1,
    rating: 4.5,
    ratingCount: 98,
    openNow: false,
    openingHours: ["Di–So 12:00–22:00"],
    description: {
      de: "Erfundenes Mezze-Lokal in Bockenheim – günstige Preisklasse im Demo-Datensatz.",
      en: "Invented Bockenheim mezze place – the budget price level in the demo data set.",
    },
    photos: [{ url: "/demo/demo-mezze-bockenheim.svg" }],
    reviews: [
      {
        author: "Demo-Gast I",
        rating: 5,
        text: {
          de: "Beispieltext einer begeisterten Demo-Bewertung.",
          en: "Sample text of an enthusiastic demo review.",
        },
        relativeTime: { de: "vor 4 Tagen", en: "4 days ago" },
      },
    ],
  },
  {
    id: "demo-burger-ostend",
    name: "Demo-Burgerwerk Ostend",
    address: "Musterufer 5, 60314 Frankfurt (Demo)",
    lat: 50.1119,
    lng: 8.7052,
    cuisine: ["Burger", "Amerikanisch"],
    priceLevel: 2,
    rating: 3.9,
    ratingCount: 64,
    openNow: true,
    openingHours: ["Mo–So 12:00–23:00"],
    description: {
      de: "Fiktiver Burgerladen im Ostend – komplettiert die acht Demo-Restaurants.",
      en: "Fictional Ostend burger joint – completes the eight demo restaurants.",
    },
    photos: [{ url: "/demo/demo-burger-ostend.svg" }],
    reviews: [
      {
        author: "Demo-Gast J",
        rating: 4,
        text: {
          de: "Letzte Beispielbewertung im Demo-Datensatz.",
          en: "Final sample review in the demo data set.",
        },
        relativeTime: { de: "vor 6 Tagen", en: "6 days ago" },
      },
    ],
  },
];

function toPlace(p: DemoPlace, lang: Lang): Place {
  return {
    ...p,
    description: p.description[lang],
    reviews: p.reviews.map((r) => ({
      author: r.author,
      rating: r.rating,
      text: r.text[lang],
      relativeTime: r.relativeTime[lang],
      source: "Demo",
    })),
    source: "demo",
    attribution: ATTRIBUTION[lang],
  };
}

export function searchDemo(
  lat: number,
  lng: number,
  radiusKm: number,
  lang: Lang
): { places: PlaceSummary[]; attribution: string } {
  const places = demoPlaces
    .map((p) => ({
      ...toPlace(p, lang),
      distanceKm: distanceKm({ lat, lng }, { lat: p.lat, lng: p.lng }),
    }))
    .filter((p) => p.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
  return { places, attribution: ATTRIBUTION[lang] };
}

export function getDemoPlace(id: string, lang: Lang): Place | null {
  const p = demoPlaces.find((x) => x.id === id);
  return p ? toPlace(p, lang) : null;
}
