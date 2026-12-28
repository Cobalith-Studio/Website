import test from "node:test";
import assert from "node:assert/strict";
import { createDefaultContext, getContextFields, simulateWineRecipe } from "../src/lib/wineEngine.js";
import { buildCepageGroups, buildGraphForGroup } from "../src/lib/wineGraph.js";

const fields = getContextFields();
for (const [label, context] of [
  ["parcelle initiale", createDefaultContext()],
  ["autre parcelle", Object.fromEntries(fields.map(f => [f.key, f.options.at(-1).value]))]
]) {
  test("Les exemples du graphe reproduisent le vin, ses plages et ses arômes — " + label, () => {
    const groups = buildCepageGroups(context);
    const counts = [];
    for (const group of groups) {
      const graph = buildGraphForGroup(group);
      const bottles = graph.nodes.filter(n => n.type === "bottle");
      counts.push(bottles.length);
      assert.equal(graph.edges.length, graph.nodes.length - 1);
      for (const leaf of bottles) {
        const { cepage, assignment, aromas, styles } = leaf.example;
        assert.ok(group.cepages.some(item => item.id === cepage));
        const recipe = simulateWineRecipe(cepage, context, assignment);
        assert.equal(recipe.type, leaf.output);
        assert.deepEqual(recipe.aromas, aromas);
        assert.deepEqual(recipe.distinctiveStyles, styles);
        assert.equal(leaf.lines[0], "Embouteillage");
        const values = [recipe.sugar, recipe.alcohol, recipe.acidity, recipe.tannins];
        assert.equal(leaf.lines.length, values.length + 1);
        values.forEach((value,i) => {
          const [min, max = min] = leaf.lines[i+1].match(/\d+\.\d+/g).map(Number);
          assert.ok(value >= min - .051 && value <= max + .051, leaf.lines[i+1] + " · " + value);
        });
      }
    }
    if (label === "parcelle initiale") assert.deepEqual(counts, [8,12,5,3]);
  });
}
