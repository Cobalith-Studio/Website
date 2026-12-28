import {useEffect,useRef,useState} from "react";
import {createRoot} from "react-dom/client";
import {ChevronRight, ArrowUpRight, ArrowLeft, Image as Picture, Warehouse, Cylinder, Scissors, Box, X, LayoutDashboard, Wallet, ChartNoAxesCombined, Columns3, Boxes, CircleCheck, Check, ChevronDown, Pencil, Search, Save, ClipboardList, Landmark, Link2, Package, Clock, AlertCircle} from "lucide-react";
import {PreferencesProvider, languages, usePreferences} from "../../src/components/grappe/Preferences";
import CustomSelect from "../../src/components/ui/CustomSelect";
import {Engraving} from "../../src/components/grappe/Engraving";
import {Icon, Symbols} from "../../src/components/grappe/Artwork";
import {sillage} from "../../src/admin/sillage";
import {ASSET_CATEGORIES, STATUS_CONFIG, PHASE_OPTIONS} from "../../src/admin/adminConfig";
import {data, audience} from "./examples";
import "./pilotes.css";

const review="Cobalith-Equipe-Audience.html";
const options=Object.entries(STATUS_CONFIG).map(([value,{label}])=>({value,label}));
const icons={missing:AlertCircle,temporary:Clock,done:CircleCheck,found_pack:Package};
const initial=new URLSearchParams(location.search);
const basketId=data.assets[0].id;

function PreviewBar({variant, setVariant, current, onPick, home}) {
  return <div className="lab" role="region" aria-label="Comparatif des deux directions" lang="fr">
    <strong>Passe 1 <span>Équipe</span></strong>
    <div>{["Carnet","Régie"].map((name,i)=><button type="button" key={name} data-design={i} aria-pressed={variant===i}
      onClick={()=>setVariant(i)}>{i?"B":"A"} · {name}</button>)}</div>
    <div><button data-screen="home" aria-pressed={!current} onClick={home}>Vue d’ensemble</button>
    <button data-screen="basket" aria-pressed={!!current} onClick={()=>onPick(basketId)}>Fiche du panier</button></div>
    <small>Données fictives · Essai en mémoire</small>
  </div>;
}

function Navigation({compact,home,showList,listing}) {
  const {t,lang,setLang}=usePreferences();
  return <header className="rail">
    <button className="brand" onClick={home}><Icon name="cristal"/>Cobalith Studio</button>
    <nav aria-label={t("Outils du studio")}>
      <button onClick={home} aria-current={listing?undefined:"page"}><LayoutDashboard/>{t("Vue d’ensemble")}</button>
      <button onClick={showList} aria-current={listing?"page":undefined}><Boxes/>{t("Assets")}</button>
      <a href={review+"#budget"}><Wallet/>{t("Budget")}</a>
      <a href={review+"#audience"}><ChartNoAxesCombined/>{t("Audience")}</a>
      <a href={sillage} target="_blank" rel="noopener noreferrer" title={t("Ouvrir Sillage dans un nouvel onglet")}>
        <Columns3/>Kanban <ArrowUpRight/></a>
    </nav>
    <div className="nav-foot">
      <CustomSelect centered={!compact} className="language" label="Langue" value={lang} onChange={setLang} compact={lang==="zh"?"中文":lang.toUpperCase()}
        options={Object.entries(languages).map(([value,label])=>({value,label}))}/>
      {compact&&<a href={review+"#kanban"}><ClipboardList/>{t("Tableau d’origine · Supabase")}</a>}
    </div>
  </header>;
}

function Thumbnail({item}) {
  const MissingIcon={"Sécateur":Scissors,"Caisse de raisin":Box,"Cuve inox":Cylinder}[item.name_fr]||Picture;
  return item.icon_name?<img className="mini" src={item.icon_name} alt=""/>:<span className="mini ghost"><MissingIcon/></span>;
}

