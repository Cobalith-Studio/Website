import { designPath } from "./routes.js";
import {
  createDefaultAssignment, createDefaultContext, getCepageById, getCepageOptions,
  getContextFields, getOrderedWineSteps
} from "../../lib/wineEngine.js";

export const varieties = getCepageOptions();
export const terroir = getContextFields();
export const examples = [
  ["Blanc", "chardonnay", "auto"],
  ["Rosé", "grenache_noir", "short"],
  ["Rouge", "syrah", "long"],
  ["Effervescent", "chardonnay", "early"]
];
export const methods = [
  { value: "auto", label: "Adaptée au cépage" },
  { value: "direct", label: "Pressurage direct" },
  { value: "short", label: "Macération courte" },
  { value: "long", label: "Macération longue" },
  { value: "early", label: "Vendange précoce" },
  { value: "custom", label: "Personnalisée" }
];

const ageing = [
  { id: "elevageType", label: "Contenant", options: [
    { value: "inox", label: "Cuve inox" },
    { value: "french_oak", label: "Fût français" },
    { value: "american_oak", label: "Fût américain" }
  ] },
  { id: "elevageDuration", label: "Durée de l’élevage", options: [
    { value: "short", label: "Courte" }, { value: "long", label: "Longue" }
  ] },
  { id: "elevageChauffe", label: "Chauffe du fût", options: [
    { value: "light", label: "Légère" }, { value: "medium", label: "Moyenne" }, { value: "strong", label: "Forte" }
  ] }
];

export function wineSteps(assignment) {
  const steps = getOrderedWineSteps(assignment);
  if (steps.some(step => step.id === "elevage" && step.value === "yes")) {
    steps.push(...ageing.slice(0, assignment.elevageType === "inox" ? 2 : 3));
  }
  return steps;
}

export function recipe(cepage = "chardonnay", method = "auto", context = createDefaultContext()) {
  const assignment = createDefaultAssignment();
  if (method === "long" || (method === "auto" && getCepageById(cepage).isRed)) {
    Object.assign(assignment, { maceration: "long", pressuragePre: "skip", pressuragePost: "soft" });
  }
  if (method === "short") assignment.maceration = "short";
  if (method === "early") assignment.harvest = "pre-mature";
  return { cepage, method, context, assignment };
}

export function changeVariety(state, cepage) {
  return state.method === "auto" ? recipe(cepage, "auto", state.context) : { ...state, cepage };
}

const key = "cobalith.wine.v1";
export function rememberRecipe(state) {
  try { sessionStorage.setItem(key, JSON.stringify(state)); } catch { /* Optional tab storage. */ }
}

const fields = [...new Map([
  ...getOrderedWineSteps(createDefaultAssignment()),
  ...getOrderedWineSteps(recipe("syrah").assignment),
  ...ageing
].map(field => [field.id, field])).values()];

function restore(saved) {
  const valid = (options, value) => options.some(option => option.value === value);
  if (!saved || !valid(varieties, saved.cepage) || !valid(methods, saved.method)) return null;
  const restored = recipe(saved.cepage, saved.method);
  for (const { key, options } of terroir) {
    const value = saved.context?.[key];
    if (value == null) continue;
    if (!valid(options, value)) return null;
    restored.context[key] = value;
  }
  if (saved.method === "custom") {
    for (const { id, options } of fields) {
      const value = saved.assignment?.[id];
      if (value == null) continue;
      if (!valid(options, value)) return null;
      restored.assignment[id] = value;
    }
  }
  return restored;
}

export function readRecipe() {
  try { return restore(JSON.parse(sessionStorage.getItem(key))) ?? recipe(); }
  catch { return recipe(); }
}

// Keep the URL independent of translations and of the visitor's last recipe.
// Only public simulator inputs travel with a link, never results or history.
export function recipePath({ cepage, method, context, assignment }) {
  const params = new URLSearchParams({ cepage, methode: method });
  const base = recipe(cepage, method);
  for (const { key } of terroir) {
    if (context?.[key] != null && context[key] !== base.context[key]) params.set(key, context[key]);
  }
  if (method === "custom") {
    for (const { id } of fields) {
      if (assignment?.[id] != null && assignment[id] !== base.assignment[id]) params.set(id, assignment[id]);
    }
  }
  return designPath + "?" + params;
}

export function linkedRecipe(search) {
  const params = new URLSearchParams(search);
  if (!params.has("cepage") && !params.has("methode")) return undefined;
  const values = Object.fromEntries(params);
  return restore({ cepage: values.cepage, method: values.methode, context: values, assignment: values });
}

export const advice = {
  Blanc: "Le pressurage direct sépare le jus des peaux avant la fermentation.",
  "Blanc de Noirs": "Le raisin est noir. Pressé directement, son jus reste clair. Essayez la macération courte pour obtenir un rosé.",
  Rouge: "Le jus fermente avec les peaux avant le pressurage. Elles donnent au vin sa couleur et ses tanins.",
  Rose: "Le jus prend un peu de couleur au contact des peaux. Le raisin est pressé avant la fermentation.",
  "Vin Orange": "Ce raisin blanc macère avec ses peaux, ce qui donne au vin une teinte ambrée.",
  Effervescent: "La vendange précoce et le pressurage direct donnent ici une base vive pour un vin effervescent.",
  Liquoreux: "La teneur en sucre de cette cuvée donne un vin liquoreux."
};

// The tasting and the home page open the same samples in the editor.
export function inFrenchOak(method = "long") {
  const base = recipe("pinot_noir", method);
  return {
    ...base,
    method: "custom",
    assignment: {
      ...base.assignment, elevage: "yes", elevageType: "french_oak", elevageDuration: "long"
    }
  };
}
