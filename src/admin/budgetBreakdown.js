// Summarise the visible ledger only. The project totals above the filters stay independent.
export function budgetBreakdown(entries, filter) {
  const active = entries.filter(row => row.status !== "cancelled");
  const income = filter === "income" || (active.length > 0 && active.every(row => row.type === "income"));
  const amounts = new Map();
  let total = 0;
  for (const row of active) {
    if (row.type !== (income ? "income" : "expense")) continue;
    const amount = Math.round(Number(row.amount || 0) * 100);
    if (!Number.isFinite(amount)) continue;
    amounts.set(row.category, (amounts.get(row.category) || 0) + amount);
    total += amount;
  }
  return {
    income,
    total: total / 100,
    byCategory: [...amounts.entries()].sort((a,b) => b[1] - a[1]).map(([category, cents]) => ({
      category, amount:cents / 100, share:total ? cents / total : 0
    }))
  };
}