function State({item}){
  const {t}=usePreferences();
  const StatusIcon=icons[item.status];
  return <span className={"state "+item.status}><StatusIcon/>{t(STATUS_CONFIG[item.status].label)}</span>;
}

function Bottles({items,pick}){
  const {t}=usePreferences();
  return <div className="bottles">{items.map(item=><button type="button" key={item.id} onClick={()=>pick(item.id)}
    aria-label={item.name_fr+" · "+t(STATUS_CONFIG[item.status].label)} title={item.name_fr+" · "+t(STATUS_CONFIG[item.status].label)}>
    <svg viewBox="0 0 34 87" className={item.status} aria-hidden="true">
      <path className="bottle" d="M12 3h10v5h-1v16q0 4 5 8 4 3 4 12v36q0 4-4 4H8q-4 0-4-4V44q0-9 4-12 5-4 5-8V8h-1Z"/>
      <path d="M13 11h8m-8 7h8M5 77h24M4 45h26M4 67h26" strokeWidth="1.1"/>
      <path className="seal" d="M5 46h24v20H5z" stroke="none"/>
      <path d="m17 49 5 7-5 7-5-7Zm0 0v14" strokeWidth="1.2" stroke="currentColor" fill="none"/>
      <path d="M10 37q-2 2-2 6" strokeWidth="1.3" strokeLinecap="round" stroke="var(--page)"/>
    </svg>
  </button>)}</div>;
}

function Milestone({items,compact,pick,filter}){
  const {t}=usePreferences();
  const count=state=>items.filter(a=>a.status===state).length;
  return <section className="milestone">
    <h2>{t("Progression")}</h2>
    <div className="meter-head">
      <div><strong>{count("done")} <span>/ {items.length}</span></strong><span>{t("assets terminés")}</span></div>
      {!compact&&<Bottles items={items.slice().sort((a,b)=>["done","temporary","found_pack","missing"].indexOf(a.status)-["done","temporary","found_pack","missing"].indexOf(b.status))} pick={pick}/>}
    </div>
    {compact?<div className="meter-track">{["done","temporary","found_pack","missing"].map(s=>
      <i key={s} className={s} style={{width:100*count(s)/(items.length||1)+"%"}}/>)}</div>:
      <div className="breaks">{[...options].reverse().map(({value,label})=>count(value)?<button key={value} onClick={()=>filter(value)}><i className={value}/>{t(label)} <b>{count(value)}</b></button>:null)}</div>}
  </section>;
}

function Finance(){
  const {t,formatCurrency}=usePreferences();
  const rows=data.budget_entries.filter(a=>a.status==="planned");
  return <a className="finance" href={review+"#budget"}>
    <h2>{t("À payer")} <ChevronRight/></h2>
    <strong>{formatCurrency(rows.reduce((total,row)=>total+row.amount,0))}</strong>
    {rows.map(row=><div key={row.id}><span>{row.label}</span><b>{formatCurrency(row.amount)}</b></div>)}
  </a>;
}

function Visits(){
  const {t,quantity}=usePreferences();
  const {daily,totals}=audience;
  const max=Math.max(...daily.map(day=>day.views),1);
  const pts=daily.map((day,i)=>[i*40,58-52*day.views/max]);
  return <a className="visits" href={review+"#audience"}>
    <h2>{t("Audience sur sept jours")} <ChevronRight/></h2>
    <div><strong>{totals.visitors}</strong> {quantity("visitor",totals.visitors)}</div>
    <div><b>{totals.views}</b> {quantity("view",totals.views)}</div>
    <svg className="curve" viewBox="-4 0 248 68" aria-hidden="true">
      <path d={"M"+pts.join("L")+"V65H0Z"} fill="currentColor" opacity=".1"/>
      <polyline points={pts.join(" ")} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/>
      {pts.map(([cx,cy],i)=><circle cx={cx} cy={cy} r="3.6" fill="currentColor" key={i}/>)}
    </svg>
  </a>;
}

