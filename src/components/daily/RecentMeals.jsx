import { useState } from 'react';
import { Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Chip } from '../ui/Chip';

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
    <div>
      <span className="field-label">Recientes</span>
      <div className="flex flex-wrap gap-2">
        {recentMeals.map((m) => (
          <Chip key={m.id} onClick={() => add(m)} className="flex items-center gap-1">
            {addedId === m.id && <Check size={14} className="text-accent" />}
            {m.name} <span className="num text-mute">{Math.round(Number(m.calories || 0))}</span>
          </Chip>
        ))}
      </div>
      {error && <p className="text-sm text-danger mt-2">{error}</p>}
    </div>
  );
}
