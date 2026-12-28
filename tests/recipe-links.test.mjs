import test from "node:test";
import assert from "node:assert/strict";
import {
  recipe, recipePath, linkedRecipe, varieties, methods, terroir, wineSteps
} from "../src/components/grappe/recipe.js";
import { simulateWineRecipe } from "../src/lib/wineEngine.js";

const roundTrip = state => linkedRecipe(recipePath(state).split("?")[1]);

test("all varieties, presets and site conditions reopen independently of tab storage", () => {
  for (const { value } of varieties) {
    for (const method of methods) {
      const state = recipe(value, method.value);
      assert.deepEqual(roundTrip(state), state);
    }
  }
  for (const { key, options } of terroir) {
    for (const { value } of options) {
      const state = recipe();
      state.context[key] = value;
      assert.deepEqual(roundTrip(state), state);
    }
  }
});

test("pressing order, fermentation and barrel settings reproduce the same wine", () => {
  for (const grape of ["chardonnay", "syrah"]) {
    const state = { ...recipe(grape), method: "custom" };
    Object.assign(state.assignment, { elevage: "yes", elevageType: "french_oak" });
    for (const { id, options } of wineSteps(state.assignment)) {
      for (const { value } of options) {
        const sample = { ...state, assignment: { ...state.assignment, [id]: value } };
        const restored = roundTrip(sample);
        assert.deepEqual(restored, sample);
        const simulate = r => simulateWineRecipe(r.cepage, r.context, r.assignment);
        assert.deepEqual(simulate(restored), simulate(sample));
      }
    }
  }
});

test("legacy links, invalid inputs and unrelated metadata", () => {
  assert.equal(linkedRecipe("?source=book"), undefined);
  for (const query of ["cepage=unknown", "cepage=syrah&methode=unknown",
    "cepage=syrah&methode=custom&soil=unknown", "cepage=syrah&methode=custom&harvest=unknown"]) {
    assert.equal(linkedRecipe(query), null);
  }
  const state = recipe("syrah");
  assert.equal(recipePath({ ...state, source: "internal", private: "x" }),
    "/simulateur/vin/concevoir?cepage=syrah&methode=auto");
});
