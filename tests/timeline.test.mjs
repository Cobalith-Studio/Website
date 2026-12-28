import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calendarPosition } from "../src/components/grappe/calendar.js";
import { aboutRoadmap } from "../src/data/siteContent.js";

test("La flèche suit les dates, même quand les étapes ne sont pas espacées régulièrement", () => {
  const ticks = ["2026-03-01", "2026-03-31", "2026-04-04"].map(actualDate => ({ actualDate }));
  for (const [day, expected] of [["2025-01-01", 0], ["2026-03-01", 0], ["2026-03-16", .5],
    ["2026-03-31", 1], ["2026-04-03", 1.75], ["2026-04-04", 2], ["2027-01-01", 2]]) {
    assert.equal(calendarPosition(ticks, new Date(day + "T23:59:59")), expected);
  }
});

test("Chaque date du calendrier arrive sur son propre jalon", () => {
  for (const [i, step] of aboutRoadmap.entries()) {
    assert.equal(calendarPosition(aboutRoadmap, new Date(step.actualDate + "T12:00:00")), i);
  }
});

test("Tous les jalons, y compris les détails repliés, existent en anglais, russe et chinois", () => {
  const messages = JSON.parse(readFileSync(new URL("../src/components/grappe/messages.json", import.meta.url)));
  for (const { title, date, text } of aboutRoadmap) {
    for (const key of [title, date, text]) {
      const row = messages[key];
      assert.ok(row?.[0] && row[0] !== key, key);
      assert.match(row[1], /[а-яА-Я]/u);
      assert.match(row[2], /\p{Script=Han}/u);
    }
  }
});


import { plural } from "../src/components/grappe/plural.js";
test("Les compteurs distinguent les formes russes et chinoises", () => {
  assert.deepEqual([1, 3, 10, 11, 21].map(n => plural("ru", "card", n)),
    ["карточка", "карточки", "карточек", "карточек", "карточка"]);
  assert.equal(plural("zh", "entry", 3), "条记录");
});
