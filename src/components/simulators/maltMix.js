import { maltCategories } from "../../lib/beer.js";

export function minimumBase(malts) {
  const capacity = Object.entries(malts).reduce((sum, [key, malt]) =>
    key === "base" || malt.option === "none" ? sum : sum + maltCategories[key].max, 0);
  return Math.max(maltCategories.base.min, 100 - capacity);
}

// Reallocate only among selected ingredients, using the base malt first.
export function adjustMalt(malts, key, patch) {
  const selected = { ...malts[key], ...patch };
  const min = key === "base" ? minimumBase(malts) : maltCategories[key].min;
  const requested = Math.max(min, Math.min(maltCategories[key].max, selected.percent));
  selected.percent = selected.option === "none" ? 0 : requested;
  let remaining = malts[key].percent - selected.percent;
  const next = { ...malts, [key]: selected };
  for (const id of Object.keys(maltCategories)) {
    if (!remaining) break;
    if (id === key || malts[id].option === "none") continue;
    const { min, max } = maltCategories[id];
    const current = malts[id].percent;
    const percent = Math.max(min, Math.min(max, current + remaining));
    remaining -= percent - current;
    next[id] = { ...malts[id], percent };
  }
  selected.percent += remaining;
  return next;
}
