import { useApp } from '../../context/AppContext';
import { ProgressBar } from '../ui/ProgressBar';

const r1 = (n) => Math.round(Number(n || 0) * 10) / 10;

export function DailySummary() {
  const {
    totalCal,
    totalProt,
    totalCarbs,
    totalFats,
    goals,
    userWeight,
    effectiveCalGoal,
    creditedCalories,
    totalBurned,
    isToday,
  } = useApp();

  const calGoal = Math.round(effectiveCalGoal || goals.calories);
  const calEaten = Math.round(totalCal);
  const remaining = calGoal - calEaten;
  const over = remaining < 0;

  const macroConfigs = [
    { label: 'Proteína', current: totalProt, target: goals.protein },
    { label: 'Carbos', current: totalCarbs, target: goals.carbs },
    { label: 'Grasas', current: totalFats, target: goals.fats },
  ];

  return (
    <section className="space-y-4">
      <div>
        <div className="flex justify-between items-end gap-4">
          <div>
            <span className="field-label">Consumido</span>
            <p className="num text-5xl md:text-6xl font-semibold leading-none">
              {calEaten}
              <span className="text-base font-normal text-mute"> / {calGoal} kcal</span>
            </p>
          </div>
          <div className="text-right">
            <p className={`num text-2xl font-semibold leading-none ${over ? 'text-danger' : 'text-accent'}`}>
              {Math.abs(remaining)}
            </p>
            <span className="text-xs text-mute">{over ? 'kcal de más' : 'kcal restantes'}</span>
          </div>
        </div>

        <div className="mt-3">
          <ProgressBar value={calEaten} max={calGoal} height="h-2" />
        </div>

        {creditedCalories > 0 && (
          <p className="text-xs text-mute mt-2">
            Meta base <span className="num">{Math.round(goals.calories)}</span> + <span className="num text-fg">{creditedCalories}</span> kcal por ejercicio
            {totalBurned > 0 && <> (quemaste <span className="num">{Math.round(totalBurned)}</span>)</>}
          </p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4 border-t border-line pt-4">
        {macroConfigs.map((m) => (
          <div key={m.label} className="min-w-0">
            <span className="text-xs text-mute">{m.label}</span>
            <p className="num text-base my-1">
              {r1(m.current)}
              <span className="text-xs text-mute"> / {m.target} g</span>
            </p>
            <ProgressBar value={m.current} max={m.target} color="bg-fg/60" />
          </div>
        ))}
      </div>

      <div className="flex justify-between items-baseline border-t border-line pt-3 text-sm">
        <span className="text-mute">
          Peso{!isToday && <span className="text-xs"> (actual)</span>}
        </span>
        <span className="num">{userWeight} kg</span>
      </div>
    </section>
  );
}
