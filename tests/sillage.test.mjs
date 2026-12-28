import test from "node:test";
import assert from "node:assert/strict";
import { loadSillage, sillageHome } from "../src/admin/sillage.js";

test("the team link accepts an HTTPS home only", () => {
  assert.equal(sillageHome("https://sillage.example"),"https://sillage.example/");
  for (const invalid of [undefined, "", "/equipe", "http://sillage.example", "https://sillage.example/login",
    "https://user@site.example", "https://site.example/#invitation=test", "https://site.example/?code=demo",
    "https://site.example/path/..", "https://site.example/?", "https://site.example/#"]) {
    assert.equal(sillageHome(invalid),null);
  }
});

test("the private team link uses the single Sillage record and falls back on errors", async () => {
  const calls = [];
  const address = await loadSillage(async (...args) => {
    calls.push(args);
    return {ok:true,record:{url:"https://sillage.example"}};
  });
  assert.deepEqual(calls, [["team_links","sillage"]]);
  assert.equal(address,"https://sillage.example/");
  for (const response of [{ok:false},{ok:true,record:null},{ok:true,record:{url:"https://sillage.example/#invite"}}]) {
    assert.equal(await loadSillage(async () => response), null);
  }
  assert.equal(await loadSillage(async () => { throw Error("offline"); }), null);
});
