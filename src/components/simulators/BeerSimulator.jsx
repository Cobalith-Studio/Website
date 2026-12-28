import { usePreferences } from "../grappe/Preferences";
import { useMemo, useState } from "react";
import { adjustMalt, minimumBase } from "./maltMix";
import CustomSelect from "../ui/CustomSelect";
import RadarChart from "../ui/RadarChart";
import {
  beerOptions,
  createInitialBeerState,
  getConditioningOptions,
  hopProfiles,
  maltCategories,
  simulateBeer
} from "../../lib/beer";

function ToggleChipGroup({ items, selected, onToggle }) {
  const { t } = usePreferences();
  return (
    <div className="chip-grid dense-chip-grid">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-pressed={selected.includes(item.value)} className={`chip${selected.includes(item.value) ? " is-selected" : ""}`}
          onClick={() => onToggle(item.value)}
        >
          <span>{t(item.label)}</span>
        </button>
      ))}
    </div>
  );
}

function Gauge({ label, value, suffix, percent, toneClass, helper }) {
  const { t } = usePreferences();
  return (
    <div className="metric-gauge">
      <div className="metric-gauge-head">
        <span>{t(label)}</span>
        <strong>
          {t(value)}
          {suffix}
        </strong>
      </div>
      <div className="metric-gauge-track">
        <div className={`metric-gauge-fill ${toneClass}`} style={{ width: `${percent}%` }} />
      </div>
      <small>{t(helper)}</small>
    </div>
  );
}

function MaltControl({ category, min, selected, onOptionChange, onPercentChange }) {
  const { t } = usePreferences();
  return (
    <div className="malt-control">
      <div className="malt-head">
        <div>
          <h3>{t(category.label)}</h3>
          <p>{min}{t("% à")} {category.max}%</p>
        </div>
        <strong>{selected.percent}%</strong>
      </div>
      <CustomSelect
        label={category.label} value={selected.option}
        onChange={onOptionChange}
        options={Object.entries(category.options).map(([id, option]) => ({ value: id, label: option.label }))}
      />
      <input
        type="range" aria-label={category.label + " en pourcentage"}
        min={min}
        disabled={selected.option === "none" || min === category.max}
        max={category.max}
        value={selected.percent}
        onChange={(event) => onPercentChange(Number(event.target.value))}
      />
    </div>
  );
}

