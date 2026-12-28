import { Link } from "react-router-dom";
import { Engraving } from "../components/grappe/Engraving";
import { Icon } from "../components/grappe/Artwork";
import { usePreferences } from "../components/grappe/Preferences";
import { useVisitState } from "../components/grappe/visits";
import { designPath } from "../components/grappe/routes";
import { recipePath, inFrenchOak } from "../components/grappe/recipe";
import basket from "../components/grappe/plates/basket.webp";
import press from "../components/grappe/plates/press.webp";
import oak from "../components/grappe/plates/oak.webp";

const stages = [
  {
    label: "La vendange", image: basket, alt: "Panier de vendange du jeu",
    title: "Quand récolter le chardonnay ?",
    text: "Sur un sol calcaire, essayez une vendange précoce. Vous obtiendrez un effervescent aux notes florales. Que devient-il si vous attendez la maturité ?",
    action: "Essayer la vendange précoce", sample: { cepage: "chardonnay", method: "early" }
  },
  {
    label: "Le pressurage", image: press, alt: "Pressoir à vis du jeu",
    title: "Du vin blanc avec du raisin noir ?",
    text: "Pressez le pinot noir dès la récolte. Le jus reste clair. Laissez-le quelques heures au contact des peaux et vous obtiendrez un rosé.",
    action: "Essayer le pressurage direct", sample: { cepage: "pinot_noir", method: "direct" }
  },
  {
    label: "L’élevage", image: oak, alt: "Fût de chêne français du jeu",
    title: "Que change le chêne ?",
    text: "Élevez ce pinot noir en fût de chêne français. Des notes de vanille et de pain grillé se mêlent à la cerise et à la framboise.",
    action: "Essayer le fût français", sample: inFrenchOak()
  }
];

function CellarTour() {
  const { t } = usePreferences();
  const [index, setIndex] = useVisitState("tour", 0);
  const stage = stages[index];
  return <section className="chapter cellar-tour" aria-labelledby="stages">
    <div className="tour-index">
      <h2 id="stages">{t("De la vigne au chai")}</h2>
      <div className="steps" role="group" aria-labelledby="stages">
        {stages.map(({ label }, i) =>
          <button key={label} className="step" aria-pressed={i === index} aria-controls="passage"
            onClick={() => setIndex(i)}>{t(label)}</button>)}
      </div>
    </div>
    <div className="plate">
      <img src={stage.image} loading="lazy" width="462" height="539" alt={t(stage.alt)} />
    </div>
    <div id="passage" aria-live="polite" aria-atomic="true">
      <div className="sample-copy">
        {stages.map(item => <div key={item.label} aria-hidden={item !== stage}>
          <h3>{t(item.title)}</h3>
          <p>{t(item.text)}</p>
        </div>)}
      </div>
      <Link className="under" to={recipePath(stage.sample)} state={{ source: "home" }}>
        {t(stage.action)} <Icon name="go" />
      </Link>
    </div>
  </section>;
}

export default function HomePage() {
  const { t } = usePreferences();
  return (
    <>
      <section className="opening">
        <Engraving />
        <h1>Millésime</h1>
        <p className="baseline"><span>The Mastercut</span></p>
        <p className="pitch">{t("Gérez votre domaine viticole en Provence,")}<br /> {t("en solo ou en coopération.")}</p>
        <div className="cta">
          <Link className="primary" to="/le-jeu">{t("Découvrir le jeu")} <Icon name="go" /></Link>
          <Link className="under" to={designPath}><Icon name="glass" />{t("Concevoir un vin")}</Link>
        </div>
      </section>
      <CellarTour />
      <section className="chapter studio-copy">
        <h2><Icon name="cristal" />Cobalith Studio</h2>
        <p>{t("Je développe Millésime en solo, en France. C’est mon premier jeu de gestion.")}</p>
        <Link className="under" to="/a-propos">{t("Suivre le développement")} <Icon name="go" /></Link>
      </section>
    </>
  );
}
