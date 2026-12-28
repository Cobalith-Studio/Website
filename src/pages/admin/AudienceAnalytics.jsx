import { useToolView } from "../../components/layout/useToolView";
import { usePreferences } from "../../components/grappe/Preferences";
import { Choice } from "../../components/ui/CustomSelect";
import { useAudience } from "../../analytics/useAudience";
import { Connections, Screens, Systems, Activity, Devices, Distribution, Histogram, Trend } from "./AudienceCharts";
import "../../styles/audience.css";

const groups = {path:"Parcours", sources:"Provenance", devices:"Appareils"};
const periods = [7, 30, 90];

function Figures({ stats, previous }) {
  const { t, lang } = usePreferences();
  const fmt = value => value.toLocaleString(lang, { maximumFractionDigits: 1 });
  const duration = value => {
    const s = Math.round(value);
    return (s >= 60 ? Math.floor(s / 60) + " " + t("min") + " " : "") + s % 60 + " " + t("s");
  };
  const figures = [
    ["Pages vues", "views"], ["Visiteurs", "visitors"], ["Sessions", "sessions"],
    ["Pages / session", "pagesPerSession"], ["Temps moyen par page", "avgDuration", "duration"],
    ["Pages avec engagement", "engagement", "engagement"]
  ];
  const date = value => new Date(value).toLocaleDateString(lang,{day:"numeric",month:"short"});
  const range = item => date(item.daily[0].date) + " – " + date(item.daily.at(-1).date);
  return <>
    <dl className="figures">{figures.map(([label, key, sample]) => {
      const current = stats.totals[key];
      const prior = previous?.totals[key];
      const available = !sample || !!stats.counts[sample];
      const delta = available && prior && (!sample || previous.counts[sample]) ? Math.round((current/prior - 1)*1000)/10 : null;
      const value = sample === "duration" ? duration(current) : fmt(current) + (sample === "engagement" ? " %" : "");
      return <div key={key}>
        <dt>{t(label)}</dt><dd>{available ? value : "—"}
          {delta != null && <small className={delta > 0 ? "up" : delta < 0 ? "down" : ""}>
            {delta > 0 ? "+" : ""}{fmt(delta)} %
          </small>}
        </dd>
      </div>;
    })}</dl>
    <div className="period-info" aria-live="polite">
      <span>{range(stats)}{previous && <span className="range-delta"> {t("Comparaison à heure égale")} <span>{range(previous)}</span></span>}</span>
      <span className="recent"><i/>{t("Sessions sur 30 min")} <b>{stats.live}</b></span>
    </div>
  </>;
}

function Details({ group, stats }) {
  if (group === "Parcours") return <div className="reports">
    <Distribution title="Pages consultées" rows={stats.pages} entries={stats.entries} type="bars" />
    <Activity matrix={stats.activity} />
    <Histogram rows={stats.hours} hourly />
    <Histogram rows={stats.scroll}/>
  </div>;
  if (group === "Provenance") return <div className="reports">
    <Distribution title="Sources d’arrivée" rows={stats.sources} type="bars"/>
    <Distribution title="Campagnes" rows={stats.campaigns} />
    <Distribution title="Langues" rows={stats.languages} type="stack"/>
    <Distribution title="Fuseaux horaires" rows={stats.timezones}/>
    <Distribution title="Sources de toutes les vues" rows={stats.referrers}/>
  </div>;
  return <div className="reports">
    <Distribution title="Navigateurs" rows={stats.browsers} type="stack"/>
    <Systems rows={stats.systems}/>
    <Screens rows={stats.viewports}/>
    <Connections rows={stats.connections}/>
  </div>;
}

export default function AudienceAnalytics() {
  const { t, lang } = usePreferences();
  const {params, option, update} = useToolView();
  const selected = Number(params.get("days"));
  const days = periods.includes(selected) ? selected : 30;
  const group = groups[option("report", Object.keys(groups))];
  const { stats, previous, loading, error, unavailable, truncated, refresh } = useAudience(days, true);
  const { totals, vitals, counts } = stats;
  return <main className="work-page audience">
    <div className="work-title">
      <div><h1>{t("Audience du site")}</h1><p>{t("Visites avec consentement · Équipe exclue des nouvelles mesures")}</p></div>
      <div className="work-actions">
        <Choice aria-label={t("Période")} value={days} onChange={event => update({days:event.target.value})}>
          {periods.map(n => <option key={n} value={n}>{n} derniers jours</option>)}
        </Choice>
        <button className="clean" onClick={refresh}>{t("Actualiser")}</button>
      </div>
    </div>
    {loading ? <p role="status">{t("Lecture des visites…")}</p> : error || unavailable ? <p role="alert">{t("Les données sont indisponibles. Vérifiez la connexion et les droits du compte.")}</p> : <>
      {truncated && <p role="status">{t("Limite de 10 000 événements atteinte. Comparaison désactivée. Réduisez la période.")}</p>}
      <Figures stats={stats} previous={previous} />
      {totals.views ? <>
        <div className="chart-pair">
          <Trend key={days} rows={stats.daily} previous={previous?.daily} compare={params.get("compare")==="1"}
            setCompare={enabled => update({compare:enabled ? "1" : null})} />
          <Devices rows={stats.devices}/>
        </div>
        <div className="work-actions report-tabs">
          {Object.entries(groups).map(([key,name]) => <button key={key} onClick={() => update({report:key==="path" ? null : key})} aria-pressed={group===name}>{t(name)}</button>)}
        </div>
        <Details key={group} group={group} stats={stats}/>
      </> : <p>{t("Aucune visite enregistrée sur cette période.")}</p>}
      <details className="technical"><summary>{t("Sessions et performances")}</summary>
        <p>{t("À la sortie de la page, une visite compte comme engagée dès 10 secondes d’activité ou 50 % de défilement.")}</p>
        <p>{stats.live} {t("sessions actives sur 30 minutes ·")} {totals.sessions ? totals.bounce.toLocaleString(lang,{maximumFractionDigits:1}) : "—"} {t("% de sessions avec une seule page.")}</p>
        <p>{t("75ᵉ percentile · Affichage du contenu principal (LCP)")} {counts.lcp ? vitals.lcp.toLocaleString(lang) + " ms" : "—"} {t("· Décalages visuels (CLS)")} {counts.cls ? vitals.cls.toLocaleString(lang,{minimumFractionDigits:3}) : "—"}</p>
      </details>
    </>}
  </main>;
}
