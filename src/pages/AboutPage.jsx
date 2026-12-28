import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { aboutRoadmap } from "../data/siteContent";
import { usePreferences } from "../components/grappe/Preferences";
import { Icon } from "../components/grappe/Artwork";
import { calendarPosition } from "../components/grappe/calendar";
import { Drawing } from "../components/grappe/Drawings";
import "./roadmap.css";

function Timeline({ date }) {
  const box = useRef(null), trail = useRef(null), cursor = useRef(null);
  const { t, lang } = usePreferences();
  const position = calendarPosition(aboutRoadmap,date);
  const [picked,setPicked] = useState(null);
  const next = Math.min(Math.floor(position)+1,aboutRoadmap.length-1);
  useLayoutEffect(() => {
    const root=box.current, svg=trail.current, marker=cursor.current;
    const tracks=Array.from(svg.querySelectorAll(".track"));
    const points=Array.from(root.querySelectorAll(".pin"));
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    let frame, start;
    function draw() {
      const area=root.getBoundingClientRect();
      const anchors=points.map(el=>{
        const r=el.getBoundingClientRect();
        return [r.left+r.width/2-area.left, r.top+r.height/2-area.top];
      });
      const narrow=anchors[0][1]!==anchors[1][1];
      const lengths=tracks.map((path,i)=>{
        const [x,y]=anchors[i], [u,v]=anchors[i+1];
        const sign=x>area.width/2?1:-1;
        const edge=sign===1?area.width-5:5;
        const radius=Math.min((v-y)/2,area.width*.053);
        const turn=edge-sign*radius;
        const d=narrow ? 'M'+x+' '+y+' V'+v : y===v ?
          'M'+x+' '+y+' C'+(x+(u-x)*.35)+' '+(y-12)+' '+(u-(u-x)*.35)+' '+(v+12)+' '+u+' '+v :
          'M'+x+' '+y+' H'+turn+' Q'+edge+' '+y+' '+edge+' '+(y+radius)+' V'+(v-radius)+' Q'+edge+' '+v+' '+turn+' '+v+' H'+u+' ';
        path.setAttribute("d",d);
        path.nextElementSibling.setAttribute("d",d);
        return path.getTotalLength();
      });
      const total=lengths.reduce((sum,len,i)=>sum+len*Math.min(1,Math.max(0,position-i)),0);
      function paint(ms) {
        start ??= ms;
        const ratio=media.matches?1:Math.min(1,(ms-start)/1650);
        let distance=total*(1-Math.pow(1-ratio,3)), placed=false;
        tracks.forEach((path,i)=>{
          const len=lengths[i], n=Math.min(len,Math.max(0,distance));
          path.nextElementSibling.style.strokeDasharray=n+" "+(len+1);
          if(!placed && (distance<=len || i===tracks.length-1)){
            const a=path.getPointAtLength(Math.max(0,n-1)), b=path.getPointAtLength(Math.min(len,n+1));
            const point=path.getPointAtLength(n);
            marker.setAttribute("transform","translate("+point.x+" "+point.y+") rotate("+Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+")");
            placed=true;
          }
          distance-=len;
        });
        if(ratio<1) frame=requestAnimationFrame(paint);
      }
      cancelAnimationFrame(frame);
      paint(performance.now());
    }
    const observer=new ResizeObserver(draw);observer.observe(root);
    draw();
    return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
  },[position,lang]);
  return <section className="calendar">
    <div className="calendar-title">
      <h2>{t("Développement du jeu")}</h2>
      <div className="keyline">
        <span className="past">{t("Réalisé")}</span><span className="future">{t("Prévu")}</span>
        <span className="today">{new Intl.DateTimeFormat(lang,{day:"numeric",month:"long",year:"numeric"}).format(date)}</span>
      </div>
    </div>
    <div ref={box} className="route-map">
      <svg ref={trail} width="100%" height="100%" className="tracks" aria-hidden="true">
        {aboutRoadmap.slice(1).map(row=><g key={row.id}><path className="track"/><path className="progress-stroke"/></g>)}
      </svg>
      <svg width="100%" height="100%" className="tracks arrow-layer" aria-hidden="true">
        <g ref={cursor} className="quill"><circle r="13"/><path d="M-10 -6L11 0L-10 6L-5 0Z"/></g>
      </svg>
      <ol>{aboutRoadmap.map(({id,date:period,title,text,status},i)=>{
        const row=Math.floor(i/3),col=i%3, done=status==="done";
        return <li key={id} style={{"--row":row+1,"--col":row%2?3-col:col+1}} data-done={done}
          className={i===next?"upcoming":""}>
          <div className="pin" aria-hidden="true">{done?"✓":""}</div>
          <button type="button" onClick={()=>setPicked(i===picked?null:i)} aria-expanded={picked===i} aria-controls={"milestone-"+id}>
            <Drawing index={i}/><div><time dateTime={aboutRoadmap[i].actualDate}>{t(period)}</time>
              <h3>{t(title)}</h3></div><Icon name="chev"/>
            <span className="sr-only">{done?t("Réalisé"):t("Prévu")}</span>
          </button>
          <p id={"milestone-"+id} hidden={picked!==i}>{t(text)}</p>
        </li>;
      })}</ol>
    </div>
    <p className="caveat">{t("Les dates indiquent les objectifs du studio et peuvent évoluer.")}</p>
  </section>;
}
export default function AboutPage() {
  const { t }=usePreferences();
  const [date,setDate]=useState(()=>new Date());
  useEffect(()=>{
    const update=()=>setDate(new Date());
    const timer=setInterval(update,60000);
    window.addEventListener("focus",update);
    return ()=>{ clearInterval(timer);window.removeEventListener("focus",update); };
  },[]);
  return <article className="studio leaf">
    <div className="imprint-head">
      <div><h1>Cobalith Studio</h1>
        <p className="intro">{t("Je développe Millésime en solo, en France. J’ai créé les simulateurs de vin, de bière et de spiritueux pour tester les recettes du jeu.")}</p>
      </div>
      <Link to="/contact" className="under">{t("Écrire au studio")} <Icon name="go"/></Link>
    </div>
    <Timeline date={date}/>
  </article>;
}
