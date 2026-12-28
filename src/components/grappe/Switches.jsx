import { Icon } from "./Artwork";
import { usePreferences, languages } from "./Preferences";
import CustomSelect from "../ui/CustomSelect";

export default function Switches() {
  const { t, lang, skin, setTheme, setLang } = usePreferences();
  const dark = skin === "dark";
  const label = t(dark ? "Passer en mode clair" : "Passer en mode sombre");
  return <>
    <button id="theme" type="button" className="mode" title={label} aria-label={label}
      onClick={() => setTheme(dark ? "light" : "dark")}>
      <Icon key={skin} name={dark ? "sun" : "moon"} />
    </button>
    <CustomSelect centered className="lang" id="lang" label="Langue" value={lang}
      compact={lang === "zh" ? "中文" : lang.toUpperCase()} onChange={setLang}
      options={Object.entries(languages).map(([value,label])=>({ value, label }))}/>
  </>;
}
