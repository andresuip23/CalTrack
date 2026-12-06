import { Card } from '../ui/Card';
import { Chip } from '../ui/Chip';
import { useApp } from '../../context/AppContext';

const PERCENTS = [25, 50, 75, 100];

export function ExerciseSettings() {
  const { exerciseCredit, updateExerciseCredit } = useApp();

  const setEnabled = () =>
    updateExerciseCredit({ ...exerciseCredit, enabled: !exerciseCredit.enabled });

  const setPercent = (percent) => updateExerciseCredit({ ...exerciseCredit, percent });

  return (
    <Card className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold">Ejercicio y meta de calorías</h3>
        <p className="text-xs text-mute mt-1">
          Los días que entrenas, tu meta de calorías sube con una parte de lo que quemaste.
        </p>
      </div>

      <div className="flex items-center justify-between gap-4">
        <span className="text-sm">Sumar ejercicio a mi meta</span>
        <button
          type="button"
          role="switch"
          aria-checked={exerciseCredit.enabled}
          aria-label="Sumar ejercicio a mi meta"
          onClick={setEnabled}
          className="min-h-11 min-w-11 flex items-center justify-end"
        >
          <span
            className={
              'relative block w-11 h-6 rounded-md transition-colors ' +
              (exerciseCredit.enabled ? 'bg-accent' : 'bg-line')
            }
          >
            <span
              className={
                'absolute top-0.5 left-0.5 w-5 h-5 rounded-sm transition-transform ' +
                (exerciseCredit.enabled ? 'translate-x-5 bg-bg' : 'bg-fg')
              }
            />
          </span>
        </button>
      </div>

      {exerciseCredit.enabled && (
        <div className="space-y-2">
          <p className="text-xs text-mute">Porcentaje de las calorías quemadas que cuenta</p>
          <div className="flex gap-2">
            {PERCENTS.map((p) => (
              <Chip key={p} active={exerciseCredit.percent === p} onClick={() => setPercent(p)} className="flex-1 num">
                {p}%
              </Chip>
            ))}
          </div>
          <p className="text-xs text-mute">
            Se recomienda 50%: las calorías quemadas que estiman las apps y los relojes suelen salir infladas.
          </p>
        </div>
      )}
    </Card>
  );
}
