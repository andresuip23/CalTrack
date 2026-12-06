// Día anterior de una fecha 'YYYY-MM-DD' (local, sin UTC)
export const prevDayStr = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d - 1).toLocaleDateString('en-CA');
};

// Comidas de un tiempo + total kcal
export const slotSummary = (meals, slotId) => {
  const items = meals.filter((m) => m.slot === slotId);
  return { items, kcal: Math.round(items.reduce((s, m) => s + Number(m.calories || 0), 0)) };
};
