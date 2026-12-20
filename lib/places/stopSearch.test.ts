import { describe, expect, it } from "vitest";
import { matchScore, queryWords } from "./stopSearch";

describe("matchScore", () => {
  const q = queryWords("Frankfurt west");
  it("finds a station from town + stop words", () => {
    expect(matchScore(q, "Frankfurt (Main) West", "Frankfurt am Main", true)).not.toBeNull();
    expect(matchScore(queryWords("frankf konst"), "Konstablerwache", "Frankfurt am Main")).not.toBeNull();
  });
  it("knows hbf", () => {
    expect(matchScore(queryWords("berlin hbf"), "Berlin Hauptbahnhof", "Berlin", true)).not.toBeNull();
  });
  it("needs every word", () => {
    expect(matchScore(q, "Frankfurt (Main) Hauptbahnhof", "Frankfurt am Main")).toBeNull();
  });
  it("ranks the better match first", () => {
    const west = matchScore(q, "Frankfurt (Main) West", "Frankfurt am Main", true)!;
    const westend = matchScore(q, "Westend", "Frankfurt am Main", true)!;
    expect(west).toBeGreaterThan(westend);
  });
});
