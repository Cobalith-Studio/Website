import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { usePreferences } from "../grappe/Preferences";
import { Icon } from "../grappe/Artwork";
import { useVisitState } from "../grappe/visits";
import { recipePath } from "../grappe/recipe";

const title = wine => wine === "Rose" ? "Rosé" : wine;
const hue = wine => (wine || "").replaceAll(" ", "-").toLowerCase();
function stage(node) {
  // Pressing and fermentation can swap places while retaining their own colours.
  if (node.lines[0] === "Pressurage") return "press";
  if (node.lines[0] === "Fermentation") return "ferment";
  return ["grapes","harvest","crush","macerate","both","both","malo","age","bottle"][node.depth];
}
const wineOrder = ["Blanc", "Blanc de Noirs", "Rose", "Rouge", "Vin Orange", "Effervescent", "Liquoreux"];

// Preserve parents shared by several routes. A composite step occupies both columns.
export function arrange(routes, names) {
  const root = { id:"root", type:"input", lines:names, depth:0, depthSpan:1 };
  const nodes = new Map(), edges = [];
  routes.forEach((route, row) => {
    let parent;
    for (const step of [root, ...route]) {
      if (!nodes.has(step.id)) {
        nodes.set(step.id, { ...step, first:row, last:row });
        if (parent) edges.push({ from:parent, to:step.id });
      } else {
        nodes.get(step.id).last = row;
      }
      parent = step.id;
    }
  });
  return { nodes:[...nodes.values()], edges };
}

function Stage({ node }) {
  const { t, lang } = usePreferences();
  const [name,...lines] = node.lines;
  if (node.type === "input") return <>
    <strong>{t("Cépages")}</strong>
    <span className="roots">{node.lines.map(grape=><span key={grape}>{grape}</span>)}</span>
  </>;
  if (node.type === "composite") return <>
    <strong>{t("Fermentation et pressurage")}</strong>
    <span>{t("Dans les deux ordres")}</span>
  </>;
  const caption = lang !== "fr" && name === "Malolactique" ? t("Fermentation malolactique") : t(name);
  function options(value) {
    return value.split(" / ").map(part => lang !== "fr" && name === "Pressurage" && ["Doux","Fort"].includes(part)
      ? t("Pressurage "+part.toLowerCase()) : t(part)).join(" / ");
  }
  return <><strong>{caption}</strong>
    {lines.length ? lines.map((line,i)=><span key={i}>{options(line)}</span>) : <span>{t("Tous les profils")}</span>}
  </>;
}

function Bottle({ node, context, number, isOpen, toggle }) {
  const { t, lang } = usePreferences();
  const { example, lines, output } = node;
  const list = values => values.map(t).join(lang === "zh" ? "、" : ", ");
  const decimal = value => (["fr","ru","es","de"].includes(lang) ? value.replaceAll(".",",") : value).replace("-", "–");
  return <>
    <button className="wine-outcome" type="button" aria-expanded={isOpen} onClick={toggle}>
      <span className="outcome-title">
        <i className={"swatch "+hue(output)}/><strong>{t(title(output || "Bloqué"))}</strong>
        <small>{t("Embouteillage")}<span className="sr-only"> {number}</span></small><Icon name="chev"/>
      </span>
      <span className="outcome-stats">
        {lines.slice(1).map(text=>{
          const [name,...amount]=text.split(" ");
          return <span key={name}><span>{t(name)}</span> <b>{decimal(amount.join(" "))}</b></span>;
        })}
      </span>
      {example?.aromas?.length > 0 && <span className="aroma-line">
        {t("Ex.")} {example.name} · {list(example.aromas.slice(0,2))}
      </span>}
    </button>
    {isOpen && example && <div className="example">
      <p><b>{t("Arômes")}</b> {list(example.aromas)}</p>
      {!!example.styles.length && <p><b>{t("Styles")}</b> {list(example.styles)}</p>}
      <Link className="under" state={{ source: "tree" }} to={recipePath({
        cepage:example.cepage,context,method:"custom",assignment:example.assignment
      })}>{t("Voir la recette")} <Icon name="go"/></Link>
    </div>}
  </>;
}

