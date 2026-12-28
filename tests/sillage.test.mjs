import test from "node:test";
import assert from "node:assert/strict";
import { sillageHome } from "../src/admin/sillage.js";

test("the team link accepts an HTTPS home only", () => {
  assert.equal(sillageHome("https://sillage.example"),"https://sillage.example/");
  for (const invalid of [undefined, "", "/equipe", "http://sillage.example", "https://sillage.example/login",
    "https://user@site.example", "https://site.example/#invitation=test", "https://site.example/?code=demo"]) {
    assert.equal(sillageHome(invalid),null);
  }
});
