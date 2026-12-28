import test from "node:test";
import assert from "node:assert/strict";
import { budgetBreakdown } from "../src/admin/budgetBreakdown.js";

const rows = [
  { type:"expense", category:"audio", amount:"10.10", status:"paid" },
  { type:"expense", category:"audio", amount:0.20, status:"planned" },
  { type:"expense", category:"art", amount:20, status:"planned" },
  { type:"expense", category:"art", amount:70, status:"cancelled" },
  { type:"income", category:"donation", amount:500, status:"received" }
];
test("Les dépenses du graphique excluent les annulations et les recettes", () => {
  const plot = budgetBreakdown(rows,"all");
  assert.equal(plot.total,30.30);
  assert.deepEqual(plot.byCategory.map(row => row.amount),[20,10.30]);
  assert.equal(plot.byCategory.reduce((sum,row) => sum + row.share,0),1);
});
test("Le détail change avec les lignes visibles et garde des unités comparables", () => {
  assert.equal(budgetBreakdown(rows.filter(row => row.status === "planned"),"due").total,20.2);
  assert.equal(budgetBreakdown(rows.filter(row => row.type === "income"),"income").total,500);
  assert.equal(budgetBreakdown(rows.slice(-1),"all").income,true);
  assert.equal(budgetBreakdown([],"expense").byCategory.length,0);
  assert.equal(budgetBreakdown([{...rows[0],amount:0}],"all").byCategory[0].share,0);
});