// Measure the actual translated boxes. Connectors follow changes in height when
// a wine opens or after the local fonts are ready.
function Connections({ edges, lit, navigator }) {
  const svg=useRef(null);
  const [lines, setLines] = useState([]);
  const [overview, setOverview] = useState(null);
  useLayoutEffect(() => {
    const host = svg.current.parentElement;
    const boxes = new Map([...host.querySelectorAll("[data-node]")].map(el=>[el.dataset.node,el]));
    const connect = () => {
      const shell = host.parentElement;
      const overflow = shell.scrollWidth > shell.clientWidth + 3 || shell.scrollHeight > shell.clientHeight + 3;
      setOverview(overflow ? {
        width: host.offsetWidth, height: host.offsetHeight,
        boxes: [...boxes].map(([id, el]) => ({
          id, x: el.offsetLeft, y: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight,
          tint: getComputedStyle(el).getPropertyValue("--tint")
        }))
      } : null);
      setLines(edges.map(({from,to})=>{
        const a=boxes.get(from), b=boxes.get(to);
        const x=a.offsetLeft+a.offsetWidth, y=a.offsetTop+a.offsetHeight/2;
        const u=b.offsetLeft-2, v=b.offsetTop+b.offsetHeight/2;
        const mid=(x+u)/2;
        const r=Math.min((u-x)/3, Math.abs(v-y)/2, 8), sign=Math.sign(v-y);
        const d=Math.abs(y-v)<1 ? "M"+x+" "+y+" H"+u
          : "M"+x+" "+y+" H"+(mid-r)+" Q"+mid+" "+y+" "+mid+" "+(y+sign*r)+
            " V"+(v-sign*r)+" Q"+mid+" "+v+" "+(mid+r)+" "+v+" H"+u;
        return {to,d,point:"M"+(u-5)+" "+(v-3)+" L"+u+" "+v+" L"+(u-5)+" "+(v+3)};
      }));
    };
    const observer=new ResizeObserver(connect);
    observer.observe(host);
    observer.observe(host.parentElement);
    boxes.forEach(el=>observer.observe(el));
    connect();
    return ()=>observer.disconnect();
  },[edges]);
  return <>
    {overview && navigator.current && createPortal(
      <MapOverview chart={svg.current.parentElement.parentElement} layout={overview} lines={lines} lit={lit} />,
      navigator.current
    )}
    <svg ref={svg} className="shoots" aria-hidden="true">
    {lines.map(({d,point,to})=><g key={to} className={lit.has(to)?"lit":""}>
      <path d={d}/><path d={point}/>
    </g>)}
  </svg></>;
}

// Use the same measured geometry as the interactive graph. During a drag,
// update only the viewport marker, without rendering the wine nodes again.
function MapOverview({ chart, layout, lines, lit }) {
  const { t } = usePreferences();
  const marker = useRef(null);
  useLayoutEffect(() => {
    const move = () => {
      Object.assign(marker.current.style, {
        width: 100 * chart.clientWidth / chart.scrollWidth + "%",
        height: 100 * chart.clientHeight / chart.scrollHeight + "%",
        left: 100 * chart.scrollLeft / chart.scrollWidth + "%",
        top: 100 * chart.scrollTop / chart.scrollHeight + "%"
      });
    };
    move();
    chart.addEventListener("scroll", move, { passive: true });
    return () => chart.removeEventListener("scroll", move);
  }, [chart, layout]);
  function pan(event) {
    const box = event.currentTarget.getBoundingClientRect();
    chart.scrollLeft = (event.clientX - box.left) * chart.scrollWidth / box.width - chart.clientWidth / 2;
    chart.scrollTop = (event.clientY - box.top) * chart.scrollHeight / box.height - chart.clientHeight / 2;
  }
  return <div className="map-guide">
    <div className="map-preview" aria-hidden="true"
      onPointerDown={event => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        pan(event);
      }}
      onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) pan(event); }}>
      <svg viewBox={`0 0 ${layout.width} ${layout.height}`} preserveAspectRatio="none">
        {lines.map(({ to, d }) => <path key={to} d={d} fill="none" stroke="var(--stem)" vectorEffect="non-scaling-stroke" />)}
        {layout.boxes.map(({ id, tint, ...box }) =>
          <rect key={id} {...box} rx="6" fill={tint} opacity={lit.size && !lit.has(id) ? .22 : .8} />)}
      </svg>
      <span ref={marker} />
    </div>
    <p>{t("Déplacez le cadre ou utilisez les flèches du clavier dans le graphe.")}</p>
  </div>;
}

