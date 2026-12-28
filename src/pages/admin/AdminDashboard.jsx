import { usePreferences } from "../../components/grappe/Preferences";
import { Choice } from "../../components/ui/CustomSelect";
import { Link, useOutletContext } from "react-router-dom";
import { PHASE_OPTIONS, STATUS_CONFIG } from "../../admin/adminConfig";
import { useStoredAdminPreferences, useStoredAssets, useStoredBudgetEntries } from "../../admin/useStoredAdminData";
import { useAudience } from "../../analytics/useAudience";
import { normalizeEntry } from "./Budget";
import { Icon } from "../../components/grappe/Artwork";


function Week({ days }) {
  const { t, lang } = usePreferences();
  const peak = Math.max(1, ...days.map(day => day.views));
  const date = new Intl.DateTimeFormat(lang, { weekday:"short", day:"numeric" });
  const series = days.map(day => date.format(day.date) + " · " + day.views.toLocaleString(lang));
  return <span className="week-views" role="img" aria-label={t("Pages vues") + " · " + series.join(", ")}>
    {days.map((day,index) => <span key={index} title={series[index]}>
      <i style={{height:day.views/peak*100+"%"}} />
    </span>)}
  </span>;
}

export default function AdminDashboard() {
  const { sillage } = useOutletContext();
  const { t, lang, quantity, formatCurrency } = usePreferences();
  const amount = entries => formatCurrency(entries.reduce((sum, item) => sum + Number(item.amount || 0), 0));
  const [assets, , sync] = useStoredAssets();
  const [settings, saveSettings, prefs] = useStoredAdminPreferences();
  const [entries, , budget] = useStoredBudgetEntries();
  const audience = useAudience(7);
  const phase = PHASE_OPTIONS.find(p => p.value === settings.targetPhase) || PHASE_OPTIONS[0];
  const selection = assets.filter(item => item.milestone === phase.value);
  const count = status => selection.filter(item => item.status === status).length;
  const expenses = entries.map(normalizeEntry).filter(row => row.type === "expense" && row.status !== "cancelled");
  const pending = expenses.filter(row => row.status === "planned");
  const noInvoice = expenses.filter(row => !row.invoice_path);
  const missing = selection.filter(item => item.status === "missing");
  const progress = selection.length ? Math.round(count("done") * 100 / selection.length) : 0;
  const inventory = "/equipe/assets?phase=" + phase.value;
  return <main className="work-page overview">
    <div className="work-title">
      <h1>{t("Suivi de production")}</h1>
      <label>{t("Jalon")}
        <Choice value={phase.value} disabled={prefs.status !== "synced"}
          onChange={event => saveSettings({ ...settings, targetPhase: event.target.value })}>
          {PHASE_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </Choice>
      </label>
    </div>
    {prefs.status === "error" && <p role="alert">{t(prefs.label)}</p>}
    <div className="overview-grid">
      <section>
        <h2>{t("Production des assets")}</h2>
        {sync.status === "synced" ? <>
          <div className="completion">
            <strong>{count("done")} / {selection.length}</strong><span>{t("assets terminés")}</span>
            <span>{selection.length ? progress + " %" : "—"}</span>
          </div>
          <div className="completion-bar" aria-hidden="true">
            {Object.keys(STATUS_CONFIG).map(status =>
              <i key={status} className={status} style={{width: 100 * count(status) / (selection.length || 1) + "%"}} />)}
          </div>
          <div className="status-list">
            {Object.entries(STATUS_CONFIG).map(([id, status]) =>
              <Link key={id} to={inventory + "&status=" + id}>
                <i className={id} />{t(status.label)}<strong>{count(id)}</strong><Icon name="go" />
              </Link>)}
          </div>
          {missing.length > 0 && <div className="to-find"><h3>{t("À trouver")}</h3>
            <div className="missing-links">
              {missing.slice(0, 5).map(asset =>
                <Link key={asset.id} to={inventory + "&status=missing&item=" + encodeURIComponent(asset.id)}>
                  {asset.name_fr || asset.name_en}<Icon name="go" />
                </Link>)}
              {missing.length > 5 && <Link to={inventory + "&status=missing"}>+{missing.length - 5}</Link>}
            </div>
          </div>}
        </> : <p role="status">{t(sync.label)}</p>}
        <Link className="action" to={inventory}>{t("Voir les assets du jalon")} <Icon name="go"/></Link>
      </section>
      <div>
        <section>
          <h2>{t("Budget du projet")}</h2>
          {budget.status === "synced" ? <div className="status-list">
            <Link to="/equipe/budget?filter=due"><span>{t("À payer")}<small>{pending.length} {quantity("entry",pending.length)}</small></span><strong>{amount(pending)}</strong><Icon name="go" /></Link>
            <Link to="/equipe/budget?filter=invoice"><span>{t("Dépenses sans facture")}<small>{noInvoice.length} {quantity("entry", noInvoice.length)}</small></span><strong>{amount(noInvoice)}</strong><Icon name="go" /></Link>
          </div> : <p role="status">{t(budget.label)}</p>}
        </section>
        <section>
          <h2>{t("Audience sur sept jours")}</h2>
          {audience.loading ? <p role="status">{t("Chargement…")}</p> : audience.error || audience.unavailable ? <p role="alert">{t("Audience indisponible")} · <Link className="clean" to="/equipe/audience?days=7">{t("Réessayer")}</Link></p> :
          <Link className="aud-summary" to="/equipe/audience?days=7">
            <span><strong>{audience.stats.totals.visitors.toLocaleString(lang)}</strong> {quantity("visitor", audience.stats.totals.visitors)}</span>
            <span><strong>{audience.stats.totals.views.toLocaleString(lang)}</strong> {quantity("view", audience.stats.totals.views)}</span>
            {audience.stats.totals.views>0 && <Week days={audience.stats.daily}/>}<Icon name="go"/>
          </Link>}
          {audience.truncated && <p>{t("Résultats partiels")}</p>}
        </section>
        <section>
          <h2>{t("Kanban")}</h2>
          <div className="board-links">
            {sillage === undefined && <span role="status">{t("Chargement…")}</span>}
            {sillage && <a className="action" href={sillage} target="_blank" rel="noopener noreferrer"
              title={t("Ouvrir Sillage dans un nouvel onglet")}>{t("Ouvrir Sillage")} <span aria-hidden="true">↗</span></a>}
            {sillage !== undefined && <Link className={sillage ? "legacy-board" : "action"} to="/equipe/kanban">
              {t(sillage ? "Tableau d’origine · Supabase" : "Tableau du studio")} <Icon name="go"/>
            </Link>}
          </div>
        </section>
      </div>
    </div>
  </main>;
}
