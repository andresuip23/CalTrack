import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Alert } from '../ui/Alert';
import { MAX_NAME, MAX_KCAL, MAX_MACRO } from '../../lib/limits';
const r1 = (n) => Math.round(n * 10) / 10;

export function ManualEntry({ slot, onAdded }) {
  const { handleAddMeal } = useApp();

  const [mealName, setMealName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const name = mealName.trim();
    const kcal = Number(calories);
    const prot = Number(protein || 0);
    const carb = Number(carbs || 0);
    const fat = Number(fats || 0);

    if (!name || calories === '') {
      setError('Escribe el nombre y las calorías.');
      return;
    }
    if (name.length > MAX_NAME) {
      setError(`El nombre es muy largo (máximo ${MAX_NAME} caracteres).`);
      return;
    }
    if (![kcal, prot, carb, fat].every(Number.isFinite)) {
      setError('Revisa los números: hay un valor que no es válido.');
      return;
    }
    if ([kcal, prot, carb, fat].some((n) => n < 0)) {
      setError('Los valores no pueden ser negativos.');
      return;
    }
    if (kcal > MAX_KCAL || [prot, carb, fat].some((n) => n > MAX_MACRO)) {
      setError(`Valor demasiado alto (máximo ${MAX_KCAL} kcal y ${MAX_MACRO} g por macro).`);
      return;
    }

    setSaving(true);
    try {
      await handleAddMeal({
        name,
        calories: Math.round(kcal),
        protein: r1(prot),
        carbs: r1(carb),
        fats: r1(fat),
        slot,
      });
      onAdded(name);
    } catch (err) {
      console.error('Error al guardar la comida:', err);
      setError('No se pudo guardar la comida. Inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <Input
        autoFocus
        type="text"
        maxLength={MAX_NAME}
        placeholder="Nombre (ej. Huevos revueltos)"
        value={mealName}
        onChange={(e) => setMealName(e.target.value)}
        className="w-full"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <Input type="number" min="0" step="any" placeholder="Kcal" value={calories} onChange={(e) => setCalories(e.target.value)} className="num" />
        <Input type="number" min="0" step="any" placeholder="Prot (g)" value={protein} onChange={(e) => setProtein(e.target.value)} className="num" />
        <Input type="number" min="0" step="any" placeholder="Carb (g)" value={carbs} onChange={(e) => setCarbs(e.target.value)} className="num" />
        <Input type="number" min="0" step="any" placeholder="Grasa (g)" value={fats} onChange={(e) => setFats(e.target.value)} className="num" />
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <Button type="submit" disabled={saving} className="w-full">
        <Plus size={16} /> {saving ? 'Guardando...' : 'Agregar'}
      </Button>
    </form>
  );
}
