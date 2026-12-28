import test from "node:test";
import assert from "node:assert/strict";
import { buildAudienceStats, startOfPeriod, calendarOffset } from "../src/analytics/stats.js";

const now = new Date("2026-09-25T12:00:00Z").getTime();
const at = minutes => new Date(now - minutes * 60000).toISOString();
const base = { device_type:"ordinateur", browser:"Chrome", os:"Windows", viewport:"1025–1440", language:"fr-FR", timezone:"Europe/Paris", connection:"4g", referrer_source:"direct" };
const events = [
  { ...base, event_type:"page_view", occurred_at:at(10), visitor_id:"v1", session_id:"s1", path:"/", is_session_start:true },
  { ...base, event_type:"page_view", occurred_at:at(9), visitor_id:"v1", session_id:"s1", path:"/le-jeu" },
  { ...base, event_type:"page_end", occurred_at:at(8), visitor_id:"v1", session_id:"s1", path:"/le-jeu", duration_seconds:40, scroll_depth:80, engaged:true },
  { ...base, event_type:"page_view", occurred_at:at(7), visitor_id:"v2", session_id:"s2", path:"/", is_session_start:true, device_type:"mobile", browser:"Safari", os:"iOS" },
  { ...base, event_type:"page_end", occurred_at:at(6), visitor_id:"v2", session_id:"s2", path:"/", duration_seconds:5, scroll_depth:10, engaged:false },
  { ...base, event_type:"web_vital", occurred_at:at(5), visitor_id:"v1", session_id:"s1", path:"/", metric_name:"LCP", metric_value:1800 }
];

test("computes audience totals and distributions", () => {
  const stats = buildAudienceStats(events, 7, now);
  assert.deepEqual(stats.totals, { views:3, visitors:2, sessions:2, pagesPerSession:1.5, avgDuration:22.5, engagement:50, bounce:50 });
  assert.deepEqual(stats.pages.slice(0,2), [{label:"/",value:2},{label:"/le-jeu",value:1}]);
  assert.equal(stats.devices.find(item=>item.label==="mobile").value,1);
  assert.equal(stats.vitals.lcp,1800);
  assert.equal(stats.live,2);
});

test("daily views and totals use the same local boundaries even when the clock changes", () => {
  const end = new Date(2026, 2, 30, 11, 45).getTime();
  const start = startOfPeriod(end, 3).getTime();
  assert.equal(start, new Date(2026, 2, 28).getTime());
  const times = [start - 1, start, new Date(2026, 2, 29, 23, 55).getTime(), end, end + 1];
  const result = buildAudienceStats(times.map(time => ({...events[0], occurred_at:new Date(time).toISOString()})), 3, end);
  assert.deepEqual(result.daily.map(d => d.views), [1,1,1]);
  assert.equal(result.totals.views,3);
  assert.equal(result.daily.reduce((sum,d) => sum + d.views,0),result.totals.views);
  assert.equal(result.live,1);
  assert.equal(result.activity[0][3],1);
  assert.equal(result.activity.flat().reduce((s,n) => s+n,0),3);
  assert.equal(result.hours[23].value,1);
});

test("period comparison stops at the same local time, before the current window", () => {
  const end = new Date(2026, 9, 28, 12, 30);
  const prior = calendarOffset(end, -7);
  assert.equal(prior.getTime(),new Date(2026, 9, 21, 12, 30).getTime());
  const rows = [prior, new Date(+prior+1000), startOfPeriod(end,7)].map(date=>({...events[0], occurred_at:date.toISOString()}));
  assert.equal(buildAudienceStats(rows,7,+end).totals.views,1);
  assert.equal(buildAudienceStats(rows,7,+prior).totals.views,1);
});

test("entry sources exclude internal navigation, and the full distribution remains available", () => {
  const rows = [events[0], {...events[1], referrer_source:"interne"}, events[3]];
  const result = buildAudienceStats(rows,7,now);
  assert.deepEqual(result.sources,[{label:"direct",value:2}]);
  assert.deepEqual(result.referrers,[{label:"direct",value:2},{label:"interne",value:1}]);
  assert.equal(result.daily.at(-1).visitors,2);
  assert.equal(result.daily.at(-1).sessions,2);
});

test("missing measures are not counted as zero and each depth has one bin", () => {
  const ends = [0,24,25,49,50,74,75,100,null].map(scroll_depth=>({...events[2],scroll_depth,duration_seconds:null,engaged:null}));
  const cls = {...events[5], metric_name:"CLS",metric_value:0};
  const result = buildAudienceStats([...ends,cls,...[1,2,3,4].map(metric_value=>({...events[5],metric_value}))],7,now);
  assert.deepEqual(result.scroll.map(d=>d.value),[2,2,2,2]);
  assert.deepEqual(result.counts,{duration:0,engagement:0,lcp:4,cls:1});
  assert.equal(result.vitals.lcp,3);
  assert.equal(result.vitals.cls,0);
});
