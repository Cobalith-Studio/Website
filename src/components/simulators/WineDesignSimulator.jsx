import { useEffect, useMemo, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useVisitState } from "../grappe/visits";
import { LabNav } from "../grappe/LabNav";
import "../grappe/cellar.css";
import { hasAnyPressurage, simulateWineRecipe } from "../../lib/wineEngine";
import { Icon } from "../grappe/Artwork";
import CustomSelect from "../ui/CustomSelect";
import { usePreferences } from "../grappe/Preferences";
import WineProfile from "../grappe/WineProfile";
import {
  advice, changeVariety, examples, methods, linkedRecipe, readRecipe, recipe, recipePath, rememberRecipe,
  terroir, varieties, wineSteps
} from "../grappe/recipe";

function Field({ id, label, options, value, onChange }) {
  const { t } = usePreferences();
  const text = option => {
    if (id.startsWith("pressurage") && option.value !== "skip") {
      const key = option.value === "soft" ? "Pressurage doux" : "Pressurage fort";
      if (t(key) !== key) return t(key);
    }
    return option.label.split(" / ").map(t).join(" / ");
  };
  const current = options.find(option => option.value === value) ?? options[0];
  return (
    <label className={id}>
      {t(label)}
      <span className="field-control"><CustomSelect data-field={id} label={label} value={current.value}
        onChange={onChange} options={options.map(option => ({ value:option.value, label:text(option) }))} /></span>
    </label>
  );
}

export default function WineDesignSimulator() {
  const { t } = usePreferences();
  const { search } = useLocation();
  const shared = useMemo(() => linkedRecipe(search), [search]);
  const [state, setState] = useVisitState("recipe", () => shared ?? readRecipe());
  const { cepage, context, method, assignment } = state;
  const original = useRef(state);
  const advanced = useRef(null);
  const result = useMemo(() => simulateWineRecipe(cepage, context, assignment), [cepage, context, assignment]);
  const ready = hasAnyPressurage(result.assignment);
  const url = recipePath(state);
  useEffect(() => {
    rememberRecipe(state);
    // Keep HashRouter's history key, source and scroll position. A route change
    // here would remount the form and reset the focused field on every edit.
    if (state !== original.current && location.hash !== "#" + url) {
      history.replaceState(history.state, "", "#" + url);
    }
  }, [state, url]);

  function selectMethod(value) {
    if (value !== "custom") {
      setState(recipe(cepage, value, context));
      return;
    }
    setState({ ...state, method: "custom" });
    advanced.current.open = true;
    advanced.current.querySelector(".choice").focus();
  }

  return (
    <>
      <LabNav recipeUrl={url} />
      {shared === null && state === original.current && <p className="invalid-link" role="status">{t("Lien de recette invalide. Votre cuvée reste inchangée.")}</p>}
      <div className="cellar inner">
        <section className="controls">
          <div className="titlebar">
            <h1>{t("Concevoir un vin")}</h1>
            <button id="reset" title={t("Réinitialiser")} onClick={() => setState(recipe())}>
              <Icon name="rewind" />{t("Réinitialiser")}
            </button>
          </div>
          <div title={t("Une méthode ou une cuvée type remplace ces réglages. Votre parcelle reste inchangée.")} className="choices" role="group" aria-label={t("Exemples de cuvées")}>
            {examples.map(([label, variety, process]) => (
              <button key={label} className="recipe" aria-pressed={variety === cepage && method === process}
                onClick={() => setState(recipe(variety, process, context))}>
                <i aria-hidden="true" />{t(label)}
              </button>
            ))}
          </div>
          <div className="fields">
            <Field id="cepage" label="Cépage" options={varieties} value={cepage}
              onChange={value => setState(changeVariety(state, value))} />
            <Field id="process" label="Vinification" options={methods} value={method} onChange={selectMethod} />
            {terroir.map(({ key, label, options }) => (
              <Field key={key} id={key} label={label} options={options} value={context[key]}
                onChange={value => setState({ ...state, context: { ...context, [key]: value } })} />
            ))}
          </div>
          {ready && method !== "custom" && <p className="hint">{t(advice[result.type])}</p>}
          <details className="fold" ref={advanced} open={matchMedia("(min-width: 1000px)").matches || method === "custom"}>
            <summary>{t("Réglages de vinification")} <Icon name="chev" /></summary>

            <div className="fields advanced">
              {wineSteps(assignment).map(({ id, label, options }) => (
                <Field key={id} id={id} label={label} options={options} value={assignment[id]}
                  onChange={value => setState({ ...state, method: "custom", assignment: { ...assignment, [id]: value } })} />
              ))}
            </div>
          </details>
        </section>
        {ready ? <WineProfile result={result} /> : (
          <p role="status" className="hint">{t("Choisissez un pressurage avant ou après fermentation pour obtenir un vin.")}</p>
        )}
      </div>

    </>
  );
}
