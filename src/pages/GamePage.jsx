import { Engraving } from "../components/grappe/Engraving";
import { useVisitState } from "../components/grappe/visits";
import { Link } from "react-router-dom";
import { trials } from "../data/book";
import { WineGlass } from "../components/grappe/WineGlass";
import { Icon } from "../components/grappe/Artwork";
import { usePreferences } from "../components/grappe/Preferences";
import { inFrenchOak, recipe, recipePath } from "../components/grappe/recipe";
import { simulateWineRecipe } from "../lib/wineEngine";

const flight = trials.map(option => {
  const sample = recipe("pinot_noir", option.method);
  const wine = simulateWineRecipe(sample.cepage, sample.context, sample.assignment);
  return { ...option, sample, wine };
});

export default function GamePage() {
  const { t, lang } = usePreferences();
  const decimal = new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const [choice, setChoice] = useVisitState("choice", flight[1]);
  return <article className="leaf story">
    <div className="story-intro">
      <div className="game-mark"><Engraving /><div>
      <h1>Millésime</h1>
      <p className="baseline"><span>The Mastercut</span></p></div></div>
      <p className="intro">{t("En Provence, reprenez un domaine viticole. Seul ou à plusieurs, choisissez vos vignes, travaillez le raisin et trouvez des acheteurs pour vos premières bouteilles.")} <Link className="game-progress" to="/a-propos">{t("Jeu en développement")} <span aria-hidden="true">→</span></Link></p>
    </div>
    <section className="trial" aria-labelledby="trial-name">
      <div className="decision">
        <h2 id="trial-name">{t("Un pinot noir, trois vins")}</h2>
        <p id="press-time">{t("À quel moment allez-vous presser le raisin ?")}</p>
      </div>
      <div className="steps flight" role="group" aria-labelledby="press-time">
        {flight.map(option => <button key={option.method} className="step" aria-pressed={option === choice}
          aria-controls="taste" onClick={() => setChoice(option)}>
          <span aria-hidden="true"><WineGlass type={option.wine.type} /></span>
          <span>{t(option.label)}</span>
        </button>)}
      </div>
      <div className="tasting-note" id="taste" aria-live="polite" aria-atomic="true">
        <h3>{t(choice.wine.type === "Rose" ? "Rosé" : choice.wine.type)}</h3>
        <div className="sample-copy">
          {flight.map(option => <p key={option.method} aria-hidden={option !== choice}>{t(option.text)}</p>)}
        </div>
        <dl>
          <div><dt>{t("Tanins")}</dt>
            <dd>{decimal.format(choice.wine.tannins)} · {t(choice.wine.gauges.tannins.label)}</dd></div>
          <div><dt>{t("Arômes primaires")}</dt>
            <dd>{choice.wine.aromaProfile.primary.map(t).join(lang === "zh" ? "、" : ", ")}</dd></div>
        </dl>
        <Link className="under" to={recipePath(choice.sample)} state={{ source: "game" }}>
          {t("Essayer cette cuvée")} <Icon name="go" />
        </Link>
      </div>
    </section>
    <section className="story-end">
      <h2>{t("Après les vendanges")}</h2>
      <div>
        <p>{t("Faut-il vendre cette cuvée maintenant ou l’élever en fût ? Les ventes financent vos prochaines plantations et l’équipement du chai. En coopération, répartissez les tâches entre la vigne, la cave et la vente.")}</p>
        <div className="after-harvest">
          <Link className="under" to={recipePath(inFrenchOak(choice.method))} state={{ source: "game" }}>
            {t("Élever cette cuvée en fût")} <Icon name="go" />
          </Link>
          <Link to="/a-propos" className="under">{t("Suivre le développement")} <Icon name="go" /></Link>
        </div>
      </div>
    </section>
  </article>;
}
