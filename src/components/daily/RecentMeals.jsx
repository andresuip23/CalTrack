import { useState } from 'react';
import { Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';

export function RecentMeals() {
  const { recentMeals, handleAddMeal } = useApp();
  const [addedId, setAddedId] = useState(null);
  const [error, setError] = useState('');

  if (!recentMeals.length) return null;

  const add = async (m) => {
    setError('');
    try {
      await handleAddMeal({
        name: m.name,
        calories: m.calories,
        protein: m.protein,
        carbs: m.carbs,
        fats: m.fats,
      });
      setAddedId(m.id);
      setTimeout(() => setAddedId((cur) => (cur === m.id ? null : cur)), 1500);
    } catch (err) {
      console.error('Error al registrar la comida:', err);
      setError('No se pudo añadir la comida. Inténtalo de nuevo.');
    }
  };

  return (
    <Card className="space-y-2">
      <p className="text-xs text-slate-400">Recientes</p>
      <div className="flex flex-wrap gap-2">
        {recentMeals.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => add(m)}
            className="px-3 py-1.5 rounded-full text-sm border bg-slate-950 border-slate-800 text-slate-300 hover:border-emerald-500 flex items-center gap-1"
          >
            {addedId === m.id && <Check size={14} className="text-emerald-400" />}
            {m.name} · {Math.round(Number(m.calories || 0))} kcal
          </button>
        ))}
      </div>
      {error && <p className="text-sm text-rose-400">{error}</p>}
    </Card>
  );
}
