import { useLocation, useSearchParams } from "react-router-dom";

// Only known filter values go in a shareable address. Free text stays in the navigation state.
export function useToolView() {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const query = typeof state?.query === "string" ? state.query : "";
  function option(name, choices, fallback = choices[0]) {
    const value = params.get(name);
    return choices.includes(value) ? value : fallback;
  }
  function update(patch, text = query) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, {replace:true, preventScrollReset:true, state:{query:text}});
  }
  return { params, option, update, query, setQuery: text => update({}, text) };
}
