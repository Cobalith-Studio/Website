import { createContext, useContext, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const Visit = createContext(null);

// A fragment pasted into the address bar may not have a router-generated key.
// Keep these visits separate, including recipes with different parameters.
export function useVisitKey() {
  const { key, pathname, search } = useLocation();
  return key === "default" ? pathname + search : key;
}

// Bounded to this public layout and this tab. Never put search results in a URL
// or persistent storage. A new visit to the same route starts afresh.
export function VisitProvider({ children }) {
  const key = useVisitKey();
  const recent = useRef(new Map());
  const entry = recent.current.get(key) ?? new Map();
  useLayoutEffect(() => {
    const cache = recent.current;
    cache.delete(key);
    cache.set(key, entry);
    if (cache.size > 12) cache.delete(cache.keys().next().value);
  }, [key, entry]);
  return <Visit.Provider value={entry}>{children}</Visit.Provider>;
}

export function useVisitState(name, initial) {
  const visit = useContext(Visit);
  const [value, set] = useState(visit.has(name) ? visit.get(name) : initial);
  useLayoutEffect(() => { visit.set(name, value); }, [visit, name, value]);
  return [value, set];
}

export function useVisitScroll(content) {
  const visit = useContext(Visit);
  const action = useNavigationType();
  const { key } = useLocation();

  useLayoutEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    return () => { history.scrollRestoration = previous; };
  }, []);

  useLayoutEffect(() => {
    const main = content.current;
    const saved = action === "POP" && visit.get("position");
    let observer;
    function restore() {
      const anchor = saved.href && [...main.querySelectorAll("a[href]")].find(a => a.href === saved.href && a.getClientRects().length);
      window.scrollTo({ top: saved.y, behavior: "instant" });
      if (anchor) {
        anchor.focus({ preventScroll: true });
        anchor.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
      }
      return !saved.href || !!anchor;
    }
    function stop() { observer?.disconnect(); }
    if (key !== "default" || saved) main.focus({ preventScroll: true });
    if (!saved) window.scrollTo({ top: 0, behavior: "instant" });
    else if (!restore()) {
      // The tree is rebuilt by a worker. Wait for the selected bottle to exist.
      observer = new MutationObserver(() => { if (restore()) stop(); });
      observer.observe(main, { childList: true, subtree: true });
    }
    const timer = observer && setTimeout(stop, 8000);
    let href;
    function remember(event) {
      const link = event.target.closest('a[href^="#/"]');
      if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) href = link.href;
    }
    main.addEventListener("click", remember, true);
    const interrupts = ["pointerdown", "keydown", "wheel"];
    if (observer) interrupts.forEach(type => window.addEventListener(type, stop, { once: true }));
    return () => {
      clearTimeout(timer);
      stop();
      interrupts.forEach(type => window.removeEventListener(type, stop));
      main.removeEventListener("click", remember, true);
      visit.set("position", { y: window.scrollY, href });
    };
  }, [visit, key, action, content]);
}
