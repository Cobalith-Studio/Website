// The link is an application address, never an invitation or a session URL.
export function sillageHome(value) {
  try {
    if (typeof value !== "string" || !/^https:\/\/[^\s/?#@\\]+\/?$/i.test(value)) return null;
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || url.pathname !== "/") return null;
    return url.origin + "/";
  } catch {
    return null;
  }
}

export async function loadSillage(fetchRecord) {
  try {
    const response = await fetchRecord("team_links", "sillage");
    return response.ok ? sillageHome(response.record?.url) : null;
  } catch {
    // Keep the historical board available even if the private link cannot be loaded.
    return null;
  }
}
