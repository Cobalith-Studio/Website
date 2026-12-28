import basket from "../../src/components/grappe/plates/basket.webp";
import press from "../../src/components/grappe/plates/press.webp";
import oak from "../../src/components/grappe/plates/oak.webp";
import {buildAudienceStats,startOfPeriod} from "../../src/analytics/stats.js";

const plates = { basket, press, oak };
const rows=[
['Panier de vendange','Harvest basket','Tools & Equipment','Vendanges','done',0,'basket'],
['Sécateur','Pruning shears','Tools & Equipment','Vendanges','missing',0],
['Caisse de raisin','Grape crate','Storage & Logistics','Vendanges','temporary',0],
['Hotte','Picking hod','Tools & Equipment','Vendanges','missing',1],
['Presse à panier','Basket press','Wine Stations','Chai','done',0,'press'],
['Fût de chêne','Oak barrel','Wine Stations','Chai','done',0,'oak'],
['Cuve inox','Steel tank','Wine Stations','Chai','missing',0],
['Fouloir','Crusher','Wine Stations','Chai','temporary',1],
['Pompe à vin','Wine pump','Wine Stations','Chai','missing',2],
['Piquet de vigne','Vine post','Environment','Vignes','done',0],
['Fil de palissage','Trellis wire','Environment','Vignes','temporary',1],
['Rang de vigne','Vine row','Environment','Vignes','done',1],
['Cabane de parcelle','Vineyard hut','Environment','Vignes','missing',2],
['Thermomètre','Thermometer','Tools & Equipment','Chai','missing',1],
['Tire-bouchon','Corkscrew','Tools & Equipment','Cave','done',2]
]
export const data={
admin_preferences:[{id:'default',targetPhase:'vertical_slice'}],
assets:rows.map(([name_fr,name_en,category,subcategory,status,m,icon],i)=>({id:'asset-'+i,name_fr,name_en,category,subcategory,status,milestone:['vertical_slice','demo','release'][m],icon_name:plates[icon]||'',icon_path:'',pack_name:'',pack_url:'',notes:''})),
budget_entries:[['Hébergement',24,'infrastructure','paid'],['Textures de la cave',39.9,'assets_graphics','planned'],['Bruits du pressoir',18,'audio_music','planned'],['Licence de modélisation',69,'software_license','paid'],['Ambiances du village',30,'audio_music','cancelled']].map(([label,amount,category,status],i)=>({id:'b'+i,label,amount,category,status,type:'expense',date:['2026-12-01','2026-12-30','2026-12-31','2026-12-02','2026-11-15'][i],vendor:'',notes:''})),
kanban_cards:['Régler la hauteur des rangs','Ajouter le son de la presse','Relire les noms de cépages','Tester le pressurage direct','Contrôler le coût des fûts','Modéliser le panier'].map((title,i)=>({id:'task-'+i,title,column:['todo','todo','in_progress','review','review','done'][i],priority:['important','normal','normal','urgent','low','normal'][i],tag:'ui',order:i,checklist:[],description:['Vérifier la hauteur du fil sur la parcelle en pente.','Synchroniser le son avec la descente du plateau.','Comparer les deux langues.','Contrôler la robe du pinot noir.','Recouper le prix unitaire avec le devis.','Tester le panier dans la main du personnage.'][i],updated_at:'2026-12-19'})),
notes:[],kanban_settings:[{id:'default'}]}
// Deterministic simulated visits. Both interfaces are fed the same rows.
export const events = [];
const now = Date.now();
let seed = 375;
function sample() { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296 }
const take = list => list[Math.floor(sample()*list.length)];
for (let d=0; d<180; d++) {
  const date = new Date(now);
  date.setDate(date.getDate()-d);
  const visitors = Math.round((9 + 3.2*Math.sin((d+2)*.75) + 2.8*Math.sin(d*.31) + sample()*7 + (d%14===5?9:0))*(d<30?1:.75));
  for (let k=0; k<visitors; k++) {
    const clock = new Date(date);
    clock.setHours(take([1,7,9,10,11,12,12,13,14,16,16,17,18,18,19,19,20,20,20,20,21,21,22,23]),Math.floor(sample()*60),0,0);
    if (!d && k < 2) clock.setTime(now-(k+1)*600000);
    const device = take(['ordinateur','ordinateur','ordinateur','ordinateur','ordinateur','mobile','mobile','mobile','tablette']);
    const os = device==='ordinateur'?take(['Windows','Windows','Windows','macOS','Linux']):take(['Android','iOS']);
    const source = take(['direct','direct','direct','google.fr','google.fr','discord.com','youtube.com','store.steampowered.com']);
    const meta={session_id:'s'+d+'-'+k,visitor_id:'v'+Math.floor(sample()*760),device_type:device,
      os,viewport:device==='ordinateur'?take(['1025–1440','1441–1920','1441–1920','1441–1920','>1920']):device==='mobile'?take(['≤375','376–430','376–430','376–430','431–768']):'769–1024',
      browser:os==='iOS'?'Safari':take(['Chrome','Chrome','Chrome','Firefox','Edge']),language:take(['fr-FR','fr-FR','fr-FR','fr-BE','en-US','en-GB','de-DE']),
      timezone:take(['Europe/Paris','Europe/Paris','Europe/Paris','Europe/Brussels','Europe/London','America/Montreal']),
      connection:take(['4g','4g','3g',null]),utm_campaign:source==='discord.com'?'journal-du-studio':source==='youtube.com'?'vendanges':null};
    const count=take([1,1,1,2,2,2,3,3,4]);
    for (let j=0;j<count;j++){
      const path=take(j?['/le-jeu','/simulateur','/simulateur/vin/concevoir','/simulateur/vin/concevoir','/simulateur/vin','/simulateur/vin/trouver','/contact','/a-propos']:['/','/','/','/','/le-jeu','/le-jeu','/simulateur','/simulateur/vin/concevoir']);
      const view={...meta,occurred_at:clock.toISOString(),path,referrer_source:j?'interne':source,event_type:'page_view',is_session_start:j===0};
      events.push(view);
      const duration_seconds=Math.round(3+sample()**2*133),scroll_depth=Math.round(100*sample()**.7);
      if(sample()<.13)events.push({...view,event_type:'web_vital',metric_name:'LCP',metric_value:Math.round(600+sample()*1650)},{...view,event_type:'web_vital',metric_name:'CLS',metric_value:sample()*.08});
      clock.setSeconds(clock.getSeconds()+duration_seconds);
      events.push({...view,event_type:'page_end',occurred_at:clock.toISOString(),duration_seconds,scroll_depth,engaged:duration_seconds>=15||scroll_depth>=70});
    }
  }
}

export const audience = buildAudienceStats(events.filter(row=>Date.parse(row.occurred_at)>=startOfPeriod(now,7)),7,now);
