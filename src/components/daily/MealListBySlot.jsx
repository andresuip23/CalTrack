import React, { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { MAX_NAME, MAX_KCAL, MAX_MACRO } from './MealForm';

const fmt = (n) => Math.round(Number(n || 0) * 10) / 10;

const r1 = (n) => Math.round(n * 10) / 10;

function MealEditForm({ meal, slots, onDone }) {
  const { updateMeal } = useApp();
  const [f, setF] = useState({
    name: meal.name ?? '',
    calories: String(meal.calories ?? ''),
    protein: String(meal.protein ?? ''),
    carbs: String(meal.carbs ?? ''),
    fats: String(meal.fats ?? ''),
    slot: slots.some((s) => s.id === meal.slot) ? meal.slot : slots[0]?.id,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const name = f.name.trim();
    const [kcal, prot, carb, fat] = [f.calories, f.protein || 0, f.carbs || 0, f.fats || 0].map(Number);
    if (!name || f.calories === '') return setError('Escribe el nombre y las calorías.');
    if (name.length > MAX_NAME) return setError(`El nombre es muy largo (máximo ${MAX_NAME} caracteres).`);
    if (![kcal, prot, carb, fat].every(Number.isFinite)) return setError('Revisa los números: hay un valor que no es válido.');
    if ([kcal, prot, carb, fat].some((n) => n < 0)) return setError('Los valores no pueden ser negativos.');
    if (kcal > MAX_KCAL || [prot, carb, fat].some((n) => n > MAX_MACRO)) {
      return setError(`Valor demasiado alto (máximo ${MAX_KCAL} kcal y ${MAX_MACRO} g por macro).`);
    }
    setSaving(true);
    try {
      await updateMeal(meal.id, {
        name,
        calories: Math.round(kcal),
        protein: r1(prot),
        carbs: r1(carb),
        fats: r1(fat),
        slot: f.slot,
      });
      onDone();
    } catch (err) {
      console.error('Error al editar la comida:', err);
      setError('No se pudo guardar los cambios. Inténtalo de nuevo.');
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
      <Input type="text" maxLength={MAX_NAME} value={f.name} onChange={set('name')} className="w-full" />
      <div className="grid grid-cols-2 gap-2">
        <Input type="number" min="0" step="any" placeholder="Kcal" value={f.calories} onChange={set('calories')} />
        <Input type="number" min="0" step="any" placeholder="Prot (g)" value={f.protein} onChange={set('protein')} />
        <Input type="number" min="0" step="any" placeholder="Carb (g)" value={f.carbs} onChange={set('carbs')} />
        <Input type="number" min="0" step="any" placeholder="Grasa (g)" value={f.fats} onChange={set('fats')} />
      </div>
      <select
        value={f.slot}
        onChange={set('slot')}
        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100"
      >
        {slots.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>
      {error && <p className="text-xs text-red-400">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={saving} className="flex-1">{saving ? 'Guardando...' : 'Guardar'}</Button>
        <Button type="button" variant="secondary" onClick={onDone} disabled={saving} className="flex-1">Cancelar</Button>
      </div>
    </form>
  );
}

export function MealListBySlot() {
  const { meals, loadingMeals, mealSlots, deleteMeal } = useApp();
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);

  const handleDelete = async (id) => {
    setError('');
    try {
      await deleteMeal(id);
    } catch (err) {
      console.error('Error al borrar la comida:', err);
      setError('No se pudo borrar la comida. Inténtalo de nuevo.');
    }
  };

  if (loadingMeals) {
    return <p className="text-center text-xs text-slate-500 py-4">Cargando comidas...</p>;
  }

  if (meals.length === 0) {
    return (
      <p className="text-center text-sm text-slate-500 py-6">
        Aún no has registrado comidas este día.
      </p>
    );
  }

  const knownIds = new Set(mealSlots.map((s) => s.id));

  const groups = mealSlots
    .map((slot) => ({
      id: slot.id,
      name: slot.name,
      items: meals.filter((m) => m.slot === slot.id),
    }))
    .filter((g) => g.items.length > 0);

  const others = meals.filter((m) => !knownIds.has(m.slot));
  if (others.length > 0) {
    groups.push({ id: '__other', name: 'Sin clasificar', items: others });
  }

  return (
    <div className="space-y-4">
      {error && <p className="text-xs text-red-400">{error}</p>}
      {groups.map((group) => {
        const groupCal = group.items.reduce((sum, m) => sum + Number(m.calories || 0), 0);
        return (
          <div key={group.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-100">{group.name}</h3>
              <span className="text-xs text-emerald-400 font-semibold">{Math.round(groupCal)} kcal</span>
            </div>

            <div className="space-y-2">
              {group.items.map((meal) =>
                editingId === meal.id ? (
                  <MealEditForm key={meal.id} meal={meal} slots={mealSlots} onDone={() => setEditingId(null)} />
                ) : (
                <div
                  key={meal.id}
                  className="flex items-center justify-between gap-3 bg-slate-950 border border-slate-800 rounded-xl p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-200 truncate">{meal.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {Math.round(Number(meal.calories || 0))} kcal | P: {fmt(meal.protein)}g | C: {fmt(meal.carbs)}g | G: {fmt(meal.fats)}g
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingId(meal.id)}
                    className="p-2 text-slate-500 hover:text-emerald-400 transition-colors shrink-0"
                    aria-label="Editar comida"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(meal.id)}
                    className="p-2 text-slate-500 hover:text-red-400 transition-colors shrink-0"
                    aria-label="Borrar comida"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                )
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}