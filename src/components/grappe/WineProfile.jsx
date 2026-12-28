import { useMemo } from "react";
import { useReducedMotion } from "framer-motion";
import RadarChart from "../ui/RadarChart";
import { usePreferences } from "./Preferences";
import { WineGlass } from "./WineGlass";

const measurements = [
  ["alcohol", "Alcool", " % vol"],
  ["sugar", "Sucre", " g/L"],
  ["tannins", "Tanins", ""],
  ["acidity", "Acidité", ""]
];
const aromas = [
  ["primary", "Arômes primaires", "Aucun marqueur dominant"],
  ["secondary", "Arômes secondaires", "Discrets"],
  ["tertiary", "Arômes tertiaires", "Absents"]
];

function ProfileDetails({ result }) {
  const { t, lang } = usePreferences();
  const reduce = useReducedMotion();
  const items = useMemo(() => result.radar.map(item => ({
    ...item, label: t(item.label)
  })), [result, lang]);
  const list = values => values.map(t).join(lang === "zh" ? "、" : ", ");
  return (
    <div className="tasting fold">
      <div className="bouquet">
        <h3>{t("Équilibre aromatique")}</h3>
        <div className="ratios" aria-hidden="true">
          {aromas.map(([key]) => <i key={key} style={{ width: result.aromaRatios[key] * 100 + "%" }} />)}
        </div>
        <dl className="notes aromas">
          {aromas.map(([key, label, empty]) => (
            <div key={key}>
              <dt>{t(label)} <strong>{Math.round(result.aromaRatios[key] * 100)} %</strong></dt>
              <dd>{list(result.aromaProfile[key]) || t(empty)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <RadarChart title={t("Profil sensoriel")} items={items} percentages instant={reduce} />
      <p className="sr-only">{items.map(item => item.label + " " + Math.round(item.value) + " %").join(", ")}</p>
    </div>
  );
}

export default function WineProfile({ result }) {
  const { t, lang } = usePreferences();
  const number = new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <section className="result" aria-label={t("Résultat de la simulation")} data-wine={result.type}>
      <div className="variety">
        <div id="stemware" aria-hidden="true"><WineGlass type={result.type} /></div>
        <div aria-live="polite" aria-atomic="true">
          <span id="type">{t(result.type === "Rose" ? "Rosé" : result.type)}</span>
          <h2 id="varietal">{result.cepage.name}</h2>
          {result.distinctiveStyles.length > 0 && <p className="character" aria-label={t("Styles distinctifs")}>
            {result.distinctiveStyles.map(t).join(" · ")}
          </p>}
        </div>
      </div>
      <dl className="stats">
        {measurements.map(([key, label, suffix]) => (
          <div key={key}>
            <dt>{t(label)}</dt>
            <dd id={key === "alcohol" ? "strength" : key}>{number.format(result[key])}{suffix}</dd>
            <dd className="rule" aria-hidden="true"><i style={{ width: result.gauges[key].percent + "%" }} /></dd>
            <dd className="reading">{t(result.gauges[key].label)}</dd>
          </div>
        ))}
      </dl>
      <ProfileDetails result={result} />
    </section>
  );
}
