import { useId } from "react";

// Tracé du verre et du ménisque en fonction du type issu du moteur.
const palette={
 Rouge:['#360e17','#74172b','#ad3942','#9d2b37',1.08],
 Rose:['#bd5145','#eb8671','#fbd491','#f5a589',.9],
 Blanc:['#b17920','#e5b933','#fff4a8','#edd46b',.84],
 'Blanc de Noirs':['#bf8147','#eac06d','#ffefc2','#f6d79d',.87],
 'Vin Orange':['#9f411b','#d9691f','#ffc555','#f29c43',.92],
 Effervescent:['#b88531','#e3b03c','#fff692','#f8df7c',.60],
 Liquoreux:['#8e4313','#c77913','#ffce51','#f0b342',.8]
};
export function WineGlass({type}){
 const uid = useId();
 const [edge,deep,light,surface,stretch]=palette[type]||palette.Blanc;
 const bubbles=type==='Effervescent';
 const rim=bubbles?60:54,level=bubbles?68:104,top=bubbles?15:31;
 const body=bubbles?'M40 15C32 103 20 142 84 179Q100 187 116 179C180 142 168 103 160 15':'M46 31C34 94 -3 144 84 177Q100 184 116 177C203 144 166 94 154 31';
 const T=bubbles?62:68;
 return (
  <svg viewBox="0 0 200 310" focusable="false" xmlns="http://www.w3.org/2000/svg">
  <defs>
   <linearGradient id={uid + "wineFill"}><stop stopColor={`${edge}`}/><stop offset=".18" stopColor={`${deep}`}/><stop offset=".59" stopColor={`${light}`}/><stop offset=".88" stopColor={`${deep}`}/><stop offset="1" stopColor={`${edge}`}/></linearGradient>
   <linearGradient id={uid + "crystal"}><stop stopColor="#795b46" stopOpacity=".45"/><stop offset=".12" stopColor="#fff" stopOpacity=".4"/><stop offset=".24" stopColor="#fff" stopOpacity=".07"/><stop offset=".66" stopColor="#fff" stopOpacity="0"/><stop offset=".89" stopColor="#614937" stopOpacity=".21"/><stop offset=".98" stopColor="white" stopOpacity=".75"/><stop offset="1" stopColor="#6b4d38" stopOpacity=".54"/></linearGradient>
   <pattern id={uid + "scratches"} width="4.3" height="4.3" patternUnits="userSpaceOnUse"><path d="M0 4.3 4.3 0" fill="none" stroke="#3b241b" strokeWidth=".58"/></pattern>
   <clipPath id={uid + "bowl"}><path d={`${body} Z`}/></clipPath>
  </defs>
  <g fill="#452b1e" opacity=".45">{Array.from({ length: 39 }, (_, i) => <path key={i} d={`M${35+i%7*4} ${286+Math.sin(i*21)*8}l${81+Math.sin(i*11)*33} -2`} stroke="#6b4e39" strokeWidth=".5" opacity=".74"/>)}</g>
  <g stroke="#452e20" fill={"url(#" + uid + "crystal)"} strokeWidth="1.45" strokeLinejoin="round">
   <path d="M46 284q3-5 34-8 17-2 17-16v-67q-1-8-10-15h26q-10 7-10 15v67q0 14 17 16 31 3 34 8c0 11-108 11-108 0Z"/>
   <path d="M49 284q20 9 102 0m-71-3q18-1 20-9m4 0 11 8" strokeWidth=".85" fill="none"/>
   <path d="M100 185v78" stroke="white" strokeWidth="2.1"/>
  </g>
  <g transform={`translate(${100-100*stretch} 0) scale(${stretch} 1)`}>
   <path d={`${body}Z`} fill={"url(#" + uid + "crystal)"}/>
   <g clipPath={"url(#" + uid + "bowl)"}>
    <path d={`M0 ${level}h200V190H0Z`} fill={"url(#" + uid + "wineFill)"}/>
    <ellipse cx="100" cy={`${level}`} rx={`${T}`} ry="8" fill={`${surface}`} stroke={`${edge}`} strokeWidth="1.2"/>
    <path d={`M43 ${level}q30 10 92 3`} fill="none" stroke="#fff9d6" strokeWidth="1.45" opacity=".77"/>
    <path d="M17 51Q33 154 91 182H0Z M173 69Q143 160 103 184h99V67Z" fill={"url(#" + uid + "scratches)"} opacity=".83"/>
    <path d="M136 22Q178 152 114 170Q158 128 136 22" fill="#301e1a" opacity=".19"/>
    <path d={`M53 ${top+6}Q19 130 63 152Q38 108 59 ${top+6}Z`} fill="white" opacity=".70"/>
    <path d="M61 41Q43 125 67 138M148 58Q174 142 125 167" fill="none" stroke="white" strokeWidth="2.6" opacity=".7"/>
    <path d="M83 171Q111 184 138 157" stroke="#ffefc0" strokeWidth="1.5" opacity=".75" fill="none"/>
    {bubbles && Array.from({ length: 34 }, (_, i) => <circle key={i} cx={100+Math.cos(i*13.4)*(42-i*.65)} cy={70+i*2.9} r={i%4*.53+.85} fill="#ffffdf" opacity=".8"/>)}
   </g>
   <g fill="none" stroke="#452d22" strokeLinecap="round">
    <path d={`${body}`} strokeWidth="1.75"/>
    <path d={`${body}`} transform="translate(2.5 2) scale(.976 .996)" strokeWidth=".82" opacity=".83"/>
    <ellipse cx="100" cy={`${top}`} rx={`${rim}`} ry="7.5" strokeWidth="1.6"/>
    <ellipse cx="100" cy={`${top+.6}`} rx={`${rim-3}`} ry="5.6" strokeWidth=".77"/>
    <path d={`M70 ${top+5.9}q22 3.2 46 1`} stroke="white" strokeWidth="1.6"/>
   </g>
  </g></svg>
 );
}
