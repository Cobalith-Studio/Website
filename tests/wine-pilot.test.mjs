import test from "node:test";
import assert from "node:assert/strict";
import { changeVariety, examples, readRecipe, recipe, rememberRecipe, varieties, wineSteps } from "../src/components/grappe/recipe.js";
import { createDefaultContext, getCepageById, simulateWineRecipe } from "../src/lib/wineEngine.js";

const run = state => simulateWineRecipe(state.cepage, state.context, state.assignment);

test("four examples and four distinct results from the same pinot noir", () => {
  const expected = ["Blanc", "Rose", "Rouge", "Effervescent"];
  examples.forEach(([, id, method], index) => {
    assert.equal(run(recipe(id, method)).type, expected[index]);
  });
  const results = ["direct", "short", "long", "early"].map(mode => run(recipe("pinot_noir", mode)).type);
  assert.deepEqual(results, ["Blanc de Noirs", "Rose", "Rouge", "Effervescent"]);
  assert.equal(run(recipe("chardonnay", "long")).type, "Vin Orange");
  const late = recipe("gewurztraminer", "custom", { soil: "clay", sun: "high", rain: "low" });
  late.assignment.harvest = "post-mature";
  assert.equal(run(late).type, "Liquoreux");
});

test("automatic method follows the grape and manual choices survive changing varieties", () => {
  const manual = recipe("pinot_noir", "custom", { ...createDefaultContext(), soil: "volcanic" });
  manual.assignment.elevage = "yes";
  manual.assignment.elevageType = "american_oak";
  assert.equal(varieties.length, 35);
  for (const { value } of varieties) {
    const auto = changeVariety(recipe(), value);
    assert.equal(run(auto).type, getCepageById(value).isRed ? "Rouge" : "Blanc");
    const switched = changeVariety(manual, value);
    assert.ok(wineSteps(switched.assignment).some(step => step.id === "elevageChauffe"));
    assert.deepEqual(switched, { ...manual, cepage: value });
  }
});

test("session restores a custom recipe and ignores malformed or unknown choices", () => {
  const storage = new Map();
  globalThis.sessionStorage = {
    setItem: (key, value) => storage.set(key, value),
    getItem: key => storage.get(key)
  };
  try {
    const custom = recipe("syrah", "long");
    custom.method = "custom";
    Object.assign(custom.assignment, { elevage: "yes", elevageType: "french_oak", elevageChauffe: "strong" });
    rememberRecipe(custom);
    assert.deepEqual(readRecipe(), custom);
    rememberRecipe({ ...custom, cepage: "unknown" });
    assert.deepEqual(readRecipe(), recipe());
    storage.set([...storage.keys()][0], "{");
    assert.deepEqual(readRecipe(), recipe());
  } finally { delete globalThis.sessionStorage; }
});
