import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plural } from "../src/components/grappe/plural.js";
import { editions } from "../src/pages/legal-reading.js";

const messages = JSON.parse(readFileSync(new URL("../src/components/grappe/messages.json",import.meta.url)));
test("every German and Spanish label, number form and legal summary is present", () => {
  for (const [label, translations] of Object.entries(messages)) {
    for (const i of [4,5]) assert.ok(translations[i]?.trim(),label);
  }
  for (const lang of ["de","es"]) {
    assert.equal(editions[lang].titles.length,3);
    assert.deepEqual(editions[lang].sections.map(s=>s.length),editions.en.sections.map(s=>s.length));
    for (const key of ["card","entry","expense","view","visitor","result"]) {
      for (const n of [0,1,2]) assert.ok(plural(lang,key,n));
    }
  }
  assert.equal(messages["Première version jouable"][4],"Erste spielbare Version");
  assert.equal(messages["Vue d’ensemble"][5],"Resumen");
});
