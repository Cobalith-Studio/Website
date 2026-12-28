import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePreferences } from "../grappe/Preferences";

export default function TeamDialog({ children, label, onDismiss, busy = false, onSave, errors }) {
  const ref = useRef(null);
  const previousErrors = useRef(0);
  useLayoutEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    const list = dialog.closest(".admin-shell");
    dialog.showModal();
    return () => {
      dialog.close();
      // Wait until any nested confirmation has also been removed.
      queueMicrotask(() => {
        if (opener?.isConnected && !dialog.open && !opener.closest("dialog:not([open])")) {
          opener.focus({preventScroll:true});
        } else if (list?.isConnected && !document.querySelector("dialog[open]") && document.activeElement === document.body) {
          // A saved edit can remove the last matching row from the filtered list.
          list.querySelector(".tool-search input")?.focus();
        }
      });
    };
  }, []);
  useLayoutEffect(() => {
    const count = Object.values(errors || {}).filter(Boolean).length;
    const correcting = count < previousErrors.current;
    previousErrors.current = count;
    if (!count || correcting) return;
    const field = ref.current.querySelector('[aria-invalid="true"]');
    if (!field) return;
    field.focus({preventScroll:true});
    field.scrollIntoView({block:"center", behavior:"instant"});
  }, [errors]);
  function shortcut(event) {
    if (!onSave || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "s" ||
        event.target.closest("dialog") !== ref.current) return;
    event.preventDefault();
    if (!event.repeat && !busy && !ref.current.querySelector("dialog[open]")) onSave();
  }
  return <dialog onKeyDown={shortcut} ref={ref} aria-label={label} className="admin-modal-backdrop" onCancel={event => {
    event.preventDefault();
    event.stopPropagation();
    if (!busy) onDismiss();
  }}>{children}</dialog>;
}

// Share the same exit guard for the close button, Cancel and Escape.
export function useDraft(form, leave, busy, attachment) {
  const { t } = usePreferences();
  const [confirm, setConfirm] = useState(false);
  const [original] = useState(() => JSON.stringify(form));
  const changed = !!attachment || original !== JSON.stringify(form);
  useEffect(() => {
    if (!changed && !busy) return;
    function warn(event) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed, busy]);
  function onClose() {
    if (busy) return;
    if (changed) setConfirm(true);
    else leave();
  }
  const resume = () => setConfirm(false);
  const confirmation = confirm && <TeamDialog label={t("Modifications non enregistrées")} onDismiss={resume}>
    <div className="admin-modal admin-modal--narrow discard">
      <div className="admin-modal-head"><h2>{t("Modifications non enregistrées")}</h2></div>
      <div className="admin-modal-actions">
        <button type="button" className="admin-button admin-button--primary" onClick={resume}>{t("Continuer la saisie")}</button>
        <button type="button" className="admin-button" onClick={leave}>{t("Abandonner")}</button>
      </div>
    </div>
  </TeamDialog>;
  return {onClose, confirmation};
}
