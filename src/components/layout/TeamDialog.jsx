import { useLayoutEffect, useRef } from "react";

export default function TeamDialog({ children, label, onDismiss, busy = false }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} aria-label={label} className="admin-modal-backdrop" onCancel={event => {
    event.preventDefault();
    event.stopPropagation();
    if (!busy) onDismiss();
  }}>{children}</dialog>;
}
