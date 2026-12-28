import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { loadSillage } from "../../admin/sillage";
import { fetchAdminRecord } from "../../admin/adminCloudStorage";
import { useAuth } from "../../auth/AuthContext";
import { Icon, Symbols } from "../grappe/Artwork";
import { ChartNoAxesCombined, House, Columns3, Boxes, Wallet, LogOut, ArrowUpRight } from "lucide-react";
import Switches from "../grappe/Switches";
import { usePreferences } from "../grappe/Preferences";
import "../../styles/workshop.css";
import "../../styles/team-tools.css";
import "../../styles/team-density.css";

const sections = [
  ["/equipe", "Vue d’ensemble", House, "Suivi"],
  ["/equipe/assets", "Assets", Boxes],
  ["/equipe/budget", "Budget", Wallet],
  ["/equipe/audience", "Audience", ChartNoAxesCombined, "Visites"],
  ["/equipe/kanban", "Kanban", Columns3]
];

function Workspace() {
  const { t, lang } = usePreferences();
  const { pathname, search, state } = useLocation();
  const views = useRef(new Map());
  const [sillage, setSillage] = useState(undefined);
  useEffect(() => {
    let active = true;
    loadSillage(fetchAdminRecord).then(url => {
      if (active) setSillage(url);
    });
    return () => { active = false; };
  }, []);
  const external = t("Ouvrir Sillage dans un nouvel onglet");
  const exitLabel = t("Déconnexion");
  // Keep the last list in each tool while the workspace is mounted. Never reopen an editor from the menu.
  useLayoutEffect(() => {
    const params = new URLSearchParams(search);
    params.delete("item");
    views.current.set(pathname, { search: params.toString(), state });
  }, [pathname, search, state]);
  const { signOut } = useAuth();
  useLayoutEffect(() => {
    document.title = t(sections.find(([to]) => to === pathname)?.[1] || "Équipe") + " | Cobalith Studio";
  }, [pathname, lang]);
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return <div className="volume" lang={lang}>
    <Symbols />
    <header className="workbar">
      <Link to="/" className="studio-mark" aria-label={t("Cobalith Studio, accueil")}><Icon name="cristal" />Cobalith Studio</Link>
      <nav aria-label={t("Outils du studio")}>
        {sections.map(([to, label, Glyph, short]) => {
          const outside = sillage && label === "Kanban";
          const content = <>
            <Glyph className="tool-icon" aria-hidden="true" />
            <span className="full-label">{t(label)}</span>
            <span className="short-label">{t(short || label)}</span>
            {outside && <ArrowUpRight aria-hidden="true" className="external-mark" />}
          </>;
          if (outside) return <a key={to} href={sillage} target="_blank" rel="noopener noreferrer"
            title={external} aria-label={t(label) + " · " + external}>{content}</a>;
          if (label === "Kanban" && sillage === undefined) return <a key={to} aria-busy="true" aria-disabled="true">{content}</a>;
          const last = views.current.get(to);
          return <NavLink key={to} to={{pathname:to, search:to===pathname ? search : last?.search}}
            state={to===pathname ? state : last?.state} end onClick={event => {
              if (to===pathname && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
                event.preventDefault();
                window.scrollTo({top:0, behavior:"instant"});
              }
            }}>{content}</NavLink>;
        })}
      </nav>
      <div className="team-prefs"><Switches /></div>
      <button className="leave-office" onClick={signOut} aria-label={exitLabel} title={exitLabel}>
        <LogOut aria-hidden="true" /><span>{exitLabel}</span>
      </button>
    </header>
    <Outlet context={{sillage}} />
  </div>;
}

export default function TeamLayout() {
  return <Workspace />;
}
