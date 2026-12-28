import { plural } from "./plural";
import { createContext, useContext, useEffect, useLayoutEffect, useState } from "react";
import messages from "./messages.json";

const Preferences = createContext(null);
export const usePreferences = () => useContext(Preferences);
export const languages = { fr: "Français", en: "English", ru: "Русский", zh: "中文", de: "Deutsch", es: "Español" };
export const themes = { dark: "Sombre", light: "Clair", system: "Système" };

function useChoice(name, options, fallback) {
  const key = "cobalith." + name;
  const [value, setValue] = useState(() => {
    try {
      const choice = localStorage.getItem(key);
      if (Object.hasOwn(options, choice)) return choice;
    } catch { /* Private browsing may disable storage. */ }
    return fallback;
  });

  function change(choice) {
    setValue(choice);
    try { localStorage.setItem(key, choice); } catch { /* Keep the in-memory choice. */ }
  }
  return [value, change];
}

export function PreferencesProvider({ children, team = false }) {
  const [theme, setTheme] = useChoice("theme", themes, "system");
  const [preferred, setLang] = useChoice("lang", languages, "fr");
  const lang = preferred;
  const [dark, setDark] = useState(() => matchMedia("(prefers-color-scheme: dark)").matches);
  useEffect(() => {
    const query = matchMedia("(prefers-color-scheme: dark)");
    const update = () => setDark(query.matches);
    query.addEventListener("change", update);
    update();
    return () => query.removeEventListener("change", update);
  }, []);

  useLayoutEffect(() => {
    const html = document.documentElement;
    const previous = html.lang;
    html.lang = lang;
    return () => { html.lang = previous; };
  }, [lang]);

  const skin = theme === "system" ? (dark ? "dark" : "light") : theme;
  const index = ["en", "ru", "zh", "fr", "de", "es"].indexOf(lang);
  const t = (text) => {
    if (typeof text !== "string") return text;
    const value = messages[text]?.[index];
    if (value) return value;
    return text.split(/( \/ | \+ |, | · | → |[()])/).map(part => messages[part]?.[index] ?? part).join("");
  };
  const euros = new Intl.NumberFormat(lang,{style:"currency",currency:"EUR"});
  const formatCurrency = value => euros.format(Number(value)||0);
  const quantity = (key, value) => plural(lang, key, value);
  return (
    <Preferences.Provider value={{ skin, setTheme, lang, setLang, t, quantity, formatCurrency }}>
      <div className={team ? "office" : "grappe"} lang={lang} data-skin={skin}>{children}</div>
    </Preferences.Provider>
  );
}
