// The arrow tracks elapsed time, independently of editorial completion flags.
export function calendarPosition(steps, today) {
  const ticks = steps.map(item => Date.parse(item.actualDate + "T00:00:00Z"));
  const time = Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());
  const end = ticks.findIndex(tick => tick > time);
  if (end === -1) return Math.max(0, ticks.length-1);
  if (!end) return 0;
  return end - 1 + (time - ticks[end-1]) / (ticks[end] - ticks[end-1]);
}