function MapView({ routes, names, context, zoom, selected, choose }) {
  const { t, lang } = usePreferences();
  const frame=useRef(null), drag=useRef(null), guide=useRef(null);
  const [fit, setFit] = useState(1);
  const [peek, setPeek] = useState("");
  const [pinned, pin] = useState("");
  const { nodes, edges } = useMemo(()=>arrange(routes,names),[routes,names]);
  const key = peek || pinned || selected;
  const lit = new Set();
  for (const route of routes) {
    if (route.some(n=>n.id===key)) {
      lit.add("root");
      route.forEach(n=>lit.add(n.id));
    }
  }
  useLayoutEffect(()=>{
    const shell=frame.current;
    const observer=new ResizeObserver(()=>{
      const widthFit=(shell.clientWidth-2)/1294;
      const heightFit=shell.closest("dialog") ? (shell.clientHeight-5)/shell.firstElementChild.offsetHeight : Infinity;
      setFit(Math.min(1.34, Math.max(.86, Math.min(widthFit,heightFit))));
    });
    observer.observe(shell);
    observer.observe(shell.firstElementChild);
    return ()=>observer.disconnect();
  },[]);
  const lastZoom=useRef(zoom);
  useLayoutEffect(()=>{
    const shell=frame.current;
    const ratio=zoom/lastZoom.current;
    shell.scrollLeft=(shell.scrollLeft+shell.clientWidth/2)*ratio-shell.clientWidth/2;
    shell.scrollTop=(shell.scrollTop+shell.clientHeight/2)*ratio-shell.clientHeight/2;
    lastZoom.current=zoom;
  },[zoom]);
  function start(e) {
    if(e.pointerType!=="mouse" || e.button!==0 || e.target.closest("button,a")) return;
    const shell=frame.current;
    drag.current={ x:e.clientX+shell.scrollLeft, y:e.clientY+shell.scrollTop };
    shell.setPointerCapture(e.pointerId);
  }
  function pan(e) {
    if(!drag.current) return;
    frame.current.scrollLeft=drag.current.x-e.clientX;
    frame.current.scrollTop=drag.current.y-e.clientY;
  }
  return <><div ref={guide} className="map-slot" /><div ref={frame} className="trellis-scroll" tabIndex={0} role="region" aria-label={t("Graphe de vinification")}
    onPointerDown={start} onPointerMove={pan} onLostPointerCapture={()=>{drag.current=null}}>
    <div className="trellis" lang={lang} style={{zoom:fit*zoom, "--count":routes.length}}>
      <Connections edges={edges} lit={lit} navigator={guide} key={zoom}/>
      {nodes.map(node=>{
        const {id, depth, depthSpan, first, last, type}=node;
        const bottle = type==="bottle" || type==="invalid";
        const opts={
          "data-node":id,
          "data-stage":stage(node),
          className:"knot "+type+" "+hue(node.output)+(lit.has(id)?" lit":""),
          style:{gridColumn:(depth+1)+" / span "+depthSpan,gridRow:(first+1)+" / "+(last+2)},
          onPointerEnter:e=>{if(e.pointerType==="mouse") setPeek(id)},
          onPointerLeave:()=>setPeek(""),
          onFocus:()=>setPeek(id),
          onBlur:()=>setPeek("")
        };
        if (bottle) return <div key={id} {...opts}>
          <Bottle node={node} number={first+1} context={context} isOpen={selected===id}
            toggle={()=>{pin("");choose(id===selected?"":id)}}/>
        </div>;
        if (type==="input") return <div key={id} {...opts}><Stage node={node}/></div>;
        return <button type="button" {...opts} key={id} aria-pressed={pinned===id}
          onClick={()=>pin(pinned===id?"":id)}><Stage node={node}/></button>;
      })}
    </div>
  </div></>;
}

