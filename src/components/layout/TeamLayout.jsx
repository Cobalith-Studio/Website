import { useLayoutEffect } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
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
  const { signOut } = useAuth();
  useLayoutEffect(() => {
    document.title = t(sections.find(([to]) => to === pathname)?.[1] || "Équipe") + " | Cobalith Studio";
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, lang]);
  return <div lang={lang}>
    <Symbols />
    <header className="workbar">
      <Link to="/" className="studio-mark"><Icon name="cristal" />Cobalith Studio</Link>
      <nav aria-label={t("Outils du studio")}>
        {sections.map(([to, label]) => <NavLink key={to} to={to} end>{t(label)}</NavLink>)}
      </nav>
      <div className="team-prefs"><Switches /></div>
      <button onClick={signOut}>{t("Déconnexion")}</button>
      <Choice className="work-switch" value={pathname.replace(/\/+$/, "")} aria-label={t("Outil du studio")} onChange={event => navigate(event.target.value)}>
        {sections.map(([to, label]) => <option key={to} value={to}>{t(label)}</option>)}
      </Choice>
    </header>
    <Outlet />
  </div>;
}

export default function TeamLayout() {
  return <Workspace />;
}
