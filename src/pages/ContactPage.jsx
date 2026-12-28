import { usePreferences } from "../components/grappe/Preferences";
import { contactDetails } from "../data/siteContent";
import CopyAction from "../components/grappe/CopyAction";
import { Icon } from "../components/grappe/Artwork";

export default function ContactPage() {
  const { t } = usePreferences();
  const [email, ...networks] = contactDetails;
  return <section className="leaf contact-leaf">
    <Icon name="cristal" />
    <h1>{t("Écrire au studio")}</h1>
    <p className="intro">{t("Une question sur le jeu ou une remarque sur une recette ?")}</p>
    <a className="mail-link" href={email.href}>{email.value}</a>
    <CopyAction value={email.value} label="Copier l’adresse" confirmation="Adresse copiée" />
    <div className="social">{networks.map(item => (
      <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer">{item.label} ↗</a>
    ))}</div>
  </section>;
}
