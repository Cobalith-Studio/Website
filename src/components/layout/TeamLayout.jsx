import { useLayoutEffect } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { sillage } from "../../admin/sillage";
import { useAuth } from "../../auth/AuthContext";
import { Icon, Symbols } from "../grappe/Artwork";
import { Choice } from "../ui/CustomSelect";
import Switches from "../grappe/Switches";
import { usePreferences } from "../grappe/Preferences";
import "../../styles/workshop.css";

const sections = [
  ["/equipe", "Vue d’ensemble"],
  ["/equipe/assets", "Assets"],
  ["/equipe/budget", "Budget"],
  ["/equipe/audience", "Audience"],
  ["/equipe/kanban", "Kanban"]
];

function Workspace() {
  const { t, lang } = usePreferences();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const external = t("Ouvrir Sillage dans un nouvel onglet");
  function chooseTool(event) {
    const path = event.target.value;
    if (sillage && path === "/equipe/kanban") {
      window.open(sillage, "_blank", "noopener,noreferrer");
      return;
    }
    navigate(path);
  }
  const { signOut } = useAuth();
  useLayoutEffect(() => {
    document.title = t(sections.find(([to]) => to === pathname)?.[1] || "Équipe") + " | Cobalith Studio";
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, lang]);
  return <div className="volume" lang={lang}>
    <Symbols />
    <header className="workbar">
      <Link to="/" className="studio-mark" aria-label={t("Cobalith Studio, accueil")}><Icon name="cristal" />Cobalith Studio</Link>
      <nav aria-label={t("Outils du studio")}>
        {sections.map(([to, label]) => sillage && label === "Kanban" ?
          <a key={to} href={sillage} target="_blank" rel="noopener noreferrer" title={external}
            aria-label={t(label) + " · " + external}>{t(label)} <span aria-hidden="true">↗</span></a> :
          <NavLink key={to} to={to} end>{t(label)}</NavLink>)}
      </nav>
      <div className="team-prefs"><Switches /></div>
      <button onClick={signOut}>{t("Déconnexion")}</button>
      <Choice className="work-switch" value={pathname.replace(/\/+$/, "")} aria-label={t("Outil du studio")} onChange={chooseTool}>
        {sections.map(([to, label]) => <option key={to} value={to}>{sillage && label === "Kanban" ? "Kanban · Sillage ↗" : t(label)}</option>)}
      </Choice>
    </header>
    <Outlet />
  </div>;
}

export default function TeamLayout() {
  return <Workspace />;
}
