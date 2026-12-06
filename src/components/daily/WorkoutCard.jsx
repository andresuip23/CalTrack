import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Chip } from '../ui/Chip';
import { Card } from '../ui/Card';
import { MAX_KCAL } from '../../lib/limits';

const MAX_WORKOUT_NAME = 100;
const MAX_MINUTES = 1440;

// MET aproximados (compendio de actividad física). Calorías = MET x peso (kg) x horas
export const WORKOUT_TYPES = [
  { id: 'weights', label: 'Pesas', met: 5.0 },
  { id: 'running', label: 'Correr', met: 9.8 },
  { id: 'walking', label: 'Caminar', met: 3.5 },
  { id: 'cycling', label: 'Ciclismo', met: 7.5 },
  { id: 'football', label: 'Fútbol', met: 7.0 },
  { id: 'swimming', label: 'Natación', met: 6.0 },
  { id: 'hiit', label: 'HIIT', met: 8.0 },
  { id: 'yoga', label: 'Yoga', met: 2.5 },
  { id: 'other', label: 'Otro', met: 5.0 },
];

export function WorkoutCard() {
  const {
    workouts,
    loadingWorkouts,
    addWorkout,
    deleteWorkout,
    userWeight,
    goals,
    totalCal,
    totalBurned,
    exerciseCredit,
    creditedCalories,
    effectiveCalGoal,
  } = useApp();

  const [open, setOpen] = useState(false);
  const [typeId, setTypeId] = useState('weights');
  const [customName, setCustomName] = useState('');
  const [minutes, setMinutes] = useState('45');
  const [kcalOverride, setKcalOverride] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const type = WORKOUT_TYPES.find((t) => t.id === typeId) || WORKOUT_TYPES[0];
  const minutesNum = Number(minutes) || 0;
  const computedKcal = Math.round(type.met * (Number(userWeight) || 0) * (minutesNum / 60));
  const kcalValue = kcalOverride ?? String(computedKcal);

  const validationError =
    typeId === 'other' && customName.trim().length > MAX_WORKOUT_NAME
      ? `El nombre es muy largo (máximo ${MAX_WORKOUT_NAME} caracteres).`
      : minutesNum > MAX_MINUTES
        ? `La duración no puede pasar de ${MAX_MINUTES} minutos.`
        : Number(kcalValue) > MAX_KCAL
          ? `Las calorías no pueden pasar de ${MAX_KCAL} kcal.`
          : '';

  const canSave =
    minutesNum >= 1 &&
    Number(kcalValue) >= 0 &&
    kcalValue !== '' &&
    (typeId !== 'other' || customName.trim() !== '') &&
    !validationError;

  const resetForm = () => {
    setTypeId('weights');
    setCustomName('');
    setMinutes('45');
    setKcalOverride(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canSave) return;

    setSaving(true);
    setError('');
    try {
      await addWorkout({
        type: typeId,
        name: typeId === 'other' ? customName.trim() : type.label,
        minutes: minutesNum,
        calories: Math.round(Number(kcalValue)),
      });
      resetForm();
      setOpen(false);
    } catch (err) {
      console.error('Error al guardar entrenamiento:', err);
      setError('No se pudo guardar el entrenamiento. Inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await deleteWorkout(id);
    } catch (err) {
      console.error('Error al borrar entrenamiento:', err);
      setError('No se pudo borrar el entrenamiento. Inténtalo de nuevo.');
    }
  };

  const remaining = effectiveCalGoal - totalCal;
  const over = remaining < 0;

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Ejercicio</h3>
        <Button type="button" variant="ghost" onClick={() => setOpen((v) => !v)}>
          {open ? (
            <>
              <X size={16} /> Cerrar
            </>
          ) : (
            <>
              <Plus size={16} /> Añadir
            </>
          )}
        </Button>
      </div>

      {open && (
        <form onSubmit={handleSave} className="bg-surface rounded-md p-3 space-y-3">
          <div className="flex flex-wrap gap-2">
            {WORKOUT_TYPES.map((t) => (
              <Chip
                key={t.id}
                active={t.id === typeId}
                onClick={() => {
                  setTypeId(t.id);
                  setKcalOverride(null);
                }}
              >
                {t.label}
              </Chip>
            ))}
          </div>

          {typeId === 'other' && (
            <div>
              <label className="field-label">Nombre del ejercicio</label>
              <Input
                type="text"
                placeholder="Ej. Escalada"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full bg-bg"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="field-label">Duración (min)</label>
              <Input
                type="number"
                min="1"
                value={minutes}
                onChange={(e) => {
                  setMinutes(e.target.value);
                  setKcalOverride(null);
                }}
                className="w-full num bg-bg"
              />
            </div>
            <div>
              <label className="field-label">Quemadas (kcal)</label>
              <Input
                type="number"
                min="0"
                value={kcalValue}
                onChange={(e) => setKcalOverride(e.target.value)}
                className="w-full num bg-bg"
              />
            </div>
          </div>

          <p className="text-xs text-mute">
            Estimado con tu peso ({userWeight} kg). Si tu reloj o máquina te da otro número, escríbelo en calorías.
          </p>

          {(validationError || error) && <p className="text-sm text-danger">{validationError || error}</p>}

          <Button type="submit" disabled={!canSave || saving} className="w-full">
            <Plus size={16} /> Guardar entrenamiento
          </Button>
        </form>
      )}

      {!open && error && <p className="text-sm text-danger">{error}</p>}

      {loadingWorkouts ? (
        <p className="text-center text-xs text-mute py-2">Cargando...</p>
      ) : workouts.length === 0 ? (
        <p className="text-sm text-mute">Sin ejercicio registrado este día.</p>
      ) : (
        <div className="divide-y divide-line">
          {workouts.map((w) => (
            <div key={w.id} className="flex items-center gap-1 py-1">
              <div className="min-w-0 flex-1">
                <p className="text-sm truncate">{w.name}</p>
                <p className="num text-xs text-mute">{w.minutes} min</p>
              </div>
              <span className="num text-sm mr-1">{Math.round(Number(w.calories || 0))} kcal</span>
              <Button variant="icon" className="hover:text-danger" onClick={() => handleDelete(w.id)} aria-label="Borrar entrenamiento">
                <Trash2 size={16} />
              </Button>
            </div>
          ))}
        </div>
      )}

      <dl className="text-sm space-y-1 border-t border-line pt-3 [&>div]:flex [&>div]:justify-between [&_dd]:num">
        <div className="text-mute">
          <dt>Meta base</dt>
          <dd>{Math.round(goals.calories)}</dd>
        </div>
        <div className="text-mute">
          <dt>
            Ejercicio
            {exerciseCredit.enabled && totalBurned > 0 && (
              <span className="text-xs">
                {' '}({exerciseCredit.percent}% de {Math.round(totalBurned)})
              </span>
            )}
          </dt>
          <dd>+{creditedCalories}</dd>
        </div>
        <div className="font-semibold border-t border-line pt-1">
          <dt>Meta del día</dt>
          <dd>{Math.round(effectiveCalGoal)}</dd>
        </div>
        <div className="text-mute">
          <dt>Comido</dt>
          <dd>{Math.round(totalCal)}</dd>
        </div>
        <div className={`font-semibold ${over ? 'text-danger' : 'text-accent'}`}>
          <dt>{over ? 'Te pasaste' : 'Te quedan'}</dt>
          <dd>{Math.abs(Math.round(remaining))}</dd>
        </div>
      </dl>
      {!exerciseCredit.enabled && (
        <p className="text-xs text-mute">
          Sumar el ejercicio a tu meta está apagado. Puedes activarlo en Ajustes.
        </p>
      )}
    </Card>
  );
}
