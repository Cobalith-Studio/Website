import { useLayoutEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { contactDetails } from "../../data/siteContent";
import { Symbols } from "./Artwork";
import { PreferencesProvider, usePreferences } from "./Preferences";
import { pages } from "../../data/book";
import CookieChoices from "./CookieChoices";
import "./grappe.css";
import "./details.css";
import "./book.css";
import Header from "./Header";
import { VisitProvider, useVisitKey, useVisitScroll } from "./visits";
import "./edition.css";
import "./navigation.css";
import "./folio.css";

function Footer() {
  const { t } = usePreferences();
  const discord = contactDetails.find(({ label }) => label === "Discord");
  return (
    <footer className="colophon">
      <Link to="/" className="imprint">© 2025–2027 Cobalith Studio</Link>
      <NavLink to="/contact">{t("Contact")}</NavLink>
      {discord && <a href={discord.href} target="_blank" rel="noopener noreferrer">Discord ↗</a>}
      <NavLink to="/mentions-legales">{t("Mentions légales")}</NavLink>
      <NavLink to="/conditions-utilisation">{t("Conditions d’utilisation")}</NavLink>
      <NavLink to="/confidentialite">{t("Confidentialité")}</NavLink>
      <CookieChoices />
      <button className="back-top" aria-label={t("Haut de page")} title={t("Haut de page")} onClick={() => {
        document.querySelector(".book-header .brand")?.focus({ preventScroll: true });
        window.scrollTo({ top: 0 });
      }}>↑</button>
    </footer>
  );
}

function Book() {
  const { pathname } = useLocation();
  const key = useVisitKey();
  const { t } = usePreferences();
  const content = useRef(null);
  const page = pages[pathname.toLowerCase().replace(/\/+$/, "") || "/"];
  const title = t(page?.title || "Page introuvable") + " | Cobalith Studio";
  const description = t(page?.description || "Cette page est introuvable.");
  useLayoutEffect(() => {
    const meta = document.querySelector('meta[name="description"]');
    const old = meta?.content;
    const previous = document.title;
    document.title = title;
    if (meta) meta.content = description;
    return () => {
      document.title = previous;
      if (meta) meta.content = old;
    };
  }, [title, description]);
  useVisitScroll(content);

  return (
    <div className="volume">
      <Symbols />
      <button className="skip" onClick={() => content.current?.focus()}>{t("Aller au contenu")}</button>
      <Header />
      <main key={key} className="book-content" ref={content} tabIndex={-1}><Outlet /></main>
      <Footer />
    </div>
  );
}

export default function GrappeLayout() {
  return <PreferencesProvider><VisitProvider><Book /></VisitProvider></PreferencesProvider>;
}