function MobilePath({ routes, names, context, selected, choose, pathIndex, setCurrent }) {
  const { t } = usePreferences();
  const current = Math.min(pathIndex, routes.length - 1);
  const row=routes[current], leaf=row.at(-1);
  return <div className="single-path">
    <div className="move-path">
      <button type="button" onClick={()=>setCurrent(current-1)} aria-label={t("Parcours précédent")} disabled={!current}>←</button>
      <strong aria-live="polite">{t("Parcours")} {current+1} / {routes.length} · {t(title(leaf.output))}</strong>
      <button type="button" onClick={()=>setCurrent(current+1)} aria-label={t("Parcours suivant")} disabled={current===routes.length-1}>→</button>
    </div>
    <div className="knot input"><strong>{t("Cépages")}</strong><span>{names.join(" · ")}</span></div>
    {row.slice(0,-1).map(node=><div key={node.id} className="knot" data-stage={stage(node)}>
      <Stage node={node}/>
    </div>)}
    <div className={"knot bottle "+hue(leaf.output)}>
      <Bottle node={leaf} number={current+1} context={context} isOpen={selected===leaf.id}
        toggle={()=>choose(leaf.id===selected?"":leaf.id)}/>
    </div>
  </div>;
}

export default function WineTree({ groupId, routes, names, context, showAll, setShowAll, zoom, setZoom }) {
  const { t }=usePreferences();
  const [branch, setBranch] = useVisitState("branch", null);
  const { filter = "", selected = "", pathIndex = 0 } = branch?.groupId === groupId && branch.context === context ? branch : {};
  const choose = value => setBranch({ groupId, context, filter, pathIndex, selected: value });
  const setCurrent = value => setBranch({ groupId, context, filter, pathIndex: value });
  const [compact, setCompact]=useState(()=>matchMedia("(max-width: 1050px)").matches);
  const [expanded,expand]=useState(false);
  const dialog=useRef(null);
  const legend=wineOrder.filter(name=>routes.some(r=>r.at(-1).output===name));
  const visible=useMemo(()=>filter?routes.filter(r=>r.at(-1).output===filter):routes,[routes,filter]);
  useLayoutEffect(()=>{
    const query=matchMedia("(max-width: 1050px)");
    const update=()=>setCompact(query.matches);
    query.addEventListener("change",update);
    return ()=>query.removeEventListener("change",update);
  },[]);
  useLayoutEffect(()=>{
    if(!expanded) return;
    const d=dialog.current;
    d.showModal();
    return ()=>d.close();
  },[expanded]);
  const mobile=compact&&!showAll;
  const content=<>
    <div className="vine-tools">
      <div className="wine-key" role="group" aria-label={t("Choix du vin")}>
        {["",...legend].map(output=><button type="button" key={output} aria-pressed={filter===output}
          onClick={()=>{setBranch({ groupId, context, filter: filter===output ? "" : output })}}>
          {output&&<i className={"swatch "+hue(output)}/>}{output?t(title(output)):t("Tous les vins")}
        </button>)}
      </div>
      <div className="map-options">
        {compact&&<button type="button" className="switch-map" onClick={()=>setShowAll(!showAll)}>{t(showAll?"Par branche":"Graphe complet")}</button>}
        {!mobile&&<>
          <button type="button" onClick={()=>setZoom(Math.max(40,zoom-10))} disabled={zoom<=40} aria-label={t("Réduire le graphe")}>−</button>
          <button type="button" onClick={()=>setZoom(100)} title={t("Réinitialiser le zoom")}>{zoom} %</button>
          <button type="button" onClick={()=>setZoom(Math.min(190,zoom+10))} disabled={zoom>=190} aria-label={t("Agrandir le graphe")}>+</button>
        </>}
        {(!mobile||expanded)&&<button type="button" className="toggle-map" onClick={()=>expand(!expanded)}
          aria-label={t(expanded?"Quitter la vue agrandie":"Agrandir la vue")} title={t(expanded?"Quitter la vue agrandie":"Agrandir la vue")}>
          {expanded?"×":<svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" fill="none" aria-hidden="true"><path d="M1 6V1H6M10 1H15V6M15 10V15H10M6 15H1V10"/></svg>}
        </button>}
      </div>
    </div>
    {mobile?<MobilePath key={filter} {...{routes:visible,names,context,selected,choose,pathIndex,setCurrent}}/>:
      <MapView key={filter} routes={visible} zoom={zoom/100} {...{names,context,selected,choose}}/>}
  </>;
  return <section className="wine-tree" aria-label={t("Étapes de vinification")}>
    {expanded?<dialog ref={dialog} onCancel={()=>expand(false)} aria-label={t("Graphe de vinification")}>{content}</dialog>:content}
  </section>;
}
