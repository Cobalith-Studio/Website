// The link is an application address, never an invitation or a session URL.
export function sillageHome(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || url.pathname !== "/") return null;
    return url.origin + "/";
  } catch {
    return null;
  }
}

export const sillage = sillageHome(import.meta.env?.VITE_SILLAGE_BOARD_URL);
