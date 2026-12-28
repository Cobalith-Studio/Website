// Use local calendar days throughout, including weeks with a daylight saving change.
export function calendarOffset(now, days) {
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  return date;
}

export function startOfPeriod(now, days) {
  const date = calendarOffset(now, 1 - days);
  date.setHours(0, 0, 0, 0);
  return date;
}

const dayKey = date => date.getFullYear() + "-" + date.getMonth() + "-" + date.getDate();
const valid = value => value != null && Number.isFinite(Number(value));
const group = (events, key, filter = () => true) => {
  const counts = new Map();
  events.filter(filter).forEach(event => { const value = event[key] || "Non renseigné"; counts.set(value, (counts.get(value) || 0) + 1); });
  return [...counts].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
};
const average = values => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
const percentile = (values, ratio) => { if (!values.length) return 0; const sorted = [...values].sort((a,b)=>a-b); return sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * ratio) - 1)]; };

export function buildAudienceStats(records, days = 30, now = Date.now()) {
  const start = startOfPeriod(now, days);
  const events = records.filter(event => {
    const time = Date.parse(event.occurred_at);
    return time >= start && time <= now;
  });
  const views = events.filter(event => event.event_type === "page_view");
  const ends = events.filter(event => event.event_type === "page_end");
  const sessions = new Map(), visitors = new Set(views.map(event => event.visitor_id));
  views.forEach(({session_id}) => sessions.set(session_id, (sessions.get(session_id) || 0) + 1));
  const duration = ends.filter(e => valid(e.duration_seconds)).map(e => Number(e.duration_seconds));
  const measured = ends.filter(e => typeof e.engaged === "boolean");
  const dates = Array.from({ length: days }, (_, i) => calendarOffset(start, i));
  const buckets = new Map(dates.map(date => [dayKey(date), { views: 0, visitors: new Set(), sessions: new Set() }]));
  const hours = Array.from({length: 24}, (_, hour) => ({label: String(hour).padStart(2, "0") + "h", value: 0}));
  const activity = Array.from({length: 7}, () => Array(8).fill(0));
  for (const event of views) {
    const date = new Date(event.occurred_at), hour = date.getHours();
    const day = buckets.get(dayKey(date));
    day.views++;
    day.visitors.add(event.visitor_id);
    day.sessions.add(event.session_id);
    hours[hour].value++;
    activity[(date.getDay() + 6) % 7][Math.floor(hour / 3)]++;
  }
  const daily = dates.map(date => {
    const day = buckets.get(dayKey(date));
    return { date: date.getTime(), views: day.views, visitors: day.visitors.size, sessions: day.sessions.size };
  });
  const vitals = name => events.filter(event => event.event_type === "web_vital" && event.metric_name === name && valid(event.metric_value)).map(event => Number(event.metric_value));
  const lcp = vitals("LCP"), cls = vitals("CLS");
  const depth = ends.filter(e => valid(e.scroll_depth));
  const scroll = ["0–24", "25–49", "50–74", "75–100"].map((label, index) => ({
    label: label + " %", value: depth.filter(e => Math.min(3, Math.floor(e.scroll_depth / 25)) === index).length
  }));
  const sources = group(views, "referrer_source", event => event.is_session_start);
  const entries = group(views.filter(event => event.is_session_start), "path");
  const campaigns = group(views, "utm_campaign", event => Boolean(event.utm_campaign));
  return {
    totals: {
      views: views.length, visitors: visitors.size, sessions: sessions.size,
      pagesPerSession: sessions.size ? views.length / sessions.size : 0,
      avgDuration: average(duration),
      engagement: measured.length ? measured.filter(event => event.engaged).length / measured.length * 100 : 0,
      bounce: sessions.size ? [...sessions.values()].filter(count => count === 1).length / sessions.size * 100 : 0
    },
    daily, sources, entries, campaigns, referrers: group(views, "referrer_source"), pages: group(views, "path"),
    devices: group(views, "device_type"), browsers: group(views, "browser"), systems: group(views, "os"),
    viewports: group(views, "viewport"), languages: group(views, "language"), timezones: group(views, "timezone"),
    connections: group(views, "connection"),
    scroll, hours, activity,
    counts: { duration: duration.length, engagement: measured.length, lcp: lcp.length, cls: cls.length },
    vitals: { lcp: percentile(lcp, .75), cls: percentile(cls, .75) },
    live: new Set(views.filter(event => now - new Date(event.occurred_at).getTime() <= 30 * 60000).map(event => event.session_id)).size
  };
}
