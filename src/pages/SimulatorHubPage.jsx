import { Link } from "react-router-dom";
import { Icon } from "../components/grappe/Artwork";
import { Drawing } from "../components/grappe/Drawings";
import { usePreferences } from "../components/grappe/Preferences";
import { families } from "../data/book";

export default function SimulatorHubPage() {
  const { t } = usePreferences();
  return <section className="leaf catalogue">
    <h1>{t("Simulateurs")}</h1>
    <p className="intro">{t("Expérimentez avec les recettes de Millésime.")}</p>
    <div className="families">{families.map(([label,index,items]) =>
      <section key={label}>
        <h2><Drawing index={index}/>{t(label)}</h2>
        {items.map(({ path, title, text }) =>
          <Link key={path} to={path}>
            <h3>{t(title)} <Icon name="go" /></h3>
            <p>{t(text)}</p>
          </Link>)}
      </section>
    )}</div>
  </section>;
}