function ObjectList({items,pick,chosen,title,filter,setFilter,compact}){
  const {t}=usePreferences();
  const [query,search]=useState("");
  const displayed=items.filter(a=>(!filter||a.status===filter)&&[a.name_fr,a.name_en,a.subcategory,a.pack_name,a.notes].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="objects">
    <div className="table-actions"><h2>{t(title)}</h2>
      <div><label className="search"><Search/><input placeholder={t("Nom, pack, note…")} type="search" aria-label={t("Rechercher dans les assets")}
        value={query} onChange={e=>search(e.target.value)}/></label>
      <CustomSelect label="Statut" value={filter} onChange={setFilter} options={[{value:"",label:"Tous statuts"},...options]}/></div>
    </div>
    <div className="entries">{displayed.map(item=>
      <button className="object" key={item.id} data-item={item.id} onClick={()=>pick(item.id)} aria-current={item.id===chosen?"true":undefined}>
        <Thumbnail item={item}/><span className="names"><b>{item.name_fr}</b><span>{item.name_en}</span></span>
        {compact&&<span className="area">{t(item.subcategory)}</span>}<State item={item}/><ChevronRight/>
      </button>)}</div>
    {!displayed.length&&<p>{t("Aucun asset trouvé")}</p>}
  </section>;
}

function Sheet({item,save,close}){
  const {t}=usePreferences();
  const [draft,set]=useState(item);
  const heading=useRef(null);
  const change=(key,value)=>set(prev=>({...prev,[key]:value}));
  const field=(key,label,type="text")=><label>{t(label)}
    <input required={key==="name_en"} type={type} value={draft[key]} placeholder={type==="url"?"https://…":"—"} onChange={e=>change(key,e.target.value)}/></label>;
  const select=(key,label,options)=><label>{t(label)}
    <CustomSelect label={label} options={options} value={draft[key]} onChange={value=>change(key,value)}/></label>;
  useEffect(()=>{heading.current?.focus({preventScroll:true});},[item.id]);
  return <article className="sheet" key={item.id}>
    <button className="return" onClick={close}><ArrowLeft/>{t("Retour")}</button>
    <div className="plate">
      <div className="art">{draft.icon_name?<img src={draft.icon_name} alt={draft.name_fr}/>:<Picture/>}</div>
      <div><h1 ref={heading} tabIndex={-1}>{item.name_fr||item.name_en}</h1>
      <p>{item.name_en}</p><State item={item}/></div>
      <label className="upload"><Pencil/>{t(draft.icon_name?"Changer l'image":"Charger une image")}
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{
          const file=e.target.files[0];if(!file)return;
          const reader=new FileReader();reader.onload=()=>change("icon_name",reader.result);reader.readAsDataURL(file);
        }}/></label>
    </div>
    <form onSubmit={e=>{e.preventDefault();save(draft)}}>
      <h2>{t("Fiche de l’asset")}</h2>
      <div className="fields">
        {field("name_fr","Nom français")}{field("name_en","Nom anglais *")}
        {select("category","Catégorie",ASSET_CATEGORIES.map(value=>({value,label:value})))}{field("subcategory","Sous-catégorie")}
        {select("milestone","Jalon *",PHASE_OPTIONS)}{select("status","Statut",options)}
        {field("pack_name","Nom du pack")}{field("pack_url","Lien pack","url")}
        <label className="notes">{t("Notes")}<textarea value={draft.notes} rows="2" placeholder={t("Annotations libres...")} onChange={e=>change("notes",e.target.value)}/></label>
      </div>
      <div className="actions"><button type="button" onClick={close}>{t("Annuler")}</button><button type="submit"><Save/>{t("Enregistrer")}</button></div>
    </form>
  </article>;
}

