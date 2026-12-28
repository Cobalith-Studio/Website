import { useEffect, useMemo, useState } from "react";
import { fetchAudienceEvents } from "./analytics";
import { buildAudienceStats, calendarOffset } from "./stats";

export function useAudience(days, compare = false) {
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState({ events: [], loading: true });
  useEffect(() => {
    let current = true;
    setData({ events: [], loading: true });
    const now = Date.now();
    fetchAudienceEvents(compare ? days * 2 : days, now)
      .then(result => { if (current) setData({ ...result, now }); })
      .catch(() => { if (current) setData({ events: [], error: true }); });
    return () => { current = false; };
  }, [days, revision, compare]);
  const stats = useMemo(() => buildAudienceStats(data.events, days, data.now), [data, days]);
  const previous = useMemo(() => {
    if (!compare || !data.now || data.truncated) return null;
    const prior = buildAudienceStats(data.events, days, calendarOffset(data.now, -days).getTime());
    return prior.totals.views ? prior : null;
  }, [data, days, compare]);
  return { ...data, stats, previous, refresh: () => setRevision(n => n + 1) };
}
