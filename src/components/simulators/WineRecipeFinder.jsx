import { usePreferences } from "../grappe/Preferences";
import { useVisitState } from "../grappe/visits";
import { Icon } from "../grappe/Artwork";
import Cuvees from "./Cuvees";
import WaitMark from "../grappe/WaitMark";
import SearchWorker from "./wineSearch.worker.js?worker&inline";
import { useEffect, useMemo, useRef, useState } from "react";
import CustomSelect from "../ui/CustomSelect";
import {
  getAllWineAromaOptions,
  getCepageOptions,
  getSearchContextFields,
  getWineDistinctiveStyleOptions
} from "../../lib/wineEngine";

const typeOptions = [
  { value: "", label: "Sans importance" },
  { value: "Effervescent", label: "Effervescent" },
  { value: "Blanc", label: "Blanc" },
  { value: "Blanc de Noirs", label: "Blanc de Noirs" },
  { value: "Vin Orange", label: "Vin orange" },
  { value: "Rose", label: "Rosé" },
  { value: "Rouge", label: "Rouge" },
  { value: "Liquoreux", label: "Liquoreux" }
];

const rangeDefinitions = [
  { key: "alcohol", label: "Alcool % vol", min: 0, max: 15.5, step: 0.5, suffix: "%" },
  { key: "sugar", label: "Sucre g/L", min: 0, max: 135, step: 0.1, suffix: " g/L" },
  { key: "acidity", label: "Acidité", min: 0, max: 13, step: 0.1, suffix: "" },
  { key: "tannins", label: "Tanins", min: 0, max: 265, step: 0.1, suffix: "" }
];

