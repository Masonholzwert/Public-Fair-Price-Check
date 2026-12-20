import { test, expect } from "vitest";
import { cuisineGroupOf as g } from "./cuisineGroups";
test("restaurants land in the right section", () => {
  const cases: [string[], string][] = [
    [["italian","pizza"],"italian"],[["Italienisch","Pizza"],"italian"],[["fast food"],"fastfood"],
    [["hamburger"],"fastfood"],[["Japanisch","Sushi"],"asian"],[["thai"],"asian"],[["Indisch","Curry"],"indian"],
    [["kebab"],"turkish"],[["Türkisch"],"turkish"],[["Libanesisch","Mezze","Vegetarisch"],"turkish"],
    [["arabic"],"turkish"],[["greek"],"mediterranean"],[["mexican"],"latin"],[["steak house"],"steak"],
    [["coffee shop"],"cafe"],[["Café","Kuchen"],"cafe"],[["Deutsch","Bistro"],"german"],[["regional"],"german"],
    [["vegan"],"veggie"],[["vegan","indian"],"indian"],[[],"other"],[["Reis"],"other"],[["Eiscafé"],"cafe"],
    [["breakfast"],"cafe"],[["Burger","Amerikanisch"],"fastfood"],[["Deutsch","Apfelwein"],"german"],
  ];
  for (const [c, want] of cases) expect([c, g(c)]).toEqual([c, want]);
});
