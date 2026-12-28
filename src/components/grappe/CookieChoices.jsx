import { Link } from "react-router-dom";
import { useCookieConsent } from "../../privacy/CookieConsent";
import { AUDIENCE_AVAILABLE } from "../../privacy/consent";
import { usePreferences } from "./Preferences";

export default function CookieChoices() {
  const { t } = usePreferences();
  const { visible, open, close, details, heading, audience, setAudience, notice, save } = useCookieConsent();
  return (
    <div className="preferences-panel">
      <span className="sr-only" role="status">{t(notice)}</span>
      <button aria-expanded={visible} onClick={visible ? close : open}>{t("Cookies")}</button>
      {visible &&
        <section aria-labelledby="cookie-title" onKeyDown={event => {
          if (event.key === "Escape") close();
        }}>
          <h2 id="cookie-title" ref={heading} tabIndex={-1}>{t("Cookies et audience")}</h2>
          <p>{t("Avec votre accord, le studio mesure les visites et les performances du site. Vous pouvez modifier votre choix à tout moment.")}</p>
          {details && <>
            <p>{t("La connexion et la mémorisation de ce choix pendant six mois nécessitent un stockage local.")}</p>
            <label>
              <input type="checkbox" checked={audience} disabled={!AUDIENCE_AVAILABLE}
                onChange={event => setAudience(event.target.checked)} />
              {t("Mesure d’audience interne")}
            </label>
            <p>{t("Pages consultées, durée, provenance, appareil et performances. Conservation maximale de 25 mois.")}{" "}
              <Link to="/confidentialite">{t("Confidentialité")}</Link>
            </p>
          </>}
          <div className="cookie-actions">
            <button onClick={() => save("reject", false)}>{t("Tout refuser")}</button>
            <button onClick={() => save("accept", AUDIENCE_AVAILABLE)}>{t("Tout accepter")}</button>
            {details ? <button onClick={() => save("custom", audience)}>{t("Enregistrer mes choix")}</button>
              : <button onClick={open}>{t("Personnaliser")}</button>}
            <button onClick={close}>{t("Fermer")}</button>
          </div>
        </section>}
    </div>
  );
}
