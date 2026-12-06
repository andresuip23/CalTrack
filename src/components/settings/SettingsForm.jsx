import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';

const r1 = (n) => Math.round(n * 10) / 10;

function validate(weight, goals) {
  const w = Number(weight);
  const cal = Number(goals.calories);
  const prot = Number(goals.protein);
  const carbs = Number(goals.carbs);
  const fats = Number(goals.fats);

  if (weight === '' || !Number.isFinite(w) || w < 20 || w > 500) {
    return { error: 'El peso debe estar entre 20 y 500 kg.' };
  }
  if (goals.calories === '' || !Number.isFinite(cal) || cal < 500 || cal > 10000) {
    return { error: 'Las calorías deben estar entre 500 y 10000.' };
  }
  for (const [label, v, raw] of [
    ['Proteínas', prot, goals.protein],
    ['Carbohidratos', carbs, goals.carbs],
    ['Grasas', fats, goals.fats],
  ]) {
    if (raw === '' || !Number.isFinite(v) || v < 0 || v > 2000) {
      return { error: `${label}: escribe un valor entre 0 y 2000 g.` };
    }
  }

  return {
    values: {
      weight: r1(w),
      goals: {
        calories: Math.round(cal),
        protein: Math.round(prot),
        carbs: Math.round(carbs),
        fats: Math.round(fats),
      },
    },
  };
}

function SettingsFormInner({ currentGoals, currentWeight, onSave }) {
  const [weight, setWeight] = useState(String(currentWeight ?? ''));
  const [goals, setGoals] = useState({
    calories: String(currentGoals.calories ?? ''),
    protein: String(currentGoals.protein ?? ''),
    carbs: String(currentGoals.carbs ?? ''),
    fats: String(currentGoals.fats ?? ''),
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const setGoal = (field) => (e) => setGoals((prev) => ({ ...prev, [field]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaved(false);

    const result = validate(weight, goals);
    if (result.error) {
      setError(result.error);
      return;
    }

    setSaving(true);
    try {
      await onSave(result.values.goals, result.values.weight);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error('Error al guardar la configuración:', err);
      setError('No se pudo guardar la configuración. Inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="space-y-4">
      <h2 className="text-sm font-semibold">Metas y peso</h2>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="field-label">Peso actual (kg)</label>
          <Input
            type="number"
            min="20"
            max="500"
            step="any"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full num"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="field-label">Calorías meta</label>
            <Input
              type="number"
              min="500"
              max="10000"
              step="any"
              value={goals.calories}
              onChange={setGoal('calories')}
              className="w-full num"
            />
          </div>
          <div>
            <label className="field-label">Proteínas (g)</label>
            <Input
              type="number"
              min="0"
              max="2000"
              step="any"
              value={goals.protein}
              onChange={setGoal('protein')}
              className="w-full num"
            />
          </div>
          <div>
            <label className="field-label">Carbohidratos (g)</label>
            <Input
              type="number"
              min="0"
              max="2000"
              step="any"
              value={goals.carbs}
              onChange={setGoal('carbs')}
              className="w-full num"
            />
          </div>
          <div>
            <label className="field-label">Grasas (g)</label>
            <Input
              type="number"
              min="0"
              max="2000"
              step="any"
              value={goals.fats}
              onChange={setGoal('fats')}
              className="w-full num"
            />
          </div>
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}

        <Button type="submit" disabled={saving} className="w-full">
          {saved ? 'Guardado ✓' : saving ? 'Guardando...' : 'Guardar configuración'}
        </Button>
      </form>
    </Card>
  );
}

export function SettingsForm() {
  const { goals, userWeight, loadingSettings, settingsError, handleSaveSettings } = useApp();

  // Espera a que lleguen los ajustes reales: si no, el formulario arrancaría con
  // los valores por defecto y al guardar podría pisar tus metas verdaderas
  if (loadingSettings) {
    return <p className="text-center text-xs text-mute py-4">Cargando ajustes...</p>;
  }

  // Si falló la lectura, los valores son los de por defecto: no permitir guardar encima
  if (settingsError) {
    return (
      <p className="text-center text-sm text-danger py-4">
        No se pudieron cargar tus ajustes. Recarga la página para editarlos.
      </p>
    );
  }

  return (
    <SettingsFormInner
      currentGoals={goals}
      currentWeight={userWeight}
      onSave={handleSaveSettings}
    />
  );
}