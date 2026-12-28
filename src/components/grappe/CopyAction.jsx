import { useEffect, useRef, useState } from "react";
import { usePreferences } from "./Preferences";

export default function CopyAction({ value, label, confirmation }) {
  const { t } = usePreferences();
  const [copied, setCopied] = useState(false);
  const manual = useRef(null);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2400);
    } catch {
      const dialog = manual.current;
      if (!dialog) return;
      dialog.showModal();
      dialog.querySelector("input").select();
    }
  }

  return <div className="copy-action">
    <button className={copied ? "copied" : undefined} type="button" onClick={copy} title={t(copied ? confirmation : label)}>
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
        {copied ? <path d="m4 12 5 5L20 6"/> :
          <><rect x="8" y="8" width="12" height="13" rx="1.5"/><path d="M15 5V3H4v13h1"/></>}
      </svg>
      <span role="status">{t(copied ? confirmation : label)}</span>
    </button>
    <dialog ref={manual} aria-label={t(label)}>
      <label>{t("Sélectionnez et copiez le texte")}
        <input readOnly value={value} onFocus={event => event.target.select()} />
      </label>
      <button type="button" onClick={() => manual.current.close()}>{t("Fermer")}</button>
    </dialog>
  </div>;
}
