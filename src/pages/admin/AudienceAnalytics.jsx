import { usePreferences } from "../../components/grappe/Preferences";
import { Choice } from "../../components/ui/CustomSelect";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAudience } from "../../analytics/useAudience";
import { pages } from "../../data/book";

const fmt = value => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(value);
const duration = value => Math.floor(Math.round(value) / 60) + " min " + (Math.round(value) % 60) + " s";

function Ranking({ title, rows }) {
  const { t } = usePreferences();
  const max = Math.max(1, ...rows.map(row => row.value));
  return <section className="ranking"><h3>{t(title)}</h3>
    {!rows.some(row => row.value) ? <p>{t("Aucune donnée sur la période.")}</p> :
      rows.map(row => <div key={row.label} className="rank-row">
        <span title={row.label}>{t(pages[row.label]?.title || row.label)}</span>
        <span aria-hidden="true"><i style={{width: row.value * 100 / max + "%"}} /></span>
        <strong>{fmt(row.value)}</strong>
      </div>)}
  </section>;
}

function Trend({ rows }) {
  const { t, quantity } = usePreferences();
  const [index, setIndex] = useState(null);
  const day = rows[index] ?? rows.at(-1);
  const max = Math.max(1, ...rows.map(item => item.views));
  return <section className="trend">
    <div className="trend-head"><h2>{t("Fréquentation")}</h2>
      <p aria-live="polite">{t(day.label)} · {day.views} {quantity("view", day.views)} · {day.visitors} {quantity("visitor", day.visitors)}</p>
    </div>
    <div className="bars">
      {rows.map((row,i) => <button key={i} onMouseEnter={() => setIndex(i)} onClick={() => setIndex(i)}
        onFocus={() => setIndex(i)} aria-pressed={day === row}
        aria-label={row.label + ", " + row.views + " " + quantity("view", row.views) + ", " + row.visitors + " " + quantity("visitor", row.visitors)}>
        <span style={{height: row.views * 100 / max + "%"}} />
        <i style={{height: row.visitors * 100 / max + "%"}} />
      </button>)}
    </div>
    <div className="axis"><span>{rows[0].label}</span><span className="series">{t("Pages vues")}</span>
      <span className="series visitors">{t("Visiteurs")}</span><span>{rows.at(-1).label}</span></div>
  </section>;
}

const groups = {
  Parcours: [["Pages vues","pages"], ["Pages d’entrée","entries"], ["Profondeur de lecture","scroll"], ["Consultations par heure","hours"]],
  Provenance: [["Sources","sources"], ["Campagnes","campaigns"], ["Langues","languages"], ["Fuseaux horaires","timezones"]],
  Appareils: [["Appareils","devices"], ["Navigateurs","browsers"], ["Systèmes","systems"], ["Largeurs d’écran","viewports"], ["Connexions","connections"]]
};

export default function AudienceAnalytics() {
  const { t } = usePreferences();
  const [params] = useSearchParams();
  const [days, setDays] = useState(params.get("days") === "7" ? 7 : 30);
  const [group, setGroup] = useState("Parcours");
  const { stats, events, loading, error, unavailable, truncated, refresh } = useAudience(days);
  const { totals, vitals } = stats;
  const hasEnds = events.some(event => event.event_type === "page_end");
  const figures = [
    ["Pages vues", fmt(totals.views)], ["Visiteurs", fmt(totals.visitors)], ["Sessions", fmt(totals.sessions)],
    ["Pages / session", fmt(totals.pagesPerSession)], ["Temps moyen par page", hasEnds ? duration(totals.avgDuration) : "—"],
    ["Pages avec engagement", hasEnds ? fmt(totals.engagement) + " %" : "—"]
  ];
  return <main className="work-page audience">
    <div className="work-title">
      <div><h1>{t("Audience du site")}</h1><p>{t("Visites avec consentement · Équipe exclue des nouvelles mesures")}</p></div>
      <div className="work-actions">
        <Choice aria-label={t("Période")} value={days} onChange={e => setDays(Number(e.target.value))}>
          {[7,30,90].map(n => <option key={n} value={n}>{n} derniers jours</option>)}
        </Choice>
        <button className="clean" onClick={refresh}>{t("Actualiser")}</button>
      </div>
    </div>
    {loading ? <p role="status">{t("Lecture des visites…")}</p> : error || unavailable ? <p role="alert">{t("Les données sont indisponibles. Vérifiez la connexion et les droits du compte.")}</p> : <>
      {truncated && <p role="status">{t("Vue partielle limitée aux 10 000 premiers événements. Réduisez la période.")}</p>}
      <dl className="figures">{figures.map(([label,value]) => <div key={label}><dt>{t(label)}</dt><dd>{value}</dd></div>)}</dl>
      {totals.views ? <Trend key={days} rows={stats.daily} /> : <p>{t("Aucune visite enregistrée sur cette période.")}</p>}
      <div className="work-actions">
        {Object.keys(groups).map(name => <button key={name} onClick={() => setGroup(name)} aria-pressed={group===name}>{t(name)}</button>)}
      </div>
      <div className="rankings">
        {groups[group].map(([title,key]) => <Ranking key={key} title={title} rows={stats[key]} />)}
      </div>
      <details className="technical"><summary>{t("Sessions et performances")}</summary>
        <p>{stats.live} {t("sessions actives sur 30 minutes ·")} {fmt(totals.bounce)} {t("% de sessions avec une seule page.")}</p>
        <p>{t("75ᵉ percentile · Affichage du contenu principal (LCP)")} {vitals.lcp ? fmt(vitals.lcp) + " ms" : "—"} {t("· Décalages visuels (CLS)")} {t(!events.some(event => event.metric_name === "CLS") ? "—" : vitals.cls.toFixed(3))}</p>
      </details>
    </>}
  </main>;
}
