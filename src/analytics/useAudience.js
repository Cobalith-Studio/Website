import { useEffect, useMemo, useState } from "react";
import { fetchAudienceEvents } from "./analytics";
import { buildAudienceStats } from "./stats";

export function useAudience(days) {
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState({ events: [], loading: true });
  useEffect(() => {
    let current = true;
    setData({ events: [], loading: true });
    fetchAudienceEvents(days)
      .then(result => { if (current) setData(result); })
      .catch(() => { if (current) setData({ events: [], error: true }); });
    return () => { current = false; };
  }, [days, revision]);
  const stats = useMemo(() => buildAudienceStats(data.events, days), [data.events, days]);
  return { ...data, stats, refresh: () => setRevision(n => n + 1) };
}