function normalizeRangeValue(value) {
  const rounded = Number(value);
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function clampRangeValue(value, min, max) {
  return Math.max(min, Math.min(max, Number(value.toFixed(1))));
}

function StepIcon({ type }) {
  return (
    <svg viewBox="0 0 12 12" className="wine-step-button-icon" aria-hidden="true">
      <path d="M2.5 6h7" />
      {type === "plus" ? <path d="M6 2.5v7" /> : null}
    </svg>
  );
}

function MultiAddField({
  label,
  options,
  selected,
  onAdd,
  onRemove,
  placeholder,
  priorityMode,
  priorityKey,
  onPriorityToggle
}) {
  const { t } = usePreferences();
  const isPriorityActive = priorityMode === priorityKey;
  return (
    <div className="field wine-add-field">
      <div className="wine-add-head">
        <span>{t(label)}</span>
        {selected.length > 0 && <button
          type="button" aria-pressed={isPriorityActive}
          className={`wine-priority-button ${isPriorityActive ? "wine-priority-button--active" : ""}`}
          onClick={onPriorityToggle}
          title={t("Donner plus de poids à ce critère")}
        >
          {isPriorityActive && <span aria-hidden="true">✓ </span>}{t("Priorité")}
        </button>}
      </div>
      <div className="wine-add-row">
        <CustomSelect label={label} value="" onChange={onAdd} options={options} disabled={!options.length} placeholder={placeholder} />
      </div>
      {selected.length ? (
        <div className="profile-pill-grid">
          {selected.map((item) => (
            <button key={item.value} type="button" className="profile-pill profile-pill-button" onClick={() => onRemove(item.value)}>
              {t(item.label)} {t("×")}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function RangeSliderField({ definition, minValue, maxValue, onMinChange, onMaxChange }) {
  const { t, lang } = usePreferences();
  const decimal = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
  const formatRangeValue = (value, unit) =>
    decimal.format(value) + (unit === "%" && ["fr", "ru"].includes(lang) ? " %" : unit);
  const span = definition.max - definition.min;
  const minPercent = ((minValue - definition.min) / span) * 100;
  const maxPercent = ((maxValue - definition.min) / span) * 100;
  const minDown = () => onMinChange(clampRangeValue(minValue - definition.step, definition.min, maxValue));
  const minUp = () => onMinChange(clampRangeValue(minValue + definition.step, definition.min, maxValue));
  const maxDown = () => onMaxChange(clampRangeValue(maxValue - definition.step, minValue, definition.max));
  const maxUp = () => onMaxChange(clampRangeValue(maxValue + definition.step, minValue, definition.max));
  return (
    <div className="wine-range-field wine-range-field--slider">
      <div className="wine-range-head">
        <span>{t(definition.label)}</span>
        <div className="wine-range-values">
          <div className="wine-range-stepper">
            <small>{t("Min")}</small>
            <button type="button" className="wine-step-button" aria-label={t(definition.label) + t(" · minimum · diminuer")} onClick={minDown} disabled={minValue <= definition.min}><StepIcon type="minus" /></button>
            <strong>{formatRangeValue(minValue, definition.suffix)}</strong>
            <button type="button" className="wine-step-button" aria-label={t(definition.label) + t(" · minimum · augmenter")} onClick={minUp} disabled={minValue >= maxValue}><StepIcon type="plus" /></button>
          </div>
          <div className="wine-range-stepper">
            <small>{t("Max")}</small>
            <button type="button" className="wine-step-button" aria-label={t(definition.label) + t(" · maximum · diminuer")} onClick={maxDown} disabled={maxValue <= minValue}><StepIcon type="minus" /></button>
            <strong>{formatRangeValue(maxValue, definition.suffix)}</strong>
            <button type="button" className="wine-step-button" aria-label={t(definition.label) + t(" · maximum · augmenter")} onClick={maxUp} disabled={maxValue >= definition.max}><StepIcon type="plus" /></button>
          </div>
        </div>
      </div>
      <div className="wine-dual-range">
        <div className="wine-dual-range-track" />
        <div
          className="wine-dual-range-fill"
          style={{ left: `${minPercent}%`, width: `${Math.max(0, maxPercent - minPercent)}%` }}
        />
        <input
          type="range" aria-label={t(definition.label) + t(" minimum")}
          min={definition.min}
          max={definition.max}
          step={definition.step}
          value={minValue}
          style={{ zIndex: minValue === definition.max ? 2 : undefined }}
          onChange={(event) => onMinChange(Number(event.target.value))}
          className="wine-dual-range-input"
        />
        <input
          type="range" aria-label={t(definition.label) + t(" maximum")}
          min={definition.min}
          max={definition.max}
          step={definition.step}
          value={maxValue}
          onChange={(event) => onMaxChange(Number(event.target.value))}
          className="wine-dual-range-input"
        />
      </div>
      <div className="wine-range-extremes">
        <small>{formatRangeValue(definition.min, definition.suffix)}</small>
        <small>{formatRangeValue(definition.max, definition.suffix)}</small>
      </div>
    </div>
  );
}

function MoreCriteria({ label, summary, children }) {
  const { t } = usePreferences();
  const [open, setOpen] = useVisitState(label, () => matchMedia("(min-width: 1111px)").matches);
  return (
    <details className="finder-fold" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>
        <strong>{t(label)}</strong>
        <span>{summary}</span>
        <Icon name="chev" />
      </summary>
      {children}
    </details>
  );
}

export default function WineRecipeFinder() {
  const { t, lang } = usePreferences();
  const [context, setContext] = useVisitState("context", { soil: "", sun: "", rain: "" });
  const [criteria, setCriteria] = useVisitState("criteria", {
    cepageId: "",
    type: "",
    distinctiveStyles: [],
    alcoholMin: 0,
    alcoholMax: 15.5,
    sugarMin: 0,
    sugarMax: 135,
    acidityMin: 0,
    acidityMax: 13,
    tanninsMin: 0,
    tanninsMax: 265,
    aromaNotes: [],
    priorityMode: ""
  });
  const task = useRef(null);
  const feedback = useRef(null);
  const [cancelled, setCancelled] = useState(false);
  const [evaluated, setEvaluated] = useState(0);
  const [failure, setFailure] = useState(false);
  const [results, setResults] = useVisitState("results", null);
  const [isComputing, setIsComputing] = useState(false);

  const contextFields = useMemo(() => getSearchContextFields(), []);
  const aromaOptions = useMemo(() => getAllWineAromaOptions(), []);
  const styleOptions = useMemo(() => getWineDistinctiveStyleOptions(), []);

  const selectedAromaItems = criteria.aromaNotes.map((value) => aromaOptions.find((option) => option.value === value) ?? { value, label: value });
  const selectedStyleItems = criteria.distinctiveStyles.map((value) => styleOptions.find((option) => option.value === value) ?? { value, label: value });

  function updateContext(key, value) {
    setContext((current) => ({ ...current, [key]: value }));
  }

  function updateCriteria(key, value) {
    setCriteria((current) => ({ ...current, [key]: value }));
  }

  function updateRange(key, bound, nextValue) {
    setCriteria((current) => {
      const minKey = `${key}Min`;
      const maxKey = `${key}Max`;
      if (bound === "Min") {
        return {
          ...current,
          [minKey]: Math.min(nextValue, current[maxKey])
        };
      }
      return {
        ...current,
        [maxKey]: Math.max(nextValue, current[minKey])
      };
    });
  }

  function addArrayValue(key, pendingValue) {
    if (!pendingValue) {
      return;
    }
    setCriteria((current) => ({
      ...current,
      [key]: current[key].includes(pendingValue) ? current[key] : [...current[key], pendingValue]
    }));
  }

  function removeArrayValue(key, value) {
    setCriteria((current) => {
      const nextValues = current[key].filter((item) => item !== value);
      const nextPriorityMode =
        (key === "aromaNotes" && current.priorityMode === "aromas" && !nextValues.length) ||
        (key === "distinctiveStyles" && current.priorityMode === "styles" && !nextValues.length)
          ? ""
          : current.priorityMode;
      return {
        ...current,
        [key]: nextValues,
        priorityMode: nextPriorityMode
      };
    });
  }

  function togglePriorityMode(mode) {
    setCriteria((current) => ({
      ...current,
      priorityMode: current.priorityMode === mode ? "" : mode
    }));
  }

  function cancel() {
    task.current?.terminate();
    task.current = null;
    setIsComputing(false);
  }

  const inputs = useRef({ criteria, context });
  useEffect(() => {
    if (inputs.current.criteria !== criteria || inputs.current.context !== context) setResults(null);
    inputs.current = { criteria, context };
    setCancelled(false);
    setFailure(false);
    cancel();
    return () => task.current?.terminate();
  }, [criteria, context]);

  function computeRecipes() {
    cancel();
    setEvaluated(0);
    setCancelled(false);
    setIsComputing(true);
    requestAnimationFrame(() => {
      if (!feedback.current) return;
      feedback.current.focus({ preventScroll: true });
      feedback.current.scrollIntoView({ block: "nearest" });
    });
    setFailure(false);
    try {
      const normalizedCriteria = {
        ...criteria,
        alcoholMin: normalizeRangeValue(criteria.alcoholMin),
        alcoholMax: normalizeRangeValue(criteria.alcoholMax),
        sugarMin: normalizeRangeValue(criteria.sugarMin),
        sugarMax: normalizeRangeValue(criteria.sugarMax),
        acidityMin: normalizeRangeValue(criteria.acidityMin),
        acidityMax: normalizeRangeValue(criteria.acidityMax),
        tanninsMin: normalizeRangeValue(criteria.tanninsMin),
        tanninsMax: normalizeRangeValue(criteria.tanninsMax)
      };
      const worker = new SearchWorker();
      task.current = worker;
      worker.onmessage = event => {
        if (task.current !== worker) return;
        if (event.data.evaluated != null) {
          setEvaluated(event.data.evaluated);
          return;
        }
        setResults(event.data);
        cancel();
      };
      worker.onerror = () => {
        if (task.current !== worker) return;
        setFailure(true);
        cancel();
      };
      worker.postMessage({ context, criteria: normalizedCriteria });
    } catch {
      cancel();
      setFailure(true);
    }
  }

  const fieldSummary = contextFields.filter(field => context[field.key]).map(field =>
    t(field.options.find(option => option.value === context[field.key])?.label));
  const bounds = rangeDefinitions.filter(({ key, min, max }) =>
    criteria[key + "Min"] !== min || criteria[key + "Max"] !== max);
  const displayedResults = results?.slice(0, 3) ?? null;

  return (
    <div className="wine-finder-page">
      <section className="panel beer-panel beer-panel--input wine-finder-criteria-panel">
        <div className="panel-heading">
          <p className="panel-kicker">{t("Trouver la recette")}</p>
          <h2>{t("Vin recherché")}</h2>
          <button type="button" className="button button-primary quick-compute" onClick={computeRecipes} disabled={isComputing}>{t(isComputing ? "Calcul en cours…" : "Calculer les recettes")}</button>
          <p>{t("Choisissez les critères qui comptent pour vous. Laissez les autres libres.")}</p>
        </div>

        <div className="wine-finder-criteria-grid">
          <div className="beer-subpanel wine-finder-criteria-column">
            <div className="field-grid main-filters">
              <label className="field">
                <span>{t("Type")}</span>
                <CustomSelect value={criteria.type} onChange={(value) => updateCriteria("type", value)} options={typeOptions} />
              </label>
              <label className="field">
                <span>{t("Cépage")}</span>
                <CustomSelect
                  value={criteria.cepageId}
                  onChange={(value) => updateCriteria("cepageId", value)}
                  options={[{ value: "", label: "Sans importance" }, ...getCepageOptions()]}
                />
              </label>
            </div>
            <MultiAddField
              label={t("Styles distinctifs")}
              options={styleOptions.filter((option) => !criteria.distinctiveStyles.includes(option.value))}
              selected={selectedStyleItems}
              onAdd={(value) => addArrayValue("distinctiveStyles", value)}
              onRemove={(value) => removeArrayValue("distinctiveStyles", value)}
              placeholder={t("Ajouter un style")}
              priorityMode={criteria.priorityMode}
              priorityKey="styles"
              onPriorityToggle={() => togglePriorityMode("styles")}
            />
            <MultiAddField
              label={t("Notes aromatiques")}
              options={aromaOptions.filter((option) => !criteria.aromaNotes.includes(option.value))}
              selected={selectedAromaItems}
              onAdd={(value) => addArrayValue("aromaNotes", value)}
              onRemove={(value) => removeArrayValue("aromaNotes", value)}
              placeholder={t("Ajouter une note")}
              priorityMode={criteria.priorityMode}
              priorityKey="aromas"
              onPriorityToggle={() => togglePriorityMode("aromas")}
            />
          </div>

          <MoreCriteria label="Parcelle" summary={fieldSummary.length ? fieldSummary.join(" · ") : t("Sol, soleil et pluie")}>
            <div className="field-grid terrain-filters">
              {contextFields.map((field) => (
                <label className="field" key={field.key}>
                  <span>{t(field.label)}</span>
                  <CustomSelect
                    value={context[field.key]}
                    onChange={(value) => updateContext(field.key, value)}
                    options={field.options}
                  />
                </label>
              ))}
            </div>
          </MoreCriteria>
          <MoreCriteria label="Propriétés ciblées" summary={bounds.length
            ? bounds.map(({ label }) => t(label)).join(" · ")
            : t("Alcool, sucre, acidité et tanins")}>
            <div className="wine-range-layout">
              {rangeDefinitions.map((definition) => (
                <RangeSliderField
                  key={definition.key}
                  definition={definition}
                  minValue={criteria[`${definition.key}Min`]}
                  maxValue={criteria[`${definition.key}Max`]}
                  onMinChange={(value) => updateRange(definition.key, "Min", value)}
                  onMaxChange={(value) => updateRange(definition.key, "Max", value)}
                />
              ))}
            </div>
          </MoreCriteria>
        </div>

        <div className="wine-finder-actions wine-finder-actions--full">
          <button type="button" className="button button-primary" onClick={computeRecipes} disabled={isComputing}>
            {t(isComputing ? "Calcul en cours…" : "Calculer les recettes")}
          </button>
        </div>
      </section>

      <section className="panel beer-panel beer-panel--result wine-finder-results-panel"
        ref={feedback} tabIndex={-1} aria-labelledby="finder-title">
        <div className="panel-heading">
          <p className="panel-kicker">{t("Suggestions")}</p>
          <h2 id="finder-title">{t("Les cuvées les plus proches")}</h2>
          {cancelled && <p role="status">{t("Calcul annulé. Vos critères sont conservés.")}</p>}

        </div>

        {failure ? <p role="alert">{t("La recherche a échoué. Réessayez en précisant le cépage.")}</p> : isComputing ? (
          <div className="wine-finder-empty computing">
            <WaitMark />
            <div>
              <p role="status">{t("Recherche en cours…")}</p>
              <p className="evaluations" aria-live="off">{t("Recettes évaluées")} · {evaluated.toLocaleString(lang)}</p>
            </div>
            <button type="button" className="under" onClick={() => {
              cancel();
              setCancelled(true);
              feedback.current.focus({ preventScroll: true });
            }}>{t("Annuler")}</button>
            {!criteria.cepageId && <p className="scope">{t("La recherche compare plusieurs cépages. Choisissez-en un pour limiter le calcul.")}</p>}
          </div>
        ) : results === null ? cancelled ? null : (
          <div className="wine-finder-empty">
            <p>{t("Lancez le calcul pour comparer jusqu’à trois cuvées.")}</p>
          </div>
        ) : (
          <div className="wine-finder-grid" aria-live="polite"><Cuvees recipes={displayedResults}/> </div>
        )}
      </section>
    </div>
  );
}
