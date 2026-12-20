import { describe, expect, it } from "vitest";
import { timetableName, townStopsFromFile } from "./stopNames";

describe("timetableName", () => {
  it("names stops like the RMV timetable", () => {
    expect(timetableName("Friedhof", "Niddatal", "Assenheim")).toBe("Niddatal-Assenheim Friedhof");
    expect(timetableName("Assenheim Bahnhof", "Niddatal", "Assenheim")).toBe("Niddatal-Assenheim Bahnhof");
    expect(timetableName("Rathaus", "Niddatal", "Niddatal")).toBe("Niddatal Rathaus");
    expect(timetableName("Niddatal-Ilbenstadt Kirche", "Niddatal", "Ilbenstadt")).toBe("Niddatal-Ilbenstadt Kirche");
    expect(timetableName("Frankfurt (Main) Konstablerwache", "Frankfurt am Main")).toBe("Frankfurt (Main) Konstablerwache");
  });
});

describe("townStopsFromFile", () => {
  it("names, merges and sorts a town's stops", () => {
    const list = townStopsFromFile({
      town: "Niddatal",
      stops: [
        ["Friedhof", "Bönstadt", "bus", 50.281, 8.841],
        ["Friedhof", "Assenheim", "bus", 50.301, 8.801],
        ["Assenheim Friedhof", "Assenheim", "bus", 50.3012, 8.8012],
        ["Assenheim (Oberhess)", "Assenheim", "train", 50.299, 8.802],
      ],
    });
    expect(list.map((s) => s.name)).toEqual([
      "Assenheim (Oberhess)",
      "Niddatal-Assenheim Friedhof",
      "Niddatal-Bönstadt Friedhof",
    ]);
  });
});
