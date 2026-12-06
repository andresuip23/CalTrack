import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const shift = (str, n) => {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d + n).toLocaleDateString('en-CA');
};

export function DayNav() {
  const { selectedDate, setSelectedDate, todayStr, minDate, isToday } = useApp();

  const [y, m, d] = selectedDate.split('-').map(Number);
  const label = isToday
    ? 'Hoy'
    : selectedDate === shift(todayStr, -1)
      ? 'Ayer'
      : new Date(y, m - 1, d).toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' });

  const btn = 'p-2 text-slate-300 disabled:opacity-30';

  return (
    <div className="flex items-center justify-center gap-4">
      <button type="button" className={btn} aria-label="Día anterior" disabled={selectedDate <= minDate} onClick={() => setSelectedDate(shift(selectedDate, -1))}>
        <ChevronLeft size={20} />
      </button>
      <span className="text-sm font-semibold text-slate-100 w-28 text-center">{label}</span>
      <button type="button" className={btn} aria-label="Día siguiente" disabled={isToday} onClick={() => setSelectedDate(shift(selectedDate, 1))}>
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