function Studio(){
  const {t:translate,lang}=usePreferences();
  const t=key=>key==="À compléter"?({fr:"À compléter",en:"To complete",de:"Offen",es:"Por completar",ru:"Требуют доработки",zh:"待完成"})[lang]:translate(key);
  const [variant,setVariant]=useState(initial.get("v")==="b"?1:0);
  const compact=variant===1;
  const [assets,setAssets]=useState(data.assets);
  const [phase,setPhase]=useState("vertical_slice");
  const [chosen,setChosen]=useState(initial.has("fiche")?basketId:null);
  const [listing,list]=useState(false),[filter,setFilter]=useState("");
  const current=assets.find(a=>a.id===chosen);
  const inPhase=assets.filter(a=>a.milestone===phase);
  const todo=inPhase.filter(a=>a.status!=="done").sort((a,b)=>a.status.localeCompare(b.status));
  function pick(id){setChosen(id);scrollTo(0,0)}
  function close(){setChosen(null);requestAnimationFrame(()=>document.querySelector('[data-item="'+chosen+'"]')?.focus({preventScroll:true}))}
  function home(){pick(null);list(false);setFilter("")}
  function showList(state=""){pick(null);list(true);setFilter(state)}
  useEffect(()=>{const handle=e=>{if(e.key==="Escape"&&!e.defaultPrevented&&chosen)close()};window.addEventListener("keydown",handle);return()=>window.removeEventListener("keydown",handle)},[chosen]);
  useEffect(()=>{window.scrollTo(0,0)},[variant])
  return <div className={"atelier "+(compact?"regie":"carnet")+(current?" opened":"")+(listing?" inventory":"")}>
    <Symbols/>
    {!initial.has("capture")&&<PreviewBar {...{variant,setVariant,current,home}} onPick={id=>{setPhase("vertical_slice");list(false);setFilter("");pick(id)}}/>}
    <div className="workspace">
      <Navigation {...{compact,home,listing}} showList={()=>showList()}/>
      <main>
        {(!current||compact)&&<div className="desk">
        <div className="title">
          <div>{!compact&&<span className="grappe" data-skin="light"><Engraving/></span>}
          {current?<span className="game-title">Millésime</span>:<h1>Millésime</h1>}</div>
          <div className="phase">{!listing&&<><span>{t("Jalon")}</span><CustomSelect label="Jalon" value={phase} options={PHASE_OPTIONS} onChange={value=>{setPhase(value);setFilter("");close()}}/></>}</div>
        </div>
        {!listing&&!(current&&compact)&&<div className="highlights">
          <div className="work">
            <Milestone items={inPhase} {...{compact,pick}} filter={s=>showList(s)}/>
            {!compact&&<section className="focus"><h2>{t("À compléter")}</h2>
              {todo.map(item=><button className="object" key={item.id} data-item={item.id} onClick={()=>pick(item.id)}>
                <Thumbnail item={item}/><b>{item.name_fr}</b><State item={item}/><ChevronRight/>
              </button>)}
              {!todo.length&&<p>{t("Terminé")}</p>}
            </section>}
          </div>
          <Finance/><Visits/>
        </div>}
        {compact||listing?<ObjectList items={listing?assets:inPhase} title="Inventaire des assets" {...{compact,pick,chosen,filter,setFilter}}/>:
          <section className="gallery">
            <div><h2>{t("Inventaire des assets")}</h2><button onClick={()=>showList()}>{t("Tout afficher")} <ChevronRight/></button></div>
            <div>{assets.filter(a=>a.icon_name).slice(0,3).map(a=><button data-item={a.id} onClick={()=>pick(a.id)} key={a.id}>
              <Thumbnail item={a}/><span className="names"><b>{a.name_fr}</b><span>{a.name_en}</span></span><ChevronRight/>
            </button>)}</div>
          </section>}
        {!listing&&<a className="old" href={review+"#kanban"}>{t("Tableau d’origine · Supabase")}</a>}
        </div>}
        {current&&<Sheet key={chosen} item={current} close={close} save={draft=>{setAssets(assets.map(a=>a.id===draft.id?draft:a));close()}}/>}
      </main>
    </div>
  </div>
}

createRoot(document.getElementById("root")).render(<PreferencesProvider team><Studio/></PreferencesProvider>);
