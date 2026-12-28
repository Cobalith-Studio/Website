import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { families } from "../../data/book";
import { Icon } from "./Artwork";
import { Drawing } from "./Drawings";
import { usePreferences } from "./Preferences";
import Switches from "./Switches";

function Directory() {
  const { t } = usePreferences();
  return <div id="lab-directory">
    {families.map(([label, index, tools]) => {
      const title = <><Drawing index={index} />{t(label)}</>;
      return tools.length === 1
        ? <NavLink key={label} className="family-name" to={tools[0].path} end>
            {title}<Icon name="go" />
          </NavLink>
        : <div key={label} className="wine-index">
            <div className="family-name">{title}</div>
            {tools.map(tool => <NavLink key={tool.path} to={tool.path} end>
              {t(tool.short)}<Icon name="go" />
            </NavLink>)}
          </div>;
    })}
  </div>;
}

export default function Header() {
  const { t } = usePreferences();
  const { isTeamMember } = useAuth();
  const { key, pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [labs, setLabs] = useState(false);
  const button = useRef(null);
  const nav = useRef(null);
  const directory = useRef(null);
  const toggle = useRef(null);

  function close() {
    setOpen(false);
    setLabs(false);
  }
  useEffect(close, [key]);
  useEffect(() => {
    if (!open && !labs) return;
    const breakpoint = matchMedia("(max-width: 960px)");
    function outside(event) {
      if (!directory.current?.contains(event.target)) setLabs(false);
      if (!nav.current?.contains(event.target) && !button.current?.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key !== "Escape") return;
      if (labs) {
        setLabs(false);
        toggle.current?.focus();
      } else {
        setOpen(false);
        button.current?.focus();
      }
    }
    breakpoint.addEventListener("change", close);
    document.addEventListener("keydown", escape);
    document.addEventListener("focusin", outside);
    // Keep the shade until click. Removing it on touch start can activate the link beneath it.
    document.addEventListener("click", outside, true);
    return () => {
      breakpoint.removeEventListener("change", close);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("click", outside, true);
    };
  }, [open, labs]);

  const team = <NavLink to={isTeamMember ? "/equipe" : "/connexion"} className="access">
    <Icon name="cle" /> {t("Espace équipe")}
  </NavLink>;
  return <header className="book-header">
    <Link to="/" className="brand" aria-label={t("Cobalith Studio, accueil")}>
      <Icon name="cristal" /> Cobalith Studio
    </Link>
    <button ref={button} id="menubtn" aria-expanded={open} aria-controls="links"
      aria-label={t(open ? "Fermer le menu" : "Menu")}
      onClick={() => open ? close() : setOpen(true)}>
      {t("Menu")} {open ? <span aria-hidden="true">×</span> : <Icon name="menu" />}
    </button>
    <nav ref={nav} id="links" aria-label={t("Navigation principale")}
      onClick={event => { if (event.target.closest("a")) close(); }}>
      <NavLink className="home-link" to="/" end>{t("Accueil")}</NavLink>
      <NavLink to="/le-jeu">{t("Le jeu")}</NavLink>
      <div className="lab-index" ref={directory}>
        <NavLink to="/simulateur" aria-current={pathname.toLowerCase().startsWith("/simulateur/") ? "location" : "page"}>
          {t("Simulateurs")}
        </NavLink>
        <button ref={toggle} id="lab-trigger" aria-expanded={labs} aria-label={t("Accès direct aux simulateurs")}
          aria-controls={labs ? "lab-directory" : undefined} onClick={() => setLabs(!labs)}
          onKeyDown={event => {
            if (event.key !== "ArrowDown") return;
            event.preventDefault();
            setLabs(true);
            requestAnimationFrame(() => directory.current?.querySelector("#lab-directory a")?.focus());
          }}>
          <Icon name="chev" />
        </button>
        {labs && <Directory />}
      </div>
      <NavLink to="/a-propos">{t("Le studio")}</NavLink>
      <NavLink to="/contact">{t("Contact")}</NavLink>
      {team}
    </nav>
    {open && <div className="menu-shade" aria-hidden="true" />}
    <div className="preferences">
      <Switches />
      {team}
    </div>
  </header>;
}
