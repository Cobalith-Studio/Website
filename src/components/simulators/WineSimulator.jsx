import { useEffect, useRef, useState } from "react";
import { useVisitState } from "../grappe/visits";
import CustomSelect from "../ui/CustomSelect";
import { usePreferences } from "../grappe/Preferences";
import WineTree from "./WineTree";
import WaitMark from "../grappe/WaitMark";
import { createDefaultContext, getContextFields } from "../../lib/wineEngine";
import VineWorker from "./vine.worker.js?worker&inline";
import "./vine.css";

const fields = getContextFields();
export default function WineSimulator() {
  const {t}=usePreferences();
  const [showAll,setShowAll] = useVisitState("showAll", false);
  const [zoom,setZoom] = useVisitState("zoom", 100);
  const [context,change]=useVisitState("context", createDefaultContext);
  const [groupId, rememberGroup] = useVisitState("group", "");
  const [model,set]=useState(null), [busy,wait]=useState(true), [failed,fail]=useState(false);
  const task=useRef(null), group=useRef(groupId);
  useEffect(()=>{
    wait(true);fail(false);
    const worker=new VineWorker();
    task.current=worker;
    worker.onmessage=({data})=>{
      if (worker!==task.current) return;
      group.current=data.id;
      rememberGroup(data.id);
      set(data);wait(false);
    };
    worker.onerror=()=>{wait(false);fail(true)};
    worker.postMessage({context,groupId:group.current});
    return ()=>{task.current=null;worker.terminate()};
  },[context, rememberGroup]);
  return <div className="vinery">
    <div className="vine-context">
      {fields.map(field=><label key={field.key}>{t(field.label)}
        <CustomSelect value={context[field.key]} options={field.options} label={field.label}
          onChange={value=>change(current=>({...current,[field.key]:value}))}/>
      </label>)}
      <label>{t("Groupe de cépages")}
        <CustomSelect value={model?.id} label="Groupe de cépages" disabled={busy}
          onChange={groupId=>{wait(true);task.current.postMessage({groupId})}}
          options={model?.groups.map(({value,names})=>({value,label:names[0]+(names.length>1 ? " + "+(names.length-1) : "")}))||[]}
          placeholder="Chargement…"/>
      </label>
    </div>
    {busy?<div className="wait-vine" role="status"><WaitMark/>{t("Calcul des parcours…")}</div>:
      failed?<button className="under" onClick={()=>change({...context})}>{t("Réessayer")}</button>:
      model && <WineTree key={model.id} groupId={model.id} routes={model.routes} context={context}
        showAll={showAll} setShowAll={setShowAll} zoom={zoom} setZoom={setZoom}
        names={model.groups.find(g=>g.value===model.id).names}/>}
  </div>;
}
