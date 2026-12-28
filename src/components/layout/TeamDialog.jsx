import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useBlocker } from "react-router-dom";
import { usePreferences } from "../grappe/Preferences";

export default function TeamDialog({ children, label, onDismiss, busy = false, onSave, errors, recordId }) {
  const ref = useRef(null);
  const previousErrors = useRef(0);
  useLayoutEffect(() => {
    const dialog = ref.current;
    const active = document.activeElement;
    const opener = active === document.body || !active?.isConnected ? null : active;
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
          const row = recordId != null && list.querySelector('[data-record="' + CSS.escape(String(recordId)) + '"] .edit-name');
          const target = row && row.getClientRects().length ? row : list.querySelector(".tool-search input");
          target?.focus({preventScroll:true});
          target?.scrollIntoView({block:"nearest",behavior:"instant"});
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
  useLayoutEffect(() => {
    // An inert form can return keyboard focus to the document during a write.
    if (!busy && ref.current?.open && document.activeElement === document.body) {
      ref.current.querySelector(".admin-button--primary, .admin-modal-actions button:not(.admin-button--danger)")?.focus({preventScroll:true});
    }
  }, [busy]);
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

export function SaveShortcut() {
  const apple = /Mac|iPad|iPhone/.test(navigator.platform);
  return <kbd className="save-shortcut" aria-hidden="true">{apple ? "⌘ S" : "Ctrl S"}</kbd>;
}

const DraftNavigation = createContext(null);

// Register before the editor mounts. A quick Back gesture just after the first
// keystroke must not race the router's asynchronous blocker registration.
export function DraftProvider({children}) {
  const locked = useRef(false);
  const blocker = useBlocker(useCallback(() => locked.current, []));
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  if (!ready) return null;
  return <DraftNavigation.Provider value={{locked, blocker}}>{children}</DraftNavigation.Provider>;
}

// Guard both explicit dismissal and a browser Back gesture within the app.
export function useDraft(form, leave, busy, attachment) {
  const { t } = usePreferences();
  const [confirm, setConfirm] = useState(false);
  const { locked, blocker } = useContext(DraftNavigation);
  const [original] = useState(() => JSON.stringify(form));
  const changed = !!attachment || original !== JSON.stringify(form);
  useLayoutEffect(() => {
    locked.current = busy || changed;
    return () => { locked.current = false; };
  }, [locked, busy, changed]);
  const pending = blocker.state === "blocked";
  useEffect(() => {
    if (pending && busy) blocker.reset();
  }, [blocker, pending, busy]);
  useLayoutEffect(() => {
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
  function resume() {
    if (pending) blocker.reset();
    setConfirm(false);
  }
  function finish() {
    locked.current = false;
    if (blocker.state === "blocked") blocker.proceed();
    else leave();
  }
  const confirmation = !busy && (confirm || pending) && <TeamDialog label={t("Modifications non enregistrées")} onDismiss={resume}>
    <div className="admin-modal admin-modal--narrow discard">
      <div className="admin-modal-head"><h2>{t("Modifications non enregistrées")}</h2></div>
      <div className="admin-modal-actions">
        <button type="button" className="admin-button admin-button--primary" onClick={resume}>{t("Continuer la saisie")}</button>
        <button type="button" className="admin-button" onClick={finish}>{t("Abandonner")}</button>
      </div>
    </div>
  </TeamDialog>;
  return {onClose, confirmation, finish};
}
