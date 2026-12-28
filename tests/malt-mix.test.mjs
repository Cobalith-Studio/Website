import test from "node:test";
import assert from "node:assert/strict";
import { adjustMalt, minimumBase } from "../src/components/simulators/maltMix.js";
import { createInitialBeerState, maltCategories } from "../src/lib/beer.js";

test("lowering the base redistributes to active malts only", () => {
  const { malts } = createInitialBeerState();
  assert.equal(minimumBase(malts), 70);
  const next = adjustMalt(malts, "base", { percent: 77 });
  assert.equal(next.base.percent, 77);
  assert.equal(next.others.percent, 23);
  assert.equal(malts.base.percent, 78);
  const plain = adjustMalt(next, "others", { option: "none" });
  assert.equal(plain.base.percent, 100);
  assert.equal(plain.others.percent, 0);
});

test("changes at slider limits always retain a complete recipe", () => {
  let { malts } = createInitialBeerState();
  for (const [id, category] of Object.entries(maltCategories)) {
    const option = Object.keys(category.options).find(id => id !== "none");
    malts = adjustMalt(malts, id, { option });
  }
  for (const id of Object.keys(malts)) {
    for (const percent of [0, 100, 19, 51, 80]) {
      malts = adjustMalt(malts, id, { percent });
      assert.equal(Object.values(malts).reduce((sum, malt) => sum + malt.percent, 0), 100);
      for (const [key, malt] of Object.entries(malts)) {
        assert.ok(malt.percent >= maltCategories[key].min && malt.percent <= maltCategories[key].max);
      }
    }
  }
});
