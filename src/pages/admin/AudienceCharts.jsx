import { useId, useState } from "react";
import { usePreferences } from "../../components/grappe/Preferences";
import { pages } from "../../data/book";

const sum = rows => rows.reduce((total, row) => total + row.value, 0);
const names = { ordinateur: "Ordinateur", mobile: "Mobile", tablette: "Tablette", direct: "Accès direct", interne: "Navigation interne" };
const labelOf = (t, key) => t(pages[key]?.title || (Object.hasOwn(names, key) ? names[key] : key));
const pct = (value, total, lang) => (value / total).toLocaleString(lang, {style: "percent", maximumFractionDigits: 1});
const swatch = i => "var(--series" + (i % 6) + ")";
const number = (value, lang) => value.toLocaleString(lang);

function Empty() {
  const { t } = usePreferences();
  return <p>{t("Aucune donnée sur la période.")}</p>;
}

// One focus stop for the whole series, even with 90 days of data.
function Explorer({ rows, describe, label, index, select, children, className }) {
  const last = rows.length - 1;
  function point(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    select(Math.min(last, Math.max(0, className.includes("hourly") ? Math.floor(x * rows.length) : Math.round(x * last))));
  }
  function move(event) {
    const steps = { ArrowRight: index + 1, ArrowUp: index + 1, ArrowLeft: index - 1, ArrowDown: index - 1, Home: 0, End: last };
    if (!Object.hasOwn(steps, event.key)) return;
    event.preventDefault();
    select(Math.max(0, Math.min(last, steps[event.key])));
  }
  return <div className={className} tabIndex={0} role="slider" aria-label={label}
    aria-valuemin={1} aria-valuemax={rows.length} aria-valuenow={index + 1} aria-valuetext={describe}
    onKeyDown={move} onPointerDown={point} onPointerMove={event => {
      if (event.pointerType === "mouse" || event.buttons) point(event);
    }}>{children}</div>;
}