export default function BeerSimulator() {
  const { t } = usePreferences();
  const [state, setState] = useState(createInitialBeerState);
  const conditioningOptions = getConditioningOptions(state.fermentation, state.yeast);
  const result = useMemo(() => simulateBeer(state), [state]);

  function updateMalt(categoryId, patch) {
    setState(current => ({ ...current, malts: adjustMalt(current.malts, categoryId, patch) }));
  }

  function toggleFromList(field, value, max = 3) {
    setState((current) => {
      const currentValues = current[field];
      const exists = currentValues.includes(value);
      const nextValues = exists
        ? currentValues.filter((item) => item !== value)
        : currentValues.length >= max
          ? [...currentValues.slice(1), value]
          : [...currentValues, value];
      return { ...current, [field]: nextValues };
    });
  }

  function updateFermentation(value) {
    setState((current) => {
      const next = { ...current, fermentation: value };
      if (value === "spontaneous") {
        next.yeast = "brett";
      }
      const allowed = Object.keys(getConditioningOptions(next.fermentation, next.yeast));
      if (!allowed.includes(next.conditioning)) {
        next.conditioning = allowed[0];
      }
      return next;
    });
  }

  function updateYeast(value) {
    setState((current) => {
      const next = { ...current, yeast: value };
      const allowed = Object.keys(getConditioningOptions(next.fermentation, next.yeast));
      if (!allowed.includes(next.conditioning)) {
        next.conditioning = allowed[0];
      }
      return next;
    });
  }

  const aromaticHops = Object.entries(hopProfiles)
    .filter(([, hop]) => hop.type !== "bitter")
    .map(([id, hop]) => ({ value: id, label: hop.label }));
  const bitterHops = Object.entries(hopProfiles)
    .filter(([, hop]) => hop.type !== "aromatic")
    .map(([id, hop]) => ({ value: id, label: hop.label }));

  return (
    <div className="beer-simulator-grid">
      <section className="panel beer-panel beer-panel--input">
        <div className="panel-heading">
          <p className="panel-kicker">{t("Brassage")}</p>
          <h2>{t("Ingrédients et brassage")}</h2>

        </div>

        <button className="clear-form" type="button" onClick={() => setState(createInitialBeerState())}>{t("Réinitialiser")}</button>
        <div className="beer-section-grid">
          <div className="beer-subpanel">
            <h3>{t("Répartition des malts")}</h3>
            <p className="malt-help">{t("Sélectionnez un malt pour le doser. Les proportions s’ajustent pour conserver un total de 100 %.")}</p>
            <div className="beer-malts-grid">
              {Object.values(maltCategories).map((category) => (
                <MaltControl
                  key={category.id}
                  category={category}
                  min={category.id === "base" ? minimumBase(state.malts) : category.min}
                  selected={state.malts[category.id]}
                  onOptionChange={(value) => updateMalt(category.id, { option: value })}
                  onPercentChange={(value) => updateMalt(category.id, { percent: value })}
                />
              ))}
            </div>
          </div>

          <div className="beer-subpanel">
            <h3>{t("Houblons et additions")}</h3>
            <label className="field">
              <span>{t("Houblons amerisants")}</span>
              <ToggleChipGroup items={bitterHops} selected={state.bitterHops} onToggle={(value) => toggleFromList("bitterHops", value, 3)} />
            </label>
            <label className="field">
              <span>{t("Houblons aromatiques")}</span>
              <ToggleChipGroup items={aromaticHops} selected={state.aromaHops} onToggle={(value) => toggleFromList("aromaHops", value, 3)} />
            </label>
            <label className="field">
              <span>{t("Ajouts")}</span>
              <ToggleChipGroup
                items={Object.entries(beerOptions.additions).map(([id, option]) => ({ value: id, label: option.label }))}
                selected={state.additions}
                onToggle={(value) => toggleFromList("additions", value, 4)}
              />
            </label>
          </div>

          <div className="beer-subpanel">
            <h3>{t("Brassage et fermentation")}</h3>
            <div className="field-grid">
              <label className="field">
                <span>{t("Fermentation")}</span>
                <CustomSelect
                  value={state.fermentation}
                  onChange={updateFermentation}
                  options={Object.entries(beerOptions.fermentations).map(([id, option]) => ({ value: id, label: option.label }))}
                />
              </label>
              <label className="field">
                <span>{t("Levure")}</span>
                <CustomSelect
                  value={state.yeast}
                  onChange={updateYeast}
                  options={Object.entries(beerOptions.yeasts).map(([id, option]) => ({ value: id, label: option.label }))}
                />
              </label>
              <label className="field">
                <span>{t("Empatage")}</span>
                <CustomSelect
                  value={state.mashTemp}
                  onChange={(value) => setState((current) => ({ ...current, mashTemp: value }))}
                  options={Object.entries(beerOptions.mashTemps).map(([id, option]) => ({ value: id, label: option.label }))}
                />
              </label>
              <label className="field">
                <span>{t("Ebullition")}</span>
                <CustomSelect
                  value={state.boilDuration}
                  onChange={(value) => setState((current) => ({ ...current, boilDuration: value }))}
                  options={Object.entries(beerOptions.boilDurations).map(([id, option]) => ({ value: id, label: option.label }))}
                />
              </label>
              <label className="field">
                <span>{t("Temperature fermentation")}</span>
                <CustomSelect
                  value={state.fermentationTemp}
                  onChange={(value) => setState((current) => ({ ...current, fermentationTemp: value }))}
                  options={Object.entries(beerOptions.fermentationTemps).map(([id, option]) => ({ value: id, label: option.label }))}
                />
              </label>
              <label className="field">
                <span>{t("Duree fermentation")}</span>
                <CustomSelect
                  value={state.fermentationDuration}
                  onChange={(value) => setState((current) => ({ ...current, fermentationDuration: value }))}
                  options={Object.entries(beerOptions.fermentationDurations).map(([id, option]) => ({ value: id, label: option.label }))}
                />
              </label>
              <label className="field">
                <span>{t("Garde")}</span>
                <CustomSelect
                  value={state.conditioning}
                  onChange={(value) => setState((current) => ({ ...current, conditioning: value }))}
                  options={Object.entries(conditioningOptions).map(([id, option]) => ({ value: id, label: option.label }))}
                />
              </label>
              <label className="field">
                <span>{t("Carbonatation")}</span>
                <CustomSelect
                  value={state.carbonation}
                  onChange={(value) => setState((current) => ({ ...current, carbonation: value }))}
                  options={Object.entries(beerOptions.carbonation).map(([id, option]) => ({ value: id, label: option.label }))}
                />
              </label>
            </div>
          </div>
        </div>
      </section>

      <section className="panel beer-panel beer-panel--result">
        <div className="panel-heading">
          <p className="panel-kicker">{t("Résultat")}</p>
          <h2>{t(result.isValid ? result.style : "Recette invalide")}</h2>
          <p role="status">{t(result.isValid ? result.type : result.error)}</p>
        </div>

        {result.isValid ? (
          <div className="beer-result-grid brew-output">
            <div className="result-card beer-result-card">
              <dl className="metric-list"><div><dt>{t("Arôme dominant")}</dt><dd>{t(result.dominantAroma)}</dd></div><div><dt>{t("Couleur")}</dt><dd className="shade"><i style={{ backgroundColor:result.ebcColor }} />{t(result.ebcLabel)} · {Math.round(result.ebc)} {t("EBC")}</dd></div></dl>
            </div>

            <div className="result-card beer-result-card">
              <Gauge
                label={t("Alcool")}
                value={result.abv.toFixed(1)}
                suffix="% vol"
                percent={result.alcoholGauge.percent}
                toneClass="metric-gauge-fill--alcohol"
                helper={result.alcoholGauge.label}
              />
              <Gauge
                label={t("IBU")}
                value={Math.round(result.ibu)}
                suffix=""
                percent={result.bitternessGauge.percent}
                toneClass="metric-gauge-fill--ibu"
                helper={result.bitternessGauge.label}
              />
              </div>

            <div className="result-card beer-result-card">
              <RadarChart title={t("Carte sensorielle")} items={result.radar} accentClass="radar-card--beer" fill={false} />
            </div>

            <div className="result-card beer-result-card profile-card">
              <h3>{t("Profil aromatique")}</h3>
              <div className="profile-pill-grid">
                {result.aromas.map((aroma) => (
                  <span className="profile-pill" key={aroma}>{t(aroma)}</span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="result-card beer-result-card">
            <button className="under" onClick={() => setState(createInitialBeerState())}>{t("Revenir à la recette initiale")}</button>
          </div>
        )}
      </section>
    </div>
  );
}
