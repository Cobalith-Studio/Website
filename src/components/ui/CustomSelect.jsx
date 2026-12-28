import { Children, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePreferences } from "../grappe/Preferences";
import { Icon } from "../grappe/Artwork";
import "./choice.css";

export function Choice({ children, value, onChange, ...props }) {
  const options = Children.toArray(children).map(child => ({
    value: child.props.value ?? child.props.children, label: Children.toArray(child.props.children).join("")
  }));
  return <CustomSelect {...props} options={options} value={value}
    onChange={next => onChange({target:{ value:String(next) }})} />;
}

export default function CustomSelect({ value, onChange, options, placeholder, label, disabled = false,
  className = "", centered = false, compact, id, "aria-label": accessibleName, "aria-invalid": invalid, "data-field": field }) {
  const { t, lang } = usePreferences();
  const button = useRef(null), list = useRef(null), search = useRef({ text:"", at:0 });
  const uid = useId();
  const [active, setActive] = useState(-1);
  const [box, setBox] = useState({});
  const selected = options.findIndex(item => String(item.value) === String(value));
  const open = active >= 0;
  const text = i => t(String(options[i]?.label ?? placeholder ?? ""));
  const name = accessibleName || label || placeholder;
  function show() { if (options.length) setActive(Math.max(0, selected)); }
  function choose(i) {
    if (!options[i]) return;
    setActive(-1);
    button.current.focus({preventScroll:true});
    onChange(options[i].value);
  }
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const area = button.current.getBoundingClientRect();
      const bounds = window.visualViewport;
      const left = bounds?.offsetLeft || 0, top = bounds?.offsetTop || 0;
      const right = left + (bounds?.width || document.documentElement.clientWidth);
      const bottom = top + (bounds?.height || window.innerHeight);
      const edge = Math.min(right-area.left-area.width/2, area.left+area.width/2-left);
      const width = Math.min(right-left-20, centered ? Math.min(146, Math.max(116,2*edge-20)) : Math.max(212,area.width));
      const x = centered ? area.left + (area.width-width)/2 : area.left;
      const below = bottom-area.bottom-16, above = area.top-top-16;
      const up = below < Math.min(256, options.length*41+12) && above>below;
      setBox({ width, left:Math.min(right-10-width,Math.max(left+10,x)), maxHeight:Math.max(58,Math.min(338,up?above:below)),
        top:up?area.top-6:area.bottom+6, transform:up?"translateY(-100%)":"none" });
    };
    const close = e => {
      if (!button.current?.contains(e.target) && !list.current?.contains(e.target)) setActive(-1);
    };
    const scroll = e => {
      if (!button.current || list.current?.contains(e.target)) return;
      const area = button.current.getBoundingClientRect();
      if (area.bottom <= 0 || area.top >= innerHeight) setActive(-1);
      else place();
    };
    place();
    document.addEventListener("pointerdown",close,true);
    document.addEventListener("focusin",close,true);
    window.addEventListener("resize",place);
    window.addEventListener("scroll",scroll,true);
    window.visualViewport?.addEventListener("resize",place);
    return () => {
      document.removeEventListener("pointerdown",close,true);
      document.removeEventListener("focusin",close,true);
      window.removeEventListener("resize",place);
      window.removeEventListener("scroll",scroll,true);
      window.visualViewport?.removeEventListener("resize",place);
    };
  },[open,centered,options.length]);
  useLayoutEffect(() => {
    const menu=list.current, row=menu?.children[active];
    if(!row) return;
    if(row.offsetTop < menu.scrollTop) menu.scrollTop=row.offsetTop;
    else if(row.offsetTop+row.offsetHeight>menu.scrollTop+menu.clientHeight)
      menu.scrollTop=row.offsetTop+row.offsetHeight-menu.clientHeight;
  },[active,box]);
  useEffect(()=>{setActive(-1)},[lang]);
  function keydown(e) {
    if (e.key==="Tab") {setActive(-1);return;}
    if (e.key==="Escape" && open) {e.stopPropagation();e.preventDefault();setActive(-1);return;}
    if (e.ctrlKey || e.metaKey || !options.length) return;
    const index=open?active:Math.max(0,selected);
    if(["Enter"," "].includes(e.key)) open?choose(index):show();
    else if(e.key==="ArrowDown") setActive(Math.min(options.length-1, index+Number(open)));
    else if(e.key==="ArrowUp") setActive(Math.max(0,index-Number(open)));
    else if(e.key==="Home") setActive(0);
    else if(e.key==="End") setActive(options.length-1);
    else if(e.key.length===1) {
      const now=Date.now(), norm=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
      const query=(now-search.current.at>700?"":search.current.text)+norm(e.key);
      search.current={text:query,at:now};
      const found=options.findIndex((_,i)=>norm(text(i)).startsWith(query));
      if(found!==-1) setActive(found);
    } else return;
    e.preventDefault();
  }
  const host=button.current?.closest("dialog[open],.grappe,.office");
  return <>
    <button id={id} type="button" className={"choice "+className} data-field={field} disabled={disabled || !options.length}
      ref={button} role="combobox" aria-invalid={invalid} aria-label={name?t(name):undefined} aria-expanded={open}
      aria-haspopup="listbox" aria-controls={open?uid:undefined} aria-activedescendant={open?uid+"-"+active:undefined}
      onKeyDown={keydown} onClick={()=>open?setActive(-1):show()}>
      <b>{options[selected]?.dot && <i aria-hidden="true" className="choice-dot" style={{background:options[selected].dot}}/>}{compact || text(selected)}</b><Icon name="chev" />
    </button>
    {open && host && createPortal(<div role="listbox" ref={list} className="choice-menu" id={uid}
      aria-label={t(name || text(selected))} style={box} onMouseDown={e=>e.preventDefault()}>
      {options.map((item,i)=><div id={uid+"-"+i} key={i} role="option" aria-selected={i===selected}
        data-active={active===i} onClick={()=>choose(i)}>{item.dot && <i aria-hidden="true" className="choice-dot" style={{background:item.dot}}/>}{text(i)}</div>)}
    </div>,host)}
  </>;
}
