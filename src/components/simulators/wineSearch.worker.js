import { findClosestWineRecipes } from "../../lib/wineEngine";

// The search explores a large number of possible routes. Keep the editor responsive.
self.onmessage = ({ data: { context, criteria } }) => {
  const best = findClosestWineRecipes(context, criteria, evaluated => {
    self.postMessage({ evaluated });
  }).slice(0, 3);
  self.postMessage(best);
};
