import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { usePreferences } from "../grappe/Preferences";

const pad = n => String(n).padStart(2, "0");
// Keep the local date and the existing storage format, including across DST changes.
function iso(d) {
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
}

function Calendar({ selected, dismiss, choose }) {
  const { t, lang } = usePreferences();
  const panel = useRef(null);
  const dayRef = useRef(null);
  const [cursor, setCursor] = useState(selected || new Date());
  const year = cursor.getFullYear(), month = cursor.getMonth();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const today = iso(new Date());
  useLayoutEffect(() => {
    const element = panel.current;
    element.showModal();
    dayRef.current.focus();
    return () => element.close();
  }, []);
  useLayoutEffect(() => {
    if (document.activeElement?.closest(".date-days")) dayRef.current?.focus();
  }, [cursor]);
  function moveMonth(by) {
    const end = new Date(year, month + by + 1, 0).getDate();
    setCursor(new Date(year, month + by, Math.min(end, cursor.getDate())));
  }
  function navigate(event) {
    const steps = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7 };
    if (Object.hasOwn(steps, event.key)) {
      setCursor(new Date(year, month, cursor.getDate() + steps[event.key]));
    } else if (event.key === "PageUp" || event.key === "PageDown") {
      moveMonth(event.key === "PageUp" ? -1 : 1);
    } else return;
    event.preventDefault();
  }
  return <dialog ref={panel} className="date-picker" aria-label={t("Choisir une date")}
    onCancel={e=>{ e.stopPropagation(); e.preventDefault(); dismiss(); }}>
    <div className="date-nav">
      <button type="button" aria-label={t("Mois précédent")} onClick={()=>moveMonth(-1)}><ChevronLeft size={17}/></button>
      <strong aria-live="polite">{cursor.toLocaleDateString(lang,{ month:"long",year:"numeric" })}</strong>
      <button type="button" aria-label={t("Mois suivant")} onClick={()=>moveMonth(1)}><ChevronRight size={17}/></button>
    </div>
    <div className="date-days" onKeyDown={navigate}>
      {Array.from({length:7},(_,i)=><span key={i} aria-hidden="true">
        {new Date(2024,0,i+1).toLocaleDateString(lang,{ weekday:"narrow" })}</span>)}
      {Array.from({length:count},(_,i)=>{
        const date = new Date(year,month,i+1), key = iso(date), active = i+1===cursor.getDate();
        return <button key={i} type="button" style={i===0?{ gridColumnStart:offset+1 }:undefined}
          tabIndex={active?0:-1} ref={active?dayRef:null} aria-current={key===today?"date":undefined}
          aria-label={date.toLocaleDateString(lang,{dateStyle:"full"})}
          aria-pressed={!!selected && iso(selected)===key} onClick={()=>choose(key)}>{i+1}</button>;
      })}
    </div>
    <div className="date-nav">
      <button type="button" onClick={()=>choose("")}>{t("Effacer")}</button>
      <button type="button" onClick={()=>choose(today)}>{t("Aujourd’hui")}</button>
      <button type="button" onClick={dismiss}>{t("Annuler")}</button>
    </div>
  </dialog>;
}

export default function KanbanDatePicker({ value, onChange }) {
  const { t, lang } = usePreferences();
  const [opened, setOpened] = useState(false);
  const trigger = useRef(null);
  const date = value ? new Date(value + "T12:00:00") : null;
  const valid = date && !Number.isNaN(date.getTime()) ? date : null;
  function dismiss() {
    setOpened(false);
    requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}));
  }
  return <>
    <button className="date-trigger" type="button" aria-haspopup="dialog" ref={trigger} onClick={()=>setOpened(true)}>
      {valid ? valid.toLocaleDateString(lang,{dateStyle:"short"}) : t("Choisir une date")}
      <CalendarDays size={15}/>
    </button>
    {opened && createPortal(<Calendar selected={valid} dismiss={dismiss} choose={next=>{ onChange(next); dismiss(); }}/>,
      trigger.current.closest("dialog[open],.office"))}
  </>;
}
