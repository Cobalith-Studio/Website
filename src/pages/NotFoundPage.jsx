import { Link } from "react-router-dom";
import { Grapes } from "../components/grappe/Artwork";
import { usePreferences } from "../components/grappe/Preferences";
export default function NotFoundPage() {
  const { t } = usePreferences();
  return <section className="leaf lost"><Grapes /><h1>404</h1><p>{t("Cette page est introuvable.")}</p>
    <div className="cta"><Link className="primary" to="/">{t("Retour à l’accueil")}</Link>
    <Link className="under" to="/simulateur">{t("Simulateurs")}</Link></div>
  </section>;
}
