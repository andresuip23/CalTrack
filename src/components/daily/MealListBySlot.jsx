import { useState } from 'react';
import { Copy, Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { slotSummary } from '../../lib/repeatDay';
import { Input, Select } from '../ui/Input';
import { MAX_NAME, MAX_KCAL, MAX_MACRO } from '../../lib/limits';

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
    <form onSubmit={onSubmit} className="bg-surface rounded-md p-3 space-y-2">
      <Input type="text" maxLength={MAX_NAME} value={f.name} onChange={set('name')} className="w-full" />
      <div className="grid grid-cols-2 gap-2">
        <Input type="number" min="0" step="any" placeholder="Kcal" value={f.calories} onChange={set('calories')} />
        <Input type="number" min="0" step="any" placeholder="Prot (g)" value={f.protein} onChange={set('protein')} />
        <Input type="number" min="0" step="any" placeholder="Carb (g)" value={f.carbs} onChange={set('carbs')} />
        <Input type="number" min="0" step="any" placeholder="Grasa (g)" value={f.fats} onChange={set('fats')} />
      </div>
      <Select value={f.slot} onChange={set('slot')} className="w-full">
        {slots.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </Select>
      {error && <p className="text-sm text-danger">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={saving} className="flex-1">{saving ? 'Guardando...' : 'Guardar'}</Button>
        <Button type="button" variant="ghost" onClick={onDone} disabled={saving} className="flex-1">Cancelar</Button>
      </div>
    </form>
  );
}

export function MealListBySlot() {
  const { meals, loadingMeals, mealSlots, deleteMeal, openAdd, prevDayMeals, addMeals, isToday } = useApp();
  const [repeatError, setRepeatError] = useState('');
  const [repeating, setRepeating] = useState(false);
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

  const handleRepeat = async (items) => {
    setRepeatError('');
    setRepeating(true);
    try {
      await addMeals(items);
    } catch (err) {
      console.error('Error al repetir comidas:', err);
      setRepeatError('No se pudo repetir las comidas. Inténtalo de nuevo.');
    } finally {
      setRepeating(false);
    }
  };

  if (loadingMeals) {
    return <p className="text-center text-xs text-mute py-4">Cargando comidas...</p>;
  }

  const knownIds = new Set(mealSlots.map((s) => s.id));

  const groups = mealSlots
    .map((slot) => ({
      id: slot.id,
      name: slot.name,
      items: meals.filter((m) => m.slot === slot.id),
      prev: slotSummary(prevDayMeals, slot.id),
    }))
    .filter((g) => g.items.length > 0 || g.prev.items.length > 0);

  const others = meals.filter((m) => !knownIds.has(m.slot));
  if (others.length > 0) {
    groups.push({ id: '__other', name: 'Sin clasificar', items: others });
  }

  return (
    <div className="space-y-5">
      {error && <p className="text-sm text-danger">{error}</p>}
      {repeatError && <Alert tone="error" onClose={() => setRepeatError('')}>{repeatError}</Alert>}
      {groups.map((group) => {
        const groupCal = group.items.reduce((sum, m) => sum + Number(m.calories || 0), 0);
        return (
          <section key={group.id}>
            <div className="flex justify-between items-center border-b border-line pb-1">
              <h3 className="text-sm font-semibold">{group.name}</h3>
              <span className="flex items-center gap-1">
                <span className="num text-xs text-mute">{Math.round(groupCal)} kcal</span>
                {group.id !== '__other' && (
                  <Button variant="icon" onClick={() => openAdd(group.id)} aria-label={`Añadir a ${group.name}`}>
                    <Plus size={16} />
                  </Button>
                )}
              </span>
            </div>

            {group.items.length === 0 && (
              <Button variant="secondary" className="w-full mt-2" disabled={repeating} onClick={() => handleRepeat(group.prev.items)}>
                <Copy size={16} />
                {repeating ? 'Copiando...' : `${isToday ? 'Repetir de ayer' : 'Repetir del día anterior'} · ${group.prev.items.length} · ${group.prev.kcal} kcal`}
              </Button>
            )}

            <div className="divide-y divide-line">
              {group.items.map((meal) =>
                editingId === meal.id ? (
                  <div key={meal.id} className="py-2">
                    <MealEditForm meal={meal} slots={mealSlots} onDone={() => setEditingId(null)} />
                  </div>
                ) : (
                  <div key={meal.id} className="flex items-center gap-1 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm truncate">{meal.name}</p>
                      <p className="num text-xs text-mute">
                        P {fmt(meal.protein)} · C {fmt(meal.carbs)} · G {fmt(meal.fats)}
                      </p>
                    </div>
                    <span className="num text-sm mr-1">{Math.round(Number(meal.calories || 0))}</span>
                    <Button variant="icon" onClick={() => setEditingId(meal.id)} aria-label="Editar comida">
                      <Pencil size={16} />
                    </Button>
                    <Button variant="icon" className="hover:text-danger" onClick={() => handleDelete(meal.id)} aria-label="Borrar comida">
                      <Trash2 size={16} />
                    </Button>
                  </div>
                )
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
