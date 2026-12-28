import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import { usePreferences } from "../grappe/Preferences";

export default function ToolSearch({ label, placeholder, value, onChange }) {
  const { t } = usePreferences();
  const input = useRef(null);
  useEffect(() => {
    function focusSearch(event) {
      if (event.key !== "/" || event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
        document.querySelector("dialog[open], [role=listbox]") ||
        event.target.closest("input,textarea,select,[contenteditable]")) return;
      event.preventDefault();
      input.current.focus();
      input.current.select();
    }
    document.addEventListener("keydown", focusSearch);
    return () => document.removeEventListener("keydown", focusSearch);
  }, []);
  function clear() { onChange(""); input.current.focus(); }
  return <div className="tool-search">
    <Search aria-hidden="true" />
    <input ref={input} aria-label={t(label)} aria-keyshortcuts="/" value={value}
      placeholder={t(placeholder)} onChange={event => onChange(event.target.value)}
      onKeyDown={event => { if (event.key==="Escape" && value) clear(); }} />
    {value ? <button type="button" aria-label={t("Effacer la recherche")} onClick={clear}><X aria-hidden="true"/></button>
      : <kbd aria-hidden="true">/</kbd>}
  </div>;
}
