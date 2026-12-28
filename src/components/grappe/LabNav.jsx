import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { usePreferences } from "./Preferences";
import { labs } from "../../data/book";
import CustomSelect from "../ui/CustomSelect";
import CopyAction from "./CopyAction";

const origins = {
  home: ["/", "Accueil"],
  game: ["/le-jeu", "Le jeu"],
  tree: [labs[2].path, "Graphe du vin"],
  finder: [labs[1].path, "Résultats"]
};

export function LabNav({ recipeUrl }) {
  const { t } = usePreferences();
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const origin = recipeUrl && Object.hasOwn(origins, state?.source) && origins[state.source];
  const path = pathname.toLowerCase().replace(/\/+$/, "");
  const wine = path.startsWith("/simulateur/vin");
  const groups = [{value:labs[0].path,label:"Vin"},...labs.slice(3).map(l => ({value:l.path,label:l.short}))];
  const group = wine ? groups[0] : groups.find(item=>item.value===path);
  function back(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(-1);
  }
  return <nav aria-label={t("Simulateurs")} className="lab-nav">
    {origin && (state.source === "game" || state.source === "home") ? <Link className="all-labs return-link" to={origin[0]} onClick={back}>
      <span aria-hidden="true">←</span> {t(origin[1])}
    </Link> : <Link className="all-labs" to="/simulateur">{t("Simulateurs")}</Link>}
    <CustomSelect className="family-choice" value={group.value} label="Famille" options={groups} onChange={navigate}/>
    {wine && <div className="wine-tools">
      {labs.slice(0,3).map(({ path, short }) =>
        origin && origin[0] === path
          ? <Link className="return-link" key={path} to={path} onClick={back}>
              <span aria-hidden="true">←</span> {t(origin[1])}
            </Link>
          : <NavLink key={path} to={path} end>{t(short)}</NavLink>)}
    </div>}
    {recipeUrl && <CopyAction key={recipeUrl} label="Copier le lien" confirmation="Lien copié"
      value={(location.protocol === "file:" ? "" : location.origin + location.pathname) + "#" + recipeUrl} />}
  </nav>;
}
