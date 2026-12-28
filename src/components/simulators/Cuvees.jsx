import { useVisitState } from "../grappe/visits";
import { recipePath } from "../grappe/recipe";
import { Link } from "react-router-dom";
import { usePreferences } from "../grappe/Preferences";
import { formatWineStepSummary } from "../../lib/wineEngine";
import { Icon } from "../grappe/Artwork";

export default function Cuvees({ recipes }) {
  const { t, lang } = usePreferences();
  const [picked, setPicked] = useVisitState("picked", 0);
  const active = Math.min(picked, recipes.length - 1);
  const number=new Intl.NumberFormat(lang,{minimumFractionDigits:1,maximumFractionDigits:1});
  if (!recipes.length) return <p role="status">{t("Aucune recette trouvée. Élargissez vos critères.")}</p>;
  const steps=recipes.map(recipe=>formatWineStepSummary(recipe.assignment,recipe.context));
  const labels=new Map(steps.flat().map(item=>[item.id,item.label]));
  const row=(key,values,cls="")=><tr key={key} className={cls}><th scope="row">{t(key)}</th>
    {values.map((v,i)=><td key={i}>{v}</td>)}</tr>;
  const items = (list) => list.length ? list.map(t).join(lang==="zh"?"、":", ") : "—";
  return <div className="cuvees" role="region" data-active={active} aria-label={t("Comparaison des cuvées")}>
    {recipes.length > 1 && <div className="pick-wine">{recipes.map((r,i)=>
      <button key={i} type="button" aria-pressed={i===active} onClick={()=>setPicked(i)}>
        <small>0{i+1} · {number.format(r.scorePercent)} %</small><span>{r.cepage.name}</span>
      </button>)}</div>}
    <table><thead><tr><th scope="col">{t("Cépage")}</th>{recipes.map((r,i)=>
      <th key={i} scope="col"><span>{r.cepage.name}</span>
        <div><i className={"swatch "+r.type.toLowerCase().replaceAll(" ","-")}/>{t(r.type==="Rose"?"Rosé":r.type)}</div>
      </th>)}</tr></thead>
      <tbody>
        {row("Adéquation",recipes.map(r=>number.format(r.scorePercent)+" %"),"fit")}
        {[["Alcool","alcohol"," %"],["Sucre","sugar"," g/L"],["Acidité","acidity",""],["Tanins","tannins",""]].map(([label,key,unit])=>
          row(label,recipes.map(r=>number.format(r[key])+unit)))}
        {row("Arômes",recipes.map(r=>items(r.aromas)),"cut")}
        {row("Styles",recipes.map(r=>items(r.distinctiveStyles)))}
        {[...labels].map(([id,label],j)=>row(label,steps.map(list=>{
          const value=list.find(step=>step.id===id)?.value;
          return value?value.split(" / ").map(t).join(" / "):"—";
        }),j===0?"cut":""))}
        {row("Recette",recipes.map(recipe=><Link className="under" state={{ source: "finder" }}
          aria-label={t("Ouvrir cette recette")+" · "+recipe.cepage.name}
          to={recipePath({cepage:recipe.cepage.id,context:recipe.context,method:"custom",assignment:recipe.assignment})}>
          {t("Ouvrir")} <Icon name="go"/></Link>),"cut")}
      </tbody>
    </table>
  </div>;
}
