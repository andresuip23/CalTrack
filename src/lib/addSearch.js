import { MAX_NAME, MAX_KCAL, MAX_MACRO } from './limits.js';

// Minúsculas y sin acentos
export const normalize = (s) =>
  String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export const filterByName = (items, q) => {
  const n = normalize(q);
  return n ? items.filter((i) => normalize(i.name).includes(n)) : items;
};

// Solo dígitos: kcal rápidas. null si no es número o fuera de 1..MAX_KCAL
export const parseQuickKcal = (q) => {
  const t = String(q ?? '').trim();
  if (!/^\d+$/.test(t)) return null;
  const n = Number(t);
  return n >= 1 && n <= MAX_KCAL ? n : null;
};

const r1 = (n) => Math.round(n * 10) / 10;

// Multiplica una comida; null si algún valor pasa los límites. factor 1 = sin sufijo
export const scalePortion = (meal, factor) => {
  const calories = Math.round(Number(meal.calories || 0) * factor);
  const [protein, carbs, fats] = [meal.protein, meal.carbs, meal.fats].map((v) => r1(Number(v || 0) * factor));
  if (calories > MAX_KCAL || [protein, carbs, fats].some((n) => n > MAX_MACRO)) return null;
  const suffix = factor === 1 ? '' : ` ×${factor}`;
  return { name: String(meal.name).slice(0, MAX_NAME - suffix.length) + suffix, calories, protein, carbs, fats };
};