export function Trend({ rows, previous }) {
  const { t, lang } = usePreferences();
  const id = useId();
  const [index, select] = useState(rows.length - 1);
  const [compare, setCompare] = useState(false);
  const day = rows[index];
  const comparing = compare && !!previous;
  const format = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short" });
  const series = comparing ? [["views", "Pages vues", rows], ["views", "Période précédente", previous]]
    : [["views", "Pages vues", rows], ["visitors", "Visiteurs", rows]];
  const step = Math.max(1, Math.ceil(Math.max(...(comparing ? rows.concat(previous) : rows).map(item => item.views)) / 4));
  const x = i => 100 * i / (rows.length - 1);
  const y = value => 100 - 25 * value / step;
  const path = (key, source = rows) => source.map((row, i) => (i ? "L" : "M") + x(i) + " " + y(row[key])).join(" ");
  const info = series.map(([key, name, source]) => t(name) + " " + format.format(source[index].date) + " " + source[index][key]).join(", ");
  return <section className="daily-plot">
    <div className="plot-header"><h2>{t("Fréquentation")}</h2>
      {previous && <button className="compare-series" aria-pressed={comparing} onClick={() => setCompare(!compare)}>
        <span aria-hidden="true"/>{t("Comparer les vues")}
      </button>}
    </div>
    <div className="legend-row">
      <div className="probe">{!comparing && <span>{format.format(day.date)}</span>}
        {series.map(([key, name, source], i) => <span key={name}><i style={{ background: swatch(i) }}/>{comparing ? format.format(source[index].date) : t(name)} <b>{number(source[index][key],lang)}</b></span>)}
      </div>
    </div>
    <Explorer rows={rows} index={index} select={select} label={t("Fréquentation par jour")} describe={info} className="daily-graph">
      {[4,3,2,1,0].map(n => <div key={n} className="gridline" style={{ top: (100 - 25 * n) + "%" }}><span>{step*n}</span></div>)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id={id} x2="0%" y2="100%"><stop stopColor={swatch(0)} stopOpacity=".31"/><stop offset="1" stopColor={swatch(0)} stopOpacity=".02"/></linearGradient></defs>
        <path d={path("views") + "L100 100H0Z"} fill={"url(#" + id + ")"}/>
        {series.map(([key,name,source],i) => <path key={name} d={path(key,source)} strokeDasharray={comparing && i ? "5 5" : undefined} fill="none" stroke={swatch(i)}
          strokeWidth="2.3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />)}
      </svg>
      <span className="guide" style={{left:x(index)+"%"}}>
        {series.map(([key,name,source],i) => <i key={name} style={{top:y(source[index][key])+"%", background:swatch(i)}}/>)}
      </span>
      {[0,1,2,3,4,5,6].map(n => {
        const i = Math.round(n * (rows.length - 1) / 6);
        return <span key={i} className="date-tick" style={{left:x(i)+"%"}}>{format.format(rows[i].date)}</span>;
      })}
    </Explorer>
  </section>;
}

export function Devices({ rows }) {
  const { t, lang } = usePreferences();
  const total = sum(rows);
  let offset = 0;
  return <section className="devices-plot">
    <h2>{t("Appareils")}</h2>
    <div className="device-split">
      <div className="device-ring" aria-hidden="true">
        <svg viewBox="0 0 120 120">
          {rows.map(({label, value}, i) => {
            const size = value / total * 100;
            const start = offset;
            offset += size;
            const arc = rows.length === 1 ? 100 : Math.max(size * .86, size - .65);
            return <circle key={label} r="51" cx="60" cy="60" fill="none" strokeWidth="13" stroke={swatch(i)}
              pathLength="100" strokeDasharray={arc + " " + (100 - arc)} strokeDashoffset={-start} transform="rotate(-90 60 60)" />;
          })}
        </svg>
        <div><strong>{number(total, lang)}</strong>{t("Pages vues")}</div>
      </div>
      <ul>{rows.map(({label,value},i) => <li key={label}>
        <span><i style={{background:swatch(i)}}/>{labelOf(t,label)}</span>
        <b>{number(value,lang)}</b><span>{pct(value,total,lang)}</span>
      </li>)}</ul>
    </div>
  </section>;
}

export function Distribution({ title, rows, type = "table", entries }) {
  const { t, lang } = usePreferences();
  const [expanded, setExpanded] = useState(false);
  const total = sum(rows);
  const visible = expanded ? rows : rows.slice(0, 6);
  const bars = type === "bars";
  const byPage = entries ? new Map(entries.map(({label,value}) => [label,value])) : null;
  return <section className="breakdown">
    <h3>{t(title)}</h3>
    {!total ? <Empty/> : <>
      {type === "stack" && <div className="band" aria-hidden="true">{rows.map((row,i) =>
        <i key={row.label} style={{flex:row.value,background:swatch(i)}} />)}</div>}
      <table aria-label={t(title)}>
        <thead><tr><th scope="col">{t(entries ? "Page" : "Catégorie")}</th>
          {byPage && <th scope="col">{t("Entrées")}</th>}
          <th scope="col">{t(title === "Sources d’arrivée" ? "Entrées" : "Vues")}</th><th scope="col">{t("Part")}</th>
        </tr></thead>
        <tbody>{visible.map(({label,value}, i) => <tr key={label}>
          <th scope="row" title={label}>
            <div className={bars ? "rank-meter" : ""}>
              <span>{type === "stack" && <i style={{background:swatch(i)}}/>}{labelOf(t,label)}</span>
              {bars && <div aria-hidden="true"><i style={{width:100*value/rows[0].value+"%"}}/></div>}
            </div>
          </th>
          {byPage && <td>{number(byPage.get(label) || 0,lang)}</td>}
          <td><b>{number(value,lang)}</b></td><td>{pct(value,total,lang)}</td>
        </tr>)}</tbody>
      </table>
      {rows.length > 6 && <button className="clean" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? t("Réduire") : t("Tout afficher") + " (" + rows.length + ")"}
      </button>}
    </>}
  </section>;
}

export function Histogram({ rows, hourly = false }) {
  const { t, lang } = usePreferences();
  const max = Math.max(...rows.map(r => r.value));
  const [index, select] = useState(rows.findIndex(r => r.value === max));
  const row = rows[index];
  const title = t(hourly ? "Consultations par heure" : "Profondeur de lecture");
  const hourLabel = label => hourly ? label.replace(/h$/,t("h")) : label;
  const info = hourLabel(row.label) + " · " + number(row.value,lang) + " " + t(hourly ? "pages vues" : "pages mesurées");
  const columns = <>{rows.map(({label,value},i) => <div key={label} className={i === index ? "peak" : ""}>
    <i style={{height: 100*value/max + "%"}}>{!hourly && <b>{number(value,lang)}</b>}</i>
    <span>{!hourly || i % 4 === 0 ? hourLabel(label) : ""}</span>
  </div>)}</>;
  return <section className="buckets">
    <h3>{title}</h3>
    {!max ? <Empty/> : hourly ? <>
      <div className="readout">{info}</div>
      <Explorer rows={rows} index={index} select={select} label={title} describe={info} className="histogram hourly">{columns}</Explorer>
    </> : <><div className="readout">{number(sum(rows),lang)} {t("pages mesurées")}</div><div className="histogram depth">{columns}</div></>}
  </section>;
}

export function Activity({ matrix }) {
  const { t, lang, quantity } = usePreferences();
  const max = Math.max(...matrix.flat());
  const [index, set] = useState(matrix.flat().indexOf(max));
  const week = Array.from({length:7}, (_,i) => new Date(2026, 0, 5 + i).toLocaleDateString(lang,{weekday:"short"}));
  const slot = i => i*3 + "–" + (i+1)*3 + " " + t("h");
  function navigateCell(event) {
    const current = Number(event.currentTarget.dataset.slot);
    const moves = { ArrowRight:1, ArrowLeft:-1, ArrowUp:-8, ArrowDown:8, Home:-current, End:55-current };
    if (!Object.hasOwn(moves, event.key)) return;
    event.preventDefault();
    const target = current + moves[event.key];
    event.currentTarget.closest("table").querySelector('[data-slot="' + target + '"]')?.focus();
  }
  const describe = (d,h) => week[d] + " " + slot(h) + " · " + matrix[d][h] + " " + quantity("view",matrix[d][h]);
  return <section className="activity-map">
    <div className="plot-header"><h3>{t("Jours et heures de visite")}</h3>
      <span className="readout">{describe(Math.floor(index/8),index%8)}</span></div>
    <table aria-label={t("Jours et heures de visite")}>
      <thead><tr><td/>{matrix[0].map((_,i) => <th key={i} scope="col">{i*3}{t("h")}</th>)}</tr></thead>
      <tbody>{matrix.map((row,d) => <tr key={d}><th scope="row">{week[d]}</th>
        {row.map((value,h) => <td key={h} title={describe(d,h)}
          data-slot={d*8+h} tabIndex={index===d*8+h ? 0 : -1} aria-label={describe(d,h)}
          onFocus={() => set(d*8+h)} onKeyDown={navigateCell}
          onPointerEnter={() => set(d*8+h)} onClick={() => set(d*8+h)}
          className={index === d*8+h ? "picked" : ""}
          style={{"--shade": max && value ? (14+86*value/max)+"%" : "0%"}}>{value}</td>)}
      </tr>)}</tbody>
    </table>
    <div className="scale"><span>{t("Heure locale")}</span> 0 <i/> {max}</div>
  </section>;
}

export function Screens({rows}) {
  const {t,lang} = usePreferences();
  const order = ["≤375","376–430","431–768","769–1024","1025–1440","1441–1920",">1920"];
  const widths = rows.slice().sort((a,b) => order.indexOf(a.label)-order.indexOf(b.label));
  const peak = Math.max(...widths.map(r=>r.value));
  const total = sum(rows);
  return <section className="screen-mix">
    <h3>{t("Largeurs d’écran")}</h3><div className="readout">{t("Largeur en pixels")}</div>
    <div className="screen-bars">{widths.map(({label,value})=>
      <div key={label} className={value === peak ? "most" : ""}>
        <div><i style={{height:100*value/peak+"%"}}><b>{number(value,lang)}</b></i></div>
        <span>{labelOf(t,label).replace("–","–\u200b")}</span><small>{pct(value,total,lang)}</small>
      </div>)}</div>
  </section>;
}

export function Connections({rows}) {
  const { t, lang } = usePreferences();
  const total = sum(rows);
  const cells = Array.from({length:100},(_,i) => {
    let count = (i+.5)*total/100;
    return rows.findIndex(row=>(count-=row.value)<0);
  });
  return <section className="connection-mix">
    <h3>{t("Connexions")}</h3><div className="readout">{t("Débit estimé par le navigateur")}</div>
    <div className="connection-body">
      <div className="tiles" aria-hidden="true">{cells.map((index,i)=><i key={i} style={{background:swatch(index)}}/>)}</div>
      <ul>{rows.map(({label,value},i)=><li key={label}>
        <span><i style={{background:swatch(i)}}/>{labelOf(t,label)}</span>
        <b>{number(value,lang)}</b><span>{pct(value,total,lang)}</span>
      </li>)}</ul>
    </div>
  </section>;
}

export function Systems({rows}) {
  const {t,lang}=usePreferences();
  const total=sum(rows);
  return <section className="platform-plot">
    <h3>{t("Systèmes")}</h3>
    <div className="readout">{t("Répartition des vues")}</div>
    <ul>{rows.map(({label,value},i)=><li key={label}>
      <span>{labelOf(t,label)}</span><div aria-hidden="true"><i style={{width:100*value/total+"%",background:swatch(i),color:swatch(i)}}/></div>
      <b>{number(value,lang)}</b><span>{pct(value,total,lang)}</span>
    </li>)}</ul>
  </section>;
}
