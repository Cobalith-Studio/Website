import test from "node:test";
import assert from "node:assert/strict";
import { inFrenchOak, linkedRecipe, recipePath } from "../src/components/grappe/recipe.js";
import { simulateWineRecipe } from "../src/lib/wineEngine.js";
import { trials } from "../src/data/book.js";

function pour(sample) {
  const { cepage, context, assignment } = linkedRecipe(recipePath(sample).split("?")[1]);
  return simulateWineRecipe(cepage, context, assignment);
}

test("the two opening examples reproduce the described wines from a fresh link", () => {
  const early = pour({ cepage: "chardonnay", method: "early" });
  assert.equal(early.type, "Effervescent");
  assert.ok(early.aromas.includes("Fleurs"));
  assert.equal(pour({ cepage: "pinot_noir", method: "direct" }).type, "Blanc de Noirs");
});

test("pressing changes the tasting, and ageing keeps the chosen pressing method", () => {
  const tannins = [];
  for (const { method, type } of trials) {
    const young = pour({ cepage: "pinot_noir", method });
    assert.equal(young.type, type);
    tannins.push(young.tannins);
    const aged = pour(inFrenchOak(method));
    for (const key of ["maceration", "pressuragePre", "pressuragePost"]) {
      assert.equal(aged.assignment[key], young.assignment[key]);
    }
    assert.equal(aged.assignment.elevageType, "french_oak");
    assert.equal(aged.assignment.elevageDuration, "long");
  }
  assert.ok(tannins[0] < tannins[1] && tannins[1] < tannins[2]);
  const barrel = pour(inFrenchOak());
  for (const aroma of ["Cerise", "Framboise", "Vanille", "Pain grillé"]) {
    assert.ok(barrel.aromas.includes(aroma));
  }
});
