const DEFAULT_IDS = ['breakfast', 'lunch', 'dinner', 'snack'];

const hourOf = (createdAt) => {
  const d = createdAt?.toDate ? createdAt.toDate() : createdAt instanceof Date ? createdAt : null;
  return d ? d.getHours() + d.getMinutes() / 60 : null;
};

// Tiempo de comida más probable a la hora `now`: hora media histórica por slot (≥2 comidas),
// el más cercano en reloj de 24h. Sin datos: franjas fijas si los slots son los default; si no, el primero.
export function pickSlotByTime(slots, history, now = new Date()) {
  if (!slots.length) return undefined;
  const nowH = now.getHours() + now.getMinutes() / 60;
  let best = null;
  for (const s of slots) {
    const hs = history.filter((m) => m.slot === s.id).map((m) => hourOf(m.createdAt)).filter((h) => h !== null);
    if (hs.length < 2) continue;
    // media circular: 23:30 y 00:30 promedian 00:00, no 12:00
    const ang = (h) => (h / 24) * 2 * Math.PI;
    const sin = hs.reduce((a, h) => a + Math.sin(ang(h)), 0);
    const cos = hs.reduce((a, h) => a + Math.cos(ang(h)), 0);
    const mean = ((Math.atan2(sin, cos) / (2 * Math.PI)) * 24 + 24) % 24;
    const diff = Math.abs(mean - nowH);
    const dist = Math.min(diff, 24 - diff);
    if (!best || dist < best.dist) best = { id: s.id, dist };
  }
  if (best) return best.id;
  if (DEFAULT_IDS.every((id) => slots.some((s) => s.id === id))) {
    return nowH < 11 ? 'breakfast' : nowH < 16 ? 'lunch' : nowH < 18 ? 'snack' : 'dinner';
  }
  return slots[0].id;
}
